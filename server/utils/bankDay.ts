/* Calendar days as the bank counts them: in Warsaw time, whatever zone the server runs in.
   Warsaw is one or two hours ahead of UTC and never changes its clocks at midnight. */
const ZONE = 'Europe/Warsaw'

export function bankDay(moment = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: ZONE }).format(moment)
}

export function dayStart(day: string): Date {
  const utcMidnight = Date.parse(`${day}T00:00:00Z`)

  for (const hours of [2, 1]) {
    const candidate = new Date(utcMidnight - hours * 3_600_000)
    if (bankDay(candidate) === day && bankDay(new Date(candidate.getTime() - 1)) !== day) return candidate
  }

  throw new Error(`Not a calendar day: ${day}`)
}

export function nextDay(day: string): string {
  return new Date(Date.parse(`${day}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10)
}

export function dayRange(from?: string, to?: string) {
  return {
    ...(from ? { gte: dayStart(from) } : {}),
    ...(to ? { lt: dayStart(nextDay(to)) } : {}),
  }
}

export const todayStart = () => dayStart(bankDay())
export const monthStart = () => dayStart(`${bankDay().slice(0, 7)}-01`)
