// Monthly budgets per spending category, measured against this month's outgoing payments.
import type { Category, Currency } from '@prisma/client'
import { prisma } from '../utils/prisma'
import { budgetState } from '../utils/moneyRules'
import { recordAudit } from './audit'
import { TransferError } from './transfers'

export async function listBudgets(userId: string) {
  const monthStart = new Date()
  monthStart.setDate(1)
  monthStart.setHours(0, 0, 0, 0)

  const [budgets, spending] = await Promise.all([
    prisma.budget.findMany({ where: { userId }, orderBy: { createdAt: 'asc' } }),
    prisma.transfer.groupBy({
      by: ['category', 'currency'],
      _sum: { amountCents: true },
      where: {
        sourceAccount: { userId },
        type: { in: ['EXTERNAL', 'WITHDRAWAL'] },
        status: 'COMPLETED',
        createdAt: { gte: monthStart },
      },
    }),
  ])

  return budgets.map((budget) => {
    const spentCents =
      spending.find((row) => row.category === budget.category && row.currency === budget.currency)?._sum
        .amountCents ?? 0n

    return { ...budget, spentCents, state: budgetState(spentCents, budget.limitCents) }
  })
}

export function setBudget(userId: string, input: { category: Category; currency: Currency; limitCents: bigint }) {
  const key = { userId, category: input.category, currency: input.currency }

  return prisma.$transaction(async (tx) => {
    const budget = await tx.budget.upsert({
      where: { userId_category_currency: key },
      update: { limitCents: input.limitCents },
      create: { ...key, limitCents: input.limitCents },
    })

    await recordAudit(tx, { userId, action: 'budget.saved', entityType: 'Budget', entityId: budget.id })

    return budget
  })
}

export async function deleteBudget(userId: string, budgetId: string) {
  await prisma.$transaction(async (tx) => {
    const { count } = await tx.budget.deleteMany({ where: { id: budgetId, userId } })

    if (count === 0) throw new TransferError('Budget not found', 404)

    await recordAudit(tx, { userId, action: 'budget.deleted', entityType: 'Budget', entityId: budgetId })
  })
}
