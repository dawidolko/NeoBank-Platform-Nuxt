/* The free tools: Elixir sessions and holidays, the Polish account number, the month planner and the pretend
   transfer. */
import { describe, expect, it } from 'vitest'
import { ibanLengthRows, POLISH_COUNTRIES } from '../app/utils/ibanTable'
import { IBAN_REGISTRY } from '../shared/ibanRegistry'
import { easter, elixirArrival, isBankingDay, nextBankingDay, polishHolidays } from '../shared/elixir'
import { planBudget } from '../shared/householdBudget'
import { inspectPolishAccount, toIban } from '../shared/polishAccount'
import { DEMO_OPENING, bookTransfer, sumOfEntries } from '../shared/transferDemo'

describe('Elixir', () => {
  it('knows movable holidays', () => {
    expect([easter(2025), easter(2026), easter(2027)]).toEqual(['2025-04-20', '2026-04-05', '2027-03-28'])
    expect(polishHolidays(2026)).toEqual(expect.arrayContaining(['2026-04-06', '2026-06-04', '2026-12-24']))
    expect(isBankingDay('2024-12-24')).toBe(true)
  })

  it('picks the session a transfer still catches', () => {
    expect(elixirArrival('2026-03-10', 8 * 60)).toMatchObject({ day: '2026-03-10', session: 1 })
    expect(elixirArrival('2026-03-10', 9 * 60)).toMatchObject({ day: '2026-03-10', session: 2 })
    expect(elixirArrival('2026-03-10', 18 * 60)).toMatchObject({ day: '2026-03-11', session: 1 })
  })

  it('skips weekends and holidays', () => {
    expect(elixirArrival('2026-03-13', 20 * 60).day).toBe('2026-03-16')
    expect(nextBankingDay('2026-12-23')).toBe('2026-12-28')
  })

  it('has only two sessions on the last working day of the year', () => {
    expect(elixirArrival('2026-12-31', 14 * 60)).toMatchObject({ day: '2027-01-04', session: 1 })
  })
})

describe('Polish account number', () => {
  it('reads the bank and the check digits', () => {
    expect(inspectPolishAccount('61 1090 1014 0000 0712 1981 2874')).toMatchObject({ valid: true, bank: 'Erste Bank Polska (Santander)', sortCodeOk: true, customerPart: '0000071219812874' })
    expect(inspectPolishAccount('PL61109010140000071219812874').valid).toBe(true)
  })

  it('says what is wrong', () => {
    expect(inspectPolishAccount('62 1090 1014 0000 0712 1981 2874')).toMatchObject({ problem: 'checksum', expectedCheckDigits: '61' })
    expect(inspectPolishAccount('6110').problem).toBe('length')
    expect(inspectPolishAccount('61X').problem).toBe('characters')
    expect(inspectPolishAccount('').problem).toBe('empty')
  })

  it('adds the country only to a bare number', () => {
    expect(toIban('61 1090 1014 0000 0712 1981 2874')).toBe('PL61109010140000071219812874')
    expect(toIban('DE89 3704 0044 0532 0130 00')).toBe('DE89370400440532013000')
  })
})

describe('month planner', () => {
  it('splits spending into three groups', () => {
    const plan = planBudget(8000, { home: 2600, food: 1400, fun: 800, savings: 1000 })
    expect(plan).toMatchObject({ out: 5800, left: 2200 })
    expect(plan.groups.needs).toEqual({ amount: 4000, target: 4000, share: 50 })
  })

  it('treats empty and negative fields as zero', () => {
    expect(planBudget(Number.NaN, { home: -5 })).toMatchObject({ income: 0, out: 0, left: 0 })
  })
})

describe('pretend transfer', () => {
  it('writes both sides and keeps the total', () => {
    const books = bookTransfer(DEMO_OPENING, 'anna', 8450)
    expect(sumOfEntries(books)).toBe(0)
    expect(books.anna + books.piotr).toBe(DEMO_OPENING.anna + DEMO_OPENING.piotr)
    expect(books.entries).toHaveLength(2)
  })

  it('refuses what cannot happen', () => {
    for (const cents of [0, -1, 1.5, 10_000_000]) expect(bookTransfer(DEMO_OPENING, 'anna', cents)).toBe(DEMO_OPENING)
  })
})

describe('IBAN country table', () => {
  it('names every country of the registry once in both languages', () => {
    const codes = Object.keys(IBAN_REGISTRY).sort()
    expect(POLISH_COUNTRIES.map(([code]) => code).sort()).toEqual(codes)
    for (const locale of ['en', 'pl'] as const) expect(ibanLengthRows(locale).map((row) => row[1]).sort()).toEqual(codes)
    expect(ibanLengthRows('pl').find((row) => row[1] === 'PL')).toEqual(['Polska', 'PL', '28'])
  })
})
