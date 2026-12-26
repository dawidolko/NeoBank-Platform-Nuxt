/* Card controls, virtual cards and simulated card payments that obey those controls.
   MERCHANT_IBAN: An account outside NeoBank that stands in for every demo shop. */
import { randomInt } from 'node:crypto'
import type { CardDesign } from '../../shared/cardDesigns'
import { todayStart } from '../utils/bankDay'
import { prisma } from '../utils/prisma'
import { recordAudit } from './audit'
import { executeTransfer, TransferError } from './transfers'

const MAX_VIRTUAL_CARDS = 5

export const MERCHANT_IBAN = 'DE89370400440532013000'

export async function listCards(userId: string) {
  const cards = await prisma.card.findMany({
    where: { account: { userId } },
    orderBy: [{ createdAt: 'asc' }, { last4: 'asc' }],
    include: { account: { select: { id: true, name: true, currency: true, balanceCents: true } } },
  })
  const today = await prisma.transfer.groupBy({
    by: ['cardId'],
    _sum: { amountCents: true },
    where: {
      cardId: { in: cards.map((card) => card.id) },
      status: 'COMPLETED',
      createdAt: { gte: todayStart() },
    },
  })

  return cards.map((card) => ({
    ...card,
    spentTodayCents: today.find((row) => row.cardId === card.id)?._sum.amountCents ?? 0n,
  }))
}

async function ownCard(userId: string, cardId: string) {
  const card = await prisma.card.findFirst({ where: { id: cardId, account: { userId } } })

  if (!card) throw new TransferError('Card not found', 404)

  return card
}

export async function updateCard(
  userId: string,
  cardId: string,
  change: {
    frozen?: boolean
    onlinePayments?: boolean
    perPaymentLimitCents?: bigint | null
    dailyLimitCents?: bigint | null
    design?: CardDesign
    cancel?: boolean
  },
) {
  const card = await ownCard(userId, cardId)

  if (card.status === 'EXPIRED') throw new TransferError('This card has been cancelled or has expired')

  const status = change.cancel
    ? 'EXPIRED'
    : change.frozen === undefined
      ? undefined
      : change.frozen
        ? 'BLOCKED'
        : 'ACTIVE'

  return prisma.$transaction(async (tx) => {
    const updated = await tx.card.update({
      where: { id: card.id },
      data: {
        status,
        onlinePayments: change.onlinePayments,
        perPaymentLimitCents: change.perPaymentLimitCents,
        dailyLimitCents: change.dailyLimitCents,
        design: change.design,
      },
    })

    await recordAudit(tx, {
      userId,
      action: change.cancel ? 'card.cancelled' : 'card.updated',
      entityType: 'Card',
      entityId: card.id,
    })

    return updated
  })
}

export async function createVirtualCard(userId: string, accountId: string, design: CardDesign = 'mint') {
  return prisma.$transaction(async (tx) => {
    const account = await tx.account.findFirst({ where: { id: accountId, userId, status: 'ACTIVE' } })

    if (!account) throw new TransferError('Account not found', 404)

    const existing = await tx.card.count({
      where: { account: { userId }, virtual: true, status: { not: 'EXPIRED' } },
    })

    if (existing >= MAX_VIRTUAL_CARDS) {
      throw new TransferError(`You can have at most ${MAX_VIRTUAL_CARDS} virtual cards`)
    }

    const now = new Date()
    const card = await tx.card.create({
      data: {
        accountId: account.id,
        last4: String(randomInt(0, 10_000)).padStart(4, '0'),
        brand: 'Visa',
        type: 'DEBIT',
        virtual: true,
        design,
        expiryMonth: now.getMonth() + 1,
        expiryYear: now.getFullYear() + 3,
      },
    })

    await recordAudit(tx, { userId, action: 'card.virtual_created', entityType: 'Card', entityId: card.id })

    return card
  })
}

export async function payWithCard(
  userId: string,
  cardId: string,
  payment: { merchant: string; amountCents: bigint; online: boolean },
) {
  const card = await ownCard(userId, cardId)

  return executeTransfer({
    userId,
    sourceAccountId: card.accountId,
    destinationIban: MERCHANT_IBAN,
    amountCents: payment.amountCents,
    title: payment.merchant,
    externalName: payment.merchant,
    card: { cardId: card.id, online: payment.online },
  })
}
