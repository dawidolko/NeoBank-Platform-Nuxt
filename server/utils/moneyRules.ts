// Pure rules for round-ups, deposit shares, bill splits, budgets and card limits.

/** What it takes to lift an amount to the next multiple of `stepCents`. */
export function roundUpCents(amountCents: bigint, stepCents: bigint): bigint {
  if (stepCents <= 0n) return 0n

  return (stepCents - (amountCents % stepCents)) % stepCents
}

export function depositShareCents(amountCents: bigint, percent: number): bigint {
  if (!Number.isInteger(percent) || percent < 1 || percent > 100) return 0n

  return (amountCents * BigInt(percent)) / 100n
}

/** Split to the last grosz: the shares always add up to the total. */
export function splitShares(totalCents: bigint, people: number): bigint[] {
  const count = BigInt(people)
  const base = totalCents / count
  const remainder = totalCents % count

  return Array.from({ length: people }, (_, index) => (BigInt(index) < remainder ? base + 1n : base))
}

export type BudgetState = 'ok' | 'warning' | 'over'

export function budgetState(spentCents: bigint, limitCents: bigint): BudgetState {
  if (spentCents > limitCents) return 'over'
  if (spentCents * 5n >= limitCents * 4n) return 'warning'

  return 'ok'
}

export interface CardRules {
  status: string
  virtual: boolean
  onlinePayments: boolean
  perPaymentLimitCents: bigint | null
  dailyLimitCents: bigint | null
  expiryMonth: number
  expiryYear: number
}

/** Why this card payment must be refused, or null when it may go ahead. */
export function cardDeclineReason(
  card: CardRules,
  payment: { amountCents: bigint; online: boolean; spentTodayCents: bigint; now: Date },
): string | null {
  if (card.status === 'BLOCKED') return 'the card is frozen'
  if (card.status !== 'ACTIVE') return 'the card is no longer active'

  const expired =
    card.expiryYear < payment.now.getFullYear() ||
    (card.expiryYear === payment.now.getFullYear() && card.expiryMonth < payment.now.getMonth() + 1)

  if (expired) return 'the card has expired'
  if (card.virtual && !payment.online) return 'a virtual card only works online'
  if (payment.online && !card.onlinePayments) return 'online payments are switched off'
  if (card.perPaymentLimitCents !== null && payment.amountCents > card.perPaymentLimitCents) {
    return 'the amount is over the limit for one payment'
  }
  if (card.dailyLimitCents !== null && payment.spentTodayCents + payment.amountCents > card.dailyLimitCents) {
    return 'it would pass the daily limit'
  }

  return null
}
