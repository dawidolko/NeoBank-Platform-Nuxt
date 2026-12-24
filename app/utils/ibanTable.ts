// The IBAN length table of the checker page, with country names in the page's language.
import { IBAN_REGISTRY } from '~~/shared/ibanRegistry'
import type { Locale } from '~~/shared/site'

export function ibanLengthRows(locale: Locale): string[][] {
  const names = new Intl.DisplayNames('pl', { type: 'region' })

  return Object.entries(IBAN_REGISTRY)
    .map(([code, { name, length }]) => [locale === 'pl' ? (names.of(code) ?? name) : name, code, String(length)])
    .sort((a, b) => a[0]!.localeCompare(b[0]!, locale))
}
