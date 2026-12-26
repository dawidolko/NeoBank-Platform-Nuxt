/* Bank days in Warsaw time, the overview layout and the PDF statement. */
import { readFileSync } from 'node:fs'
import { PDFDocument } from 'pdf-lib'
import { describe, expect, it } from 'vitest'
import { drawStatement } from '../server/services/statementPdf'
import { bankDay, dayRange, dayStart, nextDay } from '../server/utils/bankDay'
import { OVERVIEW_BLOCKS, normalizeLayout } from '../shared/overview'

describe('bank days', () => {
  it('follow Warsaw time in winter and summer', () => {
    expect(bankDay(new Date('2026-12-23T23:30:00Z'))).toBe('2026-12-24')
    expect(dayStart('2026-01-15').toISOString()).toBe('2026-01-14T23:00:00.000Z')
    expect(dayStart('2026-07-15').toISOString()).toBe('2026-07-14T22:00:00.000Z')
  })

  it('cover the whole last day, also when the clocks change', () => {
    expect(nextDay('2026-12-31')).toBe('2027-01-01')
    expect(dayRange('2026-10-25', '2026-10-25')).toEqual({ gte: new Date('2026-10-24T22:00:00Z'), lt: new Date('2026-10-25T23:00:00Z') })
  })
})

describe('overview layout', () => {
  it('keeps the saved order and adds what is new', () => {
    expect(normalizeLayout({ order: ['goals', 'goals', 'nonsense'], hidden: ['budgets'] })).toEqual({
      order: ['goals', ...OVERVIEW_BLOCKS.filter((block) => block !== 'goals')],
      hidden: ['budgets'],
    })
  })

  it('survives anything stored', () => {
    expect(normalizeLayout(null).order).toEqual([...OVERVIEW_BLOCKS])
    expect(normalizeLayout('x').hidden).toEqual([])
  })
})

describe('PDF statement', () => {
  const font = (name: string) => new Uint8Array(readFileSync(new URL(`../server/assets/fonts/${name}`, import.meta.url)))
  const line = (n: number) => ({
    id: String(n), accountId: 'a', transferId: String(n), direction: 'DEBIT', amountCents: -1234n, balanceAfterCents: 100_000n - 1234n * BigInt(n),
    bookedAt: new Date('2026-12-01T10:00:00Z'), transfer: { title: `Żółta łódka ${n} 漢`, reference: `REF${n}` },
  })

  it('has as many pages as it needs, with letters the font does not know left out safely', async () => {
    const bytes = await drawStatement(
      {
        account: { id: 'a', name: 'Everyday Account', iban: 'PL61109010140000071219812874', currency: 'PLN' }, holder: 'Anna Kowalska',
        from: '2026-12-01', to: '2026-12-31', openingCents: 100_000n, inCents: 0n, outCents: -74_040n, closingCents: 25_960n, truncated: false,
        lines: Array.from({ length: 60 }, (_, n) => line(n + 1)),
      } as unknown as Parameters<typeof drawStatement>[0],
      'pl',
      { regular: font('statement-regular.ttf'), bold: font('statement-bold.ttf') },
    )
    const file = await PDFDocument.load(bytes)
    expect(file.getPageCount()).toBeGreaterThan(1)
    expect(file.getTitle()).toContain('Wyciąg z konta')
  })
})
