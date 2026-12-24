/**
 * Presentation helpers.
 *
 * The API sends money as strings of minor units (BigInt cannot cross JSON),
 * so every formatter takes `string | number | bigint` and converts once here.
 * Dates are always shown in the bank's own time zone, which also keeps the
 * server and the browser rendering the same text.
 */
const TIME_ZONE = 'Europe/Warsaw'

export function useFormat() {
  const { locale, t } = useI18n()
  const tag = computed(() => (locale.value === 'pl' ? 'pl-PL' : 'en-GB'))

  function toMajorUnits(cents: string | number | bigint): number {
    return Number(BigInt(cents ?? 0)) / 100
  }

  function money(cents: string | number | bigint, currency = 'PLN'): string {
    return new Intl.NumberFormat(tag.value, {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      useGrouping: 'always' as never,
    }).format(toMajorUnits(cents))
  }

  /** Whole units only, for chart axes and tight labels. */
  function moneyShort(cents: string | number | bigint, currency = 'PLN'): string {
    return new Intl.NumberFormat(tag.value, {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
      useGrouping: 'always' as never,
    }).format(toMajorUnits(cents))
  }

  /** Signed amount with an explicit +/- prefix, for statement rows. */
  function signedMoney(cents: string | number | bigint, currency = 'PLN'): string {
    const value = BigInt(cents ?? 0)
    if (value === 0n) return money(0, currency)

    return `${value < 0n ? '−' : '+'}${money(value < 0n ? -value : value, currency)}`
  }

  const formatDate = (value: string | Date, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(tag.value, { timeZone: TIME_ZONE, ...options }).format(new Date(value))

  const date = (value: string | Date) => formatDate(value, { day: 'numeric', month: 'short', year: 'numeric' })
  const time = (value: string | Date) => formatDate(value, { hour: '2-digit', minute: '2-digit' })
  const dateTime = (value: string | Date) => `${date(value)}, ${time(value)}`

  /** Calendar day in the bank's time zone, as 2026-12-24. */
  const dayKey = (value: string | Date) =>
    new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE }).format(new Date(value))

  /** Heading of a day in a list: today, yesterday, or the weekday and date. */
  function dayLabel(value: string | Date): string {
    const day = dayKey(value)
    if (day === dayKey(new Date())) return t('date.today')
    if (day === dayKey(new Date(Date.now() - 86_400_000))) return t('date.yesterday')

    const sameYear = day.slice(0, 4) === dayKey(new Date()).slice(0, 4)

    return formatDate(value, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      ...(sameYear ? {} : { year: 'numeric' }),
    })
  }

  /** "Today, 14:20" for recent moments, a plain date for older ones. */
  function relative(value: string | Date): string {
    const day = dayKey(value)
    if (day === dayKey(new Date())) return `${t('date.today')}, ${time(value)}`
    if (day === dayKey(new Date(Date.now() - 86_400_000))) return `${t('date.yesterday')}, ${time(value)}`

    return date(value)
  }

  function month(value: string, length: 'short' | 'long' = 'short'): string {
    return new Intl.DateTimeFormat(tag.value, { month: length, timeZone: 'UTC' }).format(new Date(`${value}-01T00:00:00Z`))
  }

  const percent = (value: number) =>
    new Intl.NumberFormat(tag.value, { style: 'percent', maximumFractionDigits: 0 }).format(value / 100)

  /**
   * Normalizes before grouping, so a value typed with stray spaces or in
   * lowercase renders the same as one straight from the database.
   */
  function iban(value: string | null | undefined): string {
    return (value ?? '').replace(/\s+/g, '').toUpperCase().replace(/(.{4})/g, '$1 ').trim()
  }

  /** Mask all but the last four characters: "•••• 2874". */
  const maskIban = (value: string | null | undefined) => (value ? `•••• ${value.slice(-4)}` : '')

  /** "120,5" or "120.50" typed by a person, as minor units; null when it is not an amount. */
  function parseAmount(input: string): bigint | null {
    const match = input.replace(/[\s\u00a0]/g, '').replace(',', '.').match(/^(\d{1,12})(?:\.(\d{1,2}))?$/)
    if (!match) return null

    return BigInt(match[1]!) * 100n + BigInt((match[2] ?? '').padEnd(2, '0') || '0')
  }

  /** Minor units as an editable field value in the reader's own notation. */
  function toInput(cents: string | null | undefined): string {
    if (!cents) return ''
    const text = (Number(cents) / 100).toFixed(2)

    return locale.value === 'pl' ? text.replace('.', ',') : text
  }

  return {
    money, moneyShort, signedMoney, date, time, dateTime, dayKey, dayLabel, relative, month, percent,
    iban, maskIban, parseAmount, toInput, toMajorUnits,
  }
}
