/* One account's entries for a period, used by the statement on the screen and by its PDF file.
   Totals come from the database, so they stay right when the list below is cut short. */
import { dayRange, dayStart } from '../utils/bankDay'
import { prisma } from '../utils/prisma'
import { TransferError } from './transfers'

const MAX_LINES = 500

export async function readStatement(
  user: { id: string; firstName: string; lastName: string },
  period: { accountId: string; from: string; to: string },
) {
  const account = await prisma.account.findFirst({
    where: { id: period.accountId, userId: user.id },
    select: { id: true, name: true, iban: true, currency: true },
  })

  if (!account) throw new TransferError('Account not found', 404)

  const during = { accountId: account.id, bookedAt: dayRange(period.from, period.to) }

  const [before, moneyIn, moneyOut, entries] = await Promise.all([
    prisma.entry.aggregate({
      where: { accountId: account.id, bookedAt: { lt: dayStart(period.from) } },
      _sum: { amountCents: true },
    }),
    prisma.entry.aggregate({ where: { ...during, amountCents: { gt: 0 } }, _sum: { amountCents: true } }),
    prisma.entry.aggregate({ where: { ...during, amountCents: { lt: 0 } }, _sum: { amountCents: true } }),
    prisma.entry.findMany({
      where: during,
      orderBy: [{ bookedAt: 'asc' }, { id: 'asc' }],
      take: MAX_LINES + 1,
      include: { transfer: { select: { title: true, reference: true } } },
    }),
  ])

  const openingCents = before._sum.amountCents ?? 0n
  const inCents = moneyIn._sum.amountCents ?? 0n
  const outCents = moneyOut._sum.amountCents ?? 0n

  return {
    account,
    holder: `${user.firstName} ${user.lastName}`,
    from: period.from,
    to: period.to,
    openingCents,
    inCents,
    outCents,
    closingCents: openingCents + inCents + outCents,
    truncated: entries.length > MAX_LINES,
    lines: entries.slice(0, MAX_LINES),
  }
}
