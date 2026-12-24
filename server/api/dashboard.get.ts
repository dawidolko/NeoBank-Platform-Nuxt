// Balances, money flow and recent activity for the dashboard.
import { prisma } from '../utils/prisma'
import { requireUser } from '../utils/auth'
import { PARTY, showParties } from '../utils/party'
import { serializeBigInt } from '../utils/serialize'
import { bankDay, dayStart } from '../utils/bankDay'
import { normalizeLayout } from '../../shared/overview'

const RECENT_ENTRY_LIMIT = 7
const FLOW_WINDOW_DAYS = 30
/** Points on the balance sparkline. */
const TREND_DAYS = 30

/** Everything the customer dashboard needs, in one round trip. */
export default defineEventHandler(async (event) => {
  const user = requireUser(event)

  const accounts = await prisma.account.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'asc' },
  })
  const openAccounts = accounts.filter((account) => account.status !== 'CLOSED')
  const accountIds = accounts.map((account) => account.id)
  const currencyOf = new Map(accounts.map((account) => [account.id, account.currency]))

  const recentEntries = accountIds.length
    ? await prisma.entry.findMany({
        where: { accountId: { in: accountIds } },
        orderBy: [{ bookedAt: 'desc' }, { id: 'desc' }],
        take: RECENT_ENTRY_LIMIT,
        include: {
          account: { select: { id: true, name: true, currency: true } },
          transfer: {
            select: {
              reference: true,
              title: true,
              type: true,
              category: true,
              status: true,
              externalName: true,
              externalIban: true,
              sourceAccount: PARTY,
              destinationAccount: PARTY,
            },
          },
        },
      })
    : []

  // Totals are grouped by currency — summing across currencies would be wrong.
  const balancesByCurrency = openAccounts.reduce<Record<string, bigint>>((acc, account) => {
    acc[account.currency] = (acc[account.currency] ?? 0n) + account.balanceCents
    return acc
  }, {})

  const since = new Date()
  since.setDate(since.getDate() - FLOW_WINDOW_DAYS)

  // Grouped by account (not just direction) so each entry can be attributed to
  // its own currency. Adding EUR cents onto a PLN total would silently produce
  // a figure that is not money in any currency.
  const flowRows = accountIds.length
    ? await prisma.entry.groupBy({
        by: ['accountId', 'direction'],
        where: { accountId: { in: accountIds }, bookedAt: { gte: since } },
        _sum: { amountCents: true },
      })
    : []

  const flowByCurrency: Record<string, { inflowCents: bigint; outflowCents: bigint }> = {}

  for (const currency of new Set(accounts.map((account) => account.currency))) {
    flowByCurrency[currency] = { inflowCents: 0n, outflowCents: 0n }
  }

  for (const row of flowRows) {
    const currency = currencyOf.get(row.accountId)
    const bucket = currency ? flowByCurrency[currency] : undefined
    const amount = row._sum.amountCents ?? 0n

    if (!bucket) continue

    if (row.direction === 'CREDIT') {
      bucket.inflowCents += amount
    } else {
      // Debits are stored negative; report the magnitude.
      bucket.outflowCents += amount < 0n ? -amount : amount
    }
  }

  // Walk backwards from today's balance to the opening position, then forwards
  // again to produce one closing figure per day of the bank's calendar.
  const days = Array.from({ length: TREND_DAYS + 1 }, (_, index) =>
    bankDay(new Date(Date.now() - (TREND_DAYS - index) * 86_400_000)),
  )
  const primaryCurrency =
    Object.entries(balancesByCurrency).sort(([, a], [, b]) => (b > a ? 1 : -1))[0]?.[0] ?? 'PLN'
  const primaryIds = accounts.filter((account) => account.currency === primaryCurrency).map((account) => account.id)
  const movements = primaryIds.length
    ? await prisma.entry.findMany({
        where: { accountId: { in: primaryIds }, bookedAt: { gte: dayStart(days[0]!) } },
        select: { amountCents: true, bookedAt: true },
      })
    : []

  const movedOn = new Map<string, bigint>()
  for (const entry of movements) {
    const day = bankDay(entry.bookedAt)
    movedOn.set(day, (movedOn.get(day) ?? 0n) + entry.amountCents)
  }

  const closing = accounts
    .filter((account) => account.currency === primaryCurrency)
    .reduce((sum, account) => sum + account.balanceCents, 0n)
  let running = movements.reduce((sum, entry) => sum - entry.amountCents, closing)
  const balanceTrend = days.map((date) => {
    running += movedOn.get(date) ?? 0n
    return { date, balanceCents: running }
  })

  const { overviewLayout } = await prisma.user.findUniqueOrThrow({
    where: { id: user.id },
    select: { overviewLayout: true },
  })

  return serializeBigInt({
    accounts,
    recentEntries: recentEntries.map((entry) => showParties(user.id, entry)),
    layout: normalizeLayout(overviewLayout),
    summary: {
      balancesByCurrency,
      flowByCurrency,
      primaryCurrency,
      balanceTrend,
      accountCount: openAccounts.length,
    },
  })
})
