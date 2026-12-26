/* Unit tests for round-ups, shares, splits, budgets, card limits and demo exchange. */
import { describe, expect, it } from 'vitest'
import { convertCents } from '../server/utils/fx'
import {
  budgetState,
  cardDeclineReason,
  depositShareCents,
  roundUpCents,
  splitShares,
} from '../server/utils/moneyRules'

describe('round-ups and shares', () => {
  it('lifts to the next step and saves nothing on a round amount', () => {
    expect(roundUpCents(1382n, 500n)).toBe(118n)
    expect(roundUpCents(1500n, 500n)).toBe(0n)
    expect(roundUpCents(1n, 1000n)).toBe(999n)
    expect(roundUpCents(100n, 0n)).toBe(0n)
  })

  it('takes a whole-grosz share and rejects silly percentages', () => {
    expect(depositShareCents(999n, 10)).toBe(99n)
    expect(depositShareCents(1000n, 0)).toBe(0n)
    expect(depositShareCents(1000n, 101)).toBe(0n)
  })
})

describe('bill splitting', () => {
  it('always adds back up to the total', () => {
    for (const [total, people] of [[10000n, 3], [1n, 4], [999n, 7]] as const) {
      const shares = splitShares(total, people)

      expect(shares.reduce((a, b) => a + b, 0n)).toBe(total)
      expect(shares[0]! - shares.at(-1)!).toBeLessThanOrEqual(1n)
    }
  })
})

describe('budgets', () => {
  it('warns from 80% and is over only past the limit', () => {
    expect(budgetState(7999n, 10000n)).toBe('ok')
    expect(budgetState(8000n, 10000n)).toBe('warning')
    expect(budgetState(10000n, 10000n)).toBe('warning')
    expect(budgetState(10001n, 10000n)).toBe('over')
  })
})

describe('card controls', () => {
  const card = {
    status: 'ACTIVE',
    virtual: false,
    onlinePayments: true,
    perPaymentLimitCents: 5000n,
    dailyLimitCents: 8000n,
    expiryMonth: 12,
    expiryYear: 2030,
  }
  const payment = { amountCents: 4000n, online: true, spentTodayCents: 0n, now: new Date('2027-01-15') }

  it('allows a payment inside every limit', () => {
    expect(cardDeclineReason(card, payment)).toBeNull()
  })

  it.each([
    [{ status: 'BLOCKED' }, {}, /frozen/],
    [{ onlinePayments: false }, {}, /online/],
    [{ virtual: true }, { online: false }, /virtual/],
    [{ expiryYear: 2026 }, {}, /expired/],
    [{}, { amountCents: 5001n }, /one payment/],
    [{}, { spentTodayCents: 4001n }, /daily/],
  ])('declines case %#', (change, attempt, reason) => {
    expect(cardDeclineReason({ ...card, ...change }, { ...payment, ...attempt })).toMatch(reason)
  })
})

describe('demo exchange', () => {
  it('rounds down, so there and back never gains', () => {
    for (const amount of [1n, 99n, 10_000n, 123_457n]) {
      expect(convertCents(convertCents(amount, 'PLN', 'EUR'), 'EUR', 'PLN')).toBeLessThanOrEqual(amount)
    }

    expect(convertCents(43_000n, 'PLN', 'EUR')).toBe(10_000n)
  })
})
