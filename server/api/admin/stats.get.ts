// Bank-wide totals for the administrator overview.
import { prisma } from '../../utils/prisma'
import { requireRole } from '../../utils/auth'
import { serializeBigInt } from '../../utils/serialize'
import { TREASURY_EMAIL } from '../../services/transfers'

export default defineEventHandler(async (event) => {
  requireRole(event, 'ADMIN')

  const [users, accounts, transfers, volume, byStatus, recent] = await Promise.all([
    prisma.user.count({ where: { email: { not: TREASURY_EMAIL } } }),
    prisma.account.count({ where: { system: false } }),
    prisma.transfer.count(),
    prisma.transfer.groupBy({
      by: ['currency'],
      _sum: { amountCents: true },
      where: { status: 'COMPLETED' },
    }),
    prisma.transfer.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.transfer.findMany({
      orderBy: { createdAt: 'desc' },
      take: 8,
      include: {
        sourceAccount: { select: { iban: true, user: { select: { firstName: true, lastName: true } } } },
      },
    }),
  ])

  // What customers hold, per currency: sums never cross currencies.
  const deposits = await prisma.account.groupBy({
    by: ['currency'],
    _sum: { balanceCents: true },
    where: { system: false },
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
