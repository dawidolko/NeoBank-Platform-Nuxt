// "Show the ledger": the exact entries behind a transfer or a balance.
import { prisma } from '../utils/prisma'
import { TransferError } from './transfers'

const WITH_ENTRIES = {
  entries: {
    orderBy: [{ amountCents: 'asc' as const }],
    include: {
      account: {
        select: { id: true, name: true, userId: true, system: true, user: { select: { firstName: true } } },
      },
    },
  },
}

/**
 * The entries of one transfer (both transfers of an exchange). Balances of
 * accounts that are not the viewer's are withheld.
 */
export async function viewTransfer(viewer: { id: string; role: string }, transferId: string) {
  const transfer = await prisma.transfer.findUnique({ where: { id: transferId }, include: WITH_ENTRIES })
  const isAdmin = viewer.role === 'ADMIN'
  const mine = transfer?.entries.some((entry) => entry.account.userId === viewer.id)

  if (!transfer || (!mine && !isAdmin)) throw new TransferError('Transaction not found', 404)

  const related = transfer.groupId
    ? await prisma.transfer.findMany({
        where: { groupId: transfer.groupId },
        include: WITH_ENTRIES,
        orderBy: { reference: 'asc' },
      })
    : [transfer]

  // An exchange reads from what the viewer gave to what they got.
  const given = (item: (typeof related)[number]) => item.entries.some((entry) => entry.account.userId === viewer.id && entry.amountCents < 0n)
  const ordered = [...related].sort((a, b) => Number(given(b)) - Number(given(a)))

  return ordered.map((item) => {
    const sumCents = item.entries.reduce((sum, entry) => sum + entry.amountCents, 0n)

    return {
      id: item.id,
      reference: item.reference,
      title: item.title,
      type: item.type,
      currency: item.currency,
      createdAt: item.createdAt,
      sumCents,
      lines: item.entries.map((entry) => {
        const yours = entry.account.userId === viewer.id
        const visible = yours || isAdmin

        return {
          id: entry.id,
          accountId: yours ? entry.account.id : null,
          account: entry.account.system
            ? entry.account.name
            : yours
              ? entry.account.name
              : `${entry.account.user.firstName}'s account`,
          yours,
          direction: entry.direction,
          amountCents: entry.amountCents,
          balanceAfterCents: visible ? entry.balanceAfterCents : null,
        }
      }),
    }
  })
}

/** An account's balance proved against the sum of every entry ever booked on it. */
export async function viewAccount(userId: string, accountId: string) {
  const account = await prisma.account.findFirst({ where: { id: accountId, userId } })

  if (!account) throw new TransferError('Account not found', 404)

  const [totals, latest] = await Promise.all([
    prisma.entry.aggregate({ where: { accountId }, _sum: { amountCents: true }, _count: true }),
    prisma.entry.findMany({
      where: { accountId },
      orderBy: [{ bookedAt: 'desc' }, { id: 'desc' }],
      take: 12,
      include: { transfer: { select: { id: true, title: true, reference: true } } },
    }),
  ])

  return {
    id: account.id,
    name: account.name,
    currency: account.currency,
    balanceCents: account.balanceCents,
    sumCents: totals._sum.amountCents ?? 0n,
    entryCount: totals._count,
    latest,
  }
}
