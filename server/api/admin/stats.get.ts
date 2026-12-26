/* Bank-wide totals for the administrator overview.
   deposits: What customers hold, per currency: sums never cross currencies. */
import { prisma } from '../../utils/prisma'
import { requireRole } from '../../utils/auth'
import { visiblePeople, visibleTransfers } from '../../utils/demo'
import { serializeBigInt } from '../../utils/serialize'
import { TREASURY_EMAIL } from '../../services/transfers'

export default defineEventHandler(async (event) => {
  const admin = requireRole(event, 'ADMIN')
  const people = visiblePeople(admin)
  const seen = visibleTransfers(admin)

  const [users, accounts, transfers, volume, byStatus, recent] = await Promise.all([
    prisma.user.count({ where: { ...people, email: { not: TREASURY_EMAIL } } }),
    prisma.account.count({ where: { system: false, user: people } }),
    prisma.transfer.count({ where: seen }),
    prisma.transfer.groupBy({
      by: ['currency'],
      _sum: { amountCents: true },
      where: { ...seen, status: 'COMPLETED' },
    }),
    prisma.transfer.groupBy({ by: ['status'], where: seen, _count: { _all: true } }),
    prisma.transfer.findMany({
      where: seen,
      orderBy: { createdAt: 'desc' },
      take: 8,
      include: {
        sourceAccount: { select: { iban: true, user: { select: { firstName: true, lastName: true } } } },
      },
    }),
  ])

  const deposits = await prisma.account.groupBy({
    by: ['currency'],
    _sum: { balanceCents: true },
    where: { system: false, user: people },
  })

  return serializeBigInt({
    totals: {
      users,
      accounts,
      transfers,
    },
    volumeByCurrency: Object.fromEntries(volume.map((row) => [row.currency, row._sum.amountCents ?? 0n])),
    depositsByCurrency: Object.fromEntries(deposits.map((row) => [row.currency, row._sum.balanceCents ?? 0n])),
    transfersByStatus: byStatus.map((row) => ({ status: row.status, count: row._count._all })),
    recentTransfers: recent,
  })
})
