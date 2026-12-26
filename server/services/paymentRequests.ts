/* Payment requests and bill splits between demo customers.
   outgoing: Whether an address banks here is not the requester's business.
   createRequests: Ask one person for an amount, or split it with several. The answer is the same whether or
   not an address belongs to a customer.
   shares: The requester takes the last share, which is never the larger one.
   afterBooking: Marking the request paid commits or rolls back with the money, so it cannot be paid twice. */
import { randomUUID } from 'node:crypto'
import { prisma } from '../utils/prisma'
import { centsToDecimalString } from '../utils/money'
import { splitShares } from '../utils/moneyRules'
import { recordAudit } from './audit'
import { notify } from './notifications'
import { executeTransfer, TransferError } from './transfers'

export async function listRequests(user: { id: string; email: string }) {
  const [incoming, outgoing] = await Promise.all([
    prisma.paymentRequest.findMany({
      where: { payerId: user.id, requesterId: { not: user.id } },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: { requester: { select: { firstName: true, lastName: true } } },
    }),
    prisma.paymentRequest.findMany({
      where: { requesterId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 50,
    }),
  ])

  return {
    incoming: incoming.map(({ requesterAccountId: _account, requesterId: _requester, payerId: _payer, ...rest }) => rest),
    outgoing: outgoing.map(({ payerId: _payer, ...rest }) => rest),
  }
}

export async function createRequests(
  user: { id: string; email: string; firstName: string },
  input: { accountId: string; amountCents: bigint; title: string; emails: string[]; split: boolean },
) {
  const emails = [...new Set(input.emails)]

  if (emails.includes(user.email)) throw new TransferError('You cannot request money from yourself')
  if (!input.split && emails.length > 1) throw new TransferError('Turn on split to ask several people')

  const shares = input.split
    ? splitShares(input.amountCents, emails.length + 1).slice(0, emails.length)
    : [input.amountCents]

  if (shares.some((share) => share <= 0n)) throw new TransferError('The amount is too small to split that far')

  return prisma.$transaction(async (tx) => {
    const account = await tx.account.findFirst({
      where: { id: input.accountId, userId: user.id, status: 'ACTIVE' },
    })

    if (!account) throw new TransferError('Account not found', 404)

    const splitId = input.split ? randomUUID() : null

    for (const [index, payerEmail] of emails.entries()) {
      const payer = await tx.user.findUnique({ where: { email: payerEmail }, select: { id: true } })
      const request = await tx.paymentRequest.create({
        data: {
          requesterId: user.id,
          requesterAccountId: account.id,
          payerEmail,
          payerId: payer?.id ?? null,
          amountCents: shares[index]!,
          currency: account.currency,
          title: input.title,
          splitId,
        },
      })

      if (payer) {
        await notify(tx, {
          userId: payer.id,
          kind: 'PAYMENT_REQUEST',
          title: `${user.firstName} asks for money`,
          body: `${input.title}: ${centsToDecimalString(request.amountCents)} ${account.currency}`,
          link: '/requests',
        })
      }

      await recordAudit(tx, { userId: user.id, action: 'request.created', entityType: 'PaymentRequest', entityId: request.id })
    }

    return { created: emails.length, shares }
  })
}

export async function payRequest(user: { id: string; email: string }, requestId: string, accountId: string) {
  const request = await prisma.paymentRequest.findFirst({
    where: { id: requestId, payerId: user.id, status: 'PENDING' },
    include: { requesterAccount: true },
  })

  if (!request) throw new TransferError('This request is no longer open', 404)

  const source = await prisma.account.findFirst({ where: { id: accountId, userId: user.id } })

  if (!source) throw new TransferError('Account not found', 404)
  if (source.currency !== request.currency) {
    throw new TransferError(`Pay this from a ${request.currency} account`)
  }

  return executeTransfer({
    userId: user.id,
    sourceAccountId: source.id,
    destinationIban: request.requesterAccount.iban,
    amountCents: request.amountCents,
    title: request.title,
    afterBooking: async (tx, transfer) => {
      if (transfer.destinationAccountId !== request.requesterAccountId) {
        throw new TransferError('The requesting account cannot receive money right now')
      }

      const { count } = await tx.paymentRequest.updateMany({
        where: { id: request.id, status: 'PENDING' },
        data: { status: 'PAID', transferId: transfer.id },
      })

      if (count !== 1) throw new TransferError('This request is no longer open', 409)
    },
  })
}

export async function closeRequest(
  user: { id: string; email: string },
  requestId: string,
  action: 'decline' | 'cancel',
) {
  const owner = action === 'decline' ? { payerId: user.id } : { requesterId: user.id }

  await prisma.$transaction(async (tx) => {
    const { count } = await tx.paymentRequest.updateMany({
      where: { id: requestId, status: 'PENDING', ...owner },
      data: { status: action === 'decline' ? 'DECLINED' : 'CANCELLED' },
    })

    if (count !== 1) throw new TransferError('This request is no longer open', 404)

    await recordAudit(tx, { userId: user.id, action: `request.${action}`, entityType: 'PaymentRequest', entityId: requestId })
  })
}
