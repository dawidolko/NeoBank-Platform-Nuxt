// When an ordinary transfer sent through Elixir reaches the other bank, from the public session times of KIR.

/** Files are taken until `until`, banks get them from about `from`. Minutes after midnight, Warsaw time. */
export const ELIXIR_SESSIONS = [
  { until: 9 * 60 + 30, from: 10 * 60 + 30, to: 11 * 60 },
  { until: 13 * 60 + 30, from: 14 * 60 + 30, to: 15 * 60 },
  { until: 16 * 60, from: 17 * 60, to: 17 * 60 + 30 },
] as const

const day = (date: Date) => date.toISOString().slice(0, 10)
const plus = (iso: string, days: number) => {
  const date = new Date(`${iso}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)

  return day(date)
}

/** Easter Sunday, by the anonymous Gregorian algorithm. */
export function easter(year: number): string {
  const a = year % 19
  const b = Math.floor(year / 100)
  const c = year % 100
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const month = Math.floor((h + l - 7 * m + 114) / 31)
  const date = ((h + l - 7 * m + 114) % 31) + 1

  return `${year}-${String(month).padStart(2, '0')}-${String(date).padStart(2, '0')}`
}

/** Days off work in Poland, Christmas Eve included since 2025. */
export function polishHolidays(year: number): string[] {
  const sunday = easter(year)
  const fixed = ['01-01', '01-06', '05-01', '05-03', '08-15', '11-01', '11-11', ...(year >= 2025 ? ['12-24'] : []), '12-25', '12-26']

  return [...fixed.map((date) => `${year}-${date}`), sunday, plus(sunday, 1), plus(sunday, 49), plus(sunday, 60)]
}

export function isBankingDay(iso: string): boolean {
  const weekday = new Date(`${iso}T00:00:00Z`).getUTCDay()

  return weekday !== 0 && weekday !== 6 && !polishHolidays(Number(iso.slice(0, 4))).includes(iso)
}

export function nextBankingDay(iso: string): string {
  let next = plus(iso, 1)
  while (!isBankingDay(next)) next = plus(next, 1)

  return next
}

/** The last working day of the year has only the first two sessions. */
const sessionsOn = (iso: string) => (nextBankingDay(iso).slice(0, 4) === iso.slice(0, 4) ? ELIXIR_SESSIONS : ELIXIR_SESSIONS.slice(0, 2))

export interface Arrival { day: string; from: number; to: number; session: number }

/** The session a transfer catches, for a bank that sends its file `lead` minutes before the session closes. */
export function elixirArrival(iso: string, minutes: number, lead = 60): Arrival {
  if (isBankingDay(iso)) {
    const index = sessionsOn(iso).findIndex((session) => minutes <= session.until - lead)
    if (index >= 0) return { day: iso, from: ELIXIR_SESSIONS[index]!.from, to: ELIXIR_SESSIONS[index]!.to, session: index + 1 }
  }

  return { day: nextBankingDay(iso), from: ELIXIR_SESSIONS[0].from, to: ELIXIR_SESSIONS[0].to, session: 1 }
}
