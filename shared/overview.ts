/* Blocks of the overview page and the rule that turns a saved order into a complete one.
   normalizeLayout: Drops unknown and repeated names and puts blocks added since the last save at the end. */
export const OVERVIEW_BLOCKS = ['accounts', 'activity', 'spending', 'budgets', 'goals', 'upcoming'] as const
export type OverviewBlock = (typeof OVERVIEW_BLOCKS)[number]

export interface OverviewLayout {
  order: OverviewBlock[]
  hidden: OverviewBlock[]
}

const isBlock = (value: unknown): value is OverviewBlock => (OVERVIEW_BLOCKS as readonly unknown[]).includes(value)

export function normalizeLayout(value: unknown): OverviewLayout {
  const saved = (value ?? {}) as { order?: unknown; hidden?: unknown }
  const list = (input: unknown) => [...new Set(Array.isArray(input) ? input.filter(isBlock) : [])]
  const order = list(saved.order)

  return { order: [...order, ...OVERVIEW_BLOCKS.filter((block) => !order.includes(block))], hidden: list(saved.hidden) }
}
