// Household budget planner: what comes in, what goes out, and how that compares with the 50/30/20 split.
export const BUDGET_ROWS = [
  { key: 'home', group: 'needs' },
  { key: 'food', group: 'needs' },
  { key: 'transport', group: 'needs' },
  { key: 'health', group: 'needs' },
  { key: 'loans', group: 'needs' },
  { key: 'fun', group: 'wants' },
  { key: 'shopping', group: 'wants' },
  { key: 'travel', group: 'wants' },
  { key: 'savings', group: 'savings' },
] as const

export type BudgetKey = (typeof BUDGET_ROWS)[number]['key']
export type BudgetGroup = 'needs' | 'wants' | 'savings'
export const SPLIT: Record<BudgetGroup, number> = { needs: 50, wants: 30, savings: 20 }

export interface BudgetPlan { income: number; out: number; left: number; groups: Record<BudgetGroup, { amount: number; target: number; share: number }> }

/** Whole units of currency; an unfinished or negative field counts as zero. */
export function planBudget(income: number, amounts: Partial<Record<BudgetKey, number>>): BudgetPlan {
  const clean = (value: number | undefined) => (Number.isFinite(value) && value! > 0 ? Math.round(value!) : 0)
  const base = clean(income)
  const of = (group: BudgetGroup) => BUDGET_ROWS.filter((row) => row.group === group).reduce((sum, row) => sum + clean(amounts[row.key]), 0)
  const entry = (group: BudgetGroup) => {
    const amount = of(group)

    return { amount, target: Math.round((base * SPLIT[group]) / 100), share: base ? Math.round((amount / base) * 100) : 0 }
  }
  const groups = { needs: entry('needs'), wants: entry('wants'), savings: entry('savings') }
  const out = groups.needs.amount + groups.wants.amount + groups.savings.amount

  return { income: base, out, left: base - out, groups }
}
