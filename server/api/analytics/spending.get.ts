// Spending figures for the insights page.
import { prisma } from '../../utils/prisma'
import { requireUser } from '../../utils/auth'
import { bankDay, dayStart } from '../../utils/bankDay'
import { parseOrThrow, spendingQuerySchema } from '../../utils/validation'
import { serializeBigInt } from '../../utils/serialize'

const DAY = 86_400_000
const magnitude = (cents: bigint) => (cents < 0n ? -cents : cents)

/**
 * Spending by category and by month for one currency, beside the period before.
 *
 * Scoped to a single currency on purpose: a breakdown that mixed PLN and EUR
 * into one total would not be money in either. Transfers between accounts are
 * left out, because moving money to your own savings is not spending.
 */
export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  const query = parseOrThrow(spendingQuerySchema, getQuery(event))
  const accounts = await prisma.account.findMany({
    where: { userId: user.id },
    select: { id: true, currency: true, balanceCents: true },
  })

  // Default to whichever currency the customer holds most of.
  const currency =
    query.currency ?? [...accounts].sort((a, b) => (b.balanceCents > a.balanceCents ? 1 : -1))[0]?.currency ?? 'PLN'
  const since = dayStart(bankDay(new Date(Date.now() - (query.days - 1) * DAY)))
  const before = new Date(since.getTime() - query.days * DAY)

  const entries = await prisma.entry.findMany({
    where: {
      account: { userId: user.id, currency },
      direction: 'DEBIT',
      bookedAt: { gte: before },
      transfer: { category: { not: 'TRANSFER' } },
    },
    select: { amountCents: true, bookedAt: true, transfer: { select: { category: true } } },
  })

  const categories = new Map<string, { amountCents: bigint; previousCents: bigint; count: number }>()
  const months = new Map<string, bigint>()
  let totalCents = 0n
  let previousTotalCents = 0n

  // Every month of the period is listed, also one without a single payment.
  for (const day = new Date(since); bankDay(day) <= bankDay(); day.setTime(day.getTime() + DAY)) {
    months.set(bankDay(day).slice(0, 7), 0n)
  }

  for (const entry of entries) {
    const amount = magnitude(entry.amountCents)
    const row = categories.get(entry.transfer.category) ?? { amountCents: 0n, previousCents: 0n, count: 0 }

    if (entry.bookedAt >= since) {
      const month = bankDay(entry.bookedAt).slice(0, 7)
      row.amountCents += amount
      row.count += 1
      totalCents += amount
      months.set(month, (months.get(month) ?? 0n) + amount)
    } else {
      row.previousCents += amount
      previousTotalCents += amount
    }
    categories.set(entry.transfer.category, row)
  }

  return serializeBigInt({
    currency: currency as string,
    days: query.days,
    from: bankDay(since),
    totalCents,
    previousTotalCents,
    categories: [...categories]
      .filter(([, row]) => row.count > 0)
      .map(([category, row]) => ({
        category,
        ...row,
        // One decimal place, computed in integer space to avoid float drift.
        share: totalCents > 0n ? Number((row.amountCents * 1000n) / totalCents) / 10 : 0,
      }))
      .sort((a, b) => (b.amountCents > a.amountCents ? 1 : -1)),
    months: [...months].map(([month, amountCents]) => ({ month, amountCents })),
  })
})
