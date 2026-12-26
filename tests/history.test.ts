/* Reading an amount typed into the transaction search. */
import { describe, expect, it } from 'vitest'
import { amountInCents } from '../server/services/history'

describe('amountInCents', () => {
  it.each([['229,88', 22_988n], ['229.88', 22_988n], ['-1 000', 100_000n], ['4,5', 450n], ['0', 0n]])('reads %s', (text, cents) => {
    expect(amountInCents(text)).toBe(cents)
  })

  it.each(['', 'Lidl', '12,345', 'NB-0000047D', '1,2,3'])('leaves %s as words', (text) => {
    expect(amountInCents(text)).toBeNull()
  })
})
