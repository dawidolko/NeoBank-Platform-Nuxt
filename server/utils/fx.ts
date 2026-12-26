/* Demonstration exchange rates: fixed, invented for this demo, not market data.
   convertCents: Rounds down, so a chain of exchanges can never create money. */
import type { CurrencyCode } from './money'

export const DEMO_RATES: Record<CurrencyCode, bigint> = {
  PLN: 1_000_000n,
  EUR: 4_300_000n,
  USD: 3_950_000n,
  GBP: 5_050_000n,
}

export function convertCents(amountCents: bigint, from: CurrencyCode, to: CurrencyCode): bigint {
  return (amountCents * DEMO_RATES[from]) / DEMO_RATES[to]
}
