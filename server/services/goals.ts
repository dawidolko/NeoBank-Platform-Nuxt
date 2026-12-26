/* Savings goals: each goal is its own savings account plus optional automatic rules.
   deleteGoal: The target and its rules go. The account stays when it holds money and closes when it is empty. */
import type { Currency } from '@prisma/client'
import { prisma } from '../utils/prisma'
import { generateIban } from '../utils/iban'
import { recordAudit } from './audit'
import { TransferError } from './transfers'

const MAX_ACCOUNTS_PER_USER = 10

export function listGoals(userId: string) {
  return prisma.savingsGoal.findMany({
    where: { userId },
    orderBy: { createdAt: 'asc' },
    include: {
      account: { select: { id: true, iban: true, name: true, currency: true, balanceCents: true, status: true } },
      rules: { include: { sourceAccount: { select: { id: true, name: true } } }, orderBy: { createdAt: 'asc' } },
    },
  })
}

export async function createGoal(userId: string, input: { name: string; targetCents: bigint; currency: Currency }) {
  return prisma.$transaction(async (tx) => {
    if ((await tx.account.count({ where: { userId } })) >= MAX_ACCOUNTS_PER_USER) {
      throw new TransferError(`You can hold at most ${MAX_ACCOUNTS_PER_USER} accounts.`)
    }

    const account = await tx.account.create({
      data: { userId, iban: generateIban(), name: input.name, type: 'SAVINGS', currency: input.currency },
    })
    const goal = await tx.savingsGoal.create({
      data: { userId, accountId: account.id, name: input.name, targetCents: input.targetCents },
    })

    await recordAudit(tx, { userId, action: 'goal.created', entityType: 'SavingsGoal', entityId: goal.id })

    return goal
  })
}

export async function deleteGoal(userId: string, goalId: string) {
  await prisma.$transaction(async (tx) => {
    const goal = await tx.savingsGoal.findFirst({ where: { id: goalId, userId }, select: { accountId: true } })

    if (!goal) throw new TransferError('Goal not found', 404)

    await tx.savingsGoal.delete({ where: { id: goalId } })
    await tx.account.updateMany({ where: { id: goal.accountId, balanceCents: 0n, cards: { none: {} } }, data: { status: 'CLOSED' } })

    await recordAudit(tx, { userId, action: 'goal.deleted', entityType: 'SavingsGoal', entityId: goalId })
  })
}

export async function setRule(
  userId: string,
  goalId: string,
  input: { kind: 'ROUND_UP' | 'DEPOSIT_SHARE'; sourceAccountId: string; roundToCents?: bigint; percent?: number },
) {
  return prisma.$transaction(async (tx) => {
    const goal = await tx.savingsGoal.findFirst({ where: { id: goalId, userId }, include: { account: true } })
    const source = await tx.account.findFirst({ where: { id: input.sourceAccountId, userId } })

    if (!goal || !source) throw new TransferError('Goal or account not found', 404)
    if (source.id === goal.accountId) throw new TransferError('Choose an account other than the goal itself')
    if (source.currency !== goal.account.currency) {
      throw new TransferError(`This goal saves ${goal.account.currency}; choose a ${goal.account.currency} account`)
    }

    const key = { goalId, sourceAccountId: source.id, kind: input.kind }
    const values = { roundToCents: input.roundToCents ?? null, percent: input.percent ?? null }
    const rule = await tx.automationRule.upsert({
      where: { goalId_sourceAccountId_kind: key },
      update: values,
      create: { userId, ...key, ...values },
    })

    await recordAudit(tx, { userId, action: 'rule.saved', entityType: 'AutomationRule', entityId: rule.id })

    return rule
  })
}

export async function deleteRule(userId: string, ruleId: string) {
  await prisma.$transaction(async (tx) => {
    const { count } = await tx.automationRule.deleteMany({ where: { id: ruleId, userId } })

    if (count === 0) throw new TransferError('Rule not found', 404)

    await recordAudit(tx, { userId, action: 'rule.deleted', entityType: 'AutomationRule', entityId: ruleId })
  })
}
