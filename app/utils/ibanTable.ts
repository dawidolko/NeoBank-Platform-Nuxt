// The IBAN length table of the checker page, with country names in the page's language.
import { IBAN_REGISTRY } from '~~/shared/ibanRegistry'
import type { Locale } from '~~/shared/site'

/**
 * Polish names in Polish alphabetical order. Written down on purpose: names and
 * sorting from Intl differ between Node and browsers, and the page would then
 * change under the reader when it wakes up.
 */
export const POLISH_COUNTRIES: Array<[code: string, name: string]> = [
  ['AL', 'Albania'],
  ['AD', 'Andora'],
  ['SA', 'Arabia Saudyjska'],
  ['AT', 'Austria'],
  ['AZ', 'Azerbejdżan'],
  ['BH', 'Bahrajn'],
  ['BE', 'Belgia'],
  ['BY', 'Białoruś'],
  ['BA', 'Bośnia i Hercegowina'],
  ['BR', 'Brazylia'],
  ['VG', 'Brytyjskie Wyspy Dziewicze'],
  ['BG', 'Bułgaria'],
  ['HR', 'Chorwacja'],
  ['CY', 'Cypr'],
  ['ME', 'Czarnogóra'],
  ['CZ', 'Czechy'],
  ['DK', 'Dania'],
  ['DO', 'Dominikana'],
  ['EG', 'Egipt'],
  ['EE', 'Estonia'],
  ['FI', 'Finlandia'],
  ['FR', 'Francja'],
  ['GI', 'Gibraltar'],
  ['GR', 'Grecja'],
  ['GL', 'Grenlandia'],
  ['GE', 'Gruzja'],
  ['GT', 'Gwatemala'],
  ['ES', 'Hiszpania'],
  ['NL', 'Holandia'],
  ['IQ', 'Irak'],
  ['IE', 'Irlandia'],
  ['IS', 'Islandia'],
  ['IL', 'Izrael'],
  ['JO', 'Jordania'],
  ['QA', 'Katar'],
  ['KZ', 'Kazachstan'],
  ['XK', 'Kosowo'],
  ['CR', 'Kostaryka'],
  ['KW', 'Kuwejt'],
  ['LB', 'Liban'],
  ['LI', 'Liechtenstein'],
  ['LT', 'Litwa'],
  ['LU', 'Luksemburg'],
  ['LV', 'Łotwa'],
  ['MK', 'Macedonia Północna'],
  ['MT', 'Malta'],
  ['MR', 'Mauretania'],
  ['MU', 'Mauritius'],
  ['MD', 'Mołdawia'],
  ['MC', 'Monako'],
  ['DE', 'Niemcy'],
  ['NO', 'Norwegia'],
  ['PK', 'Pakistan'],
  ['PL', 'Polska'],
  ['PT', 'Portugalia'],
  ['RO', 'Rumunia'],
  ['LC', 'Saint Lucia'],
  ['SV', 'Salwador'],
  ['SM', 'San Marino'],
  ['RS', 'Serbia'],
  ['SC', 'Seszele'],
  ['SK', 'Słowacja'],
  ['SI', 'Słowenia'],
  ['CH', 'Szwajcaria'],
  ['SE', 'Szwecja'],
  ['PS', 'Terytoria Palestyńskie'],
  ['TL', 'Timor Wschodni'],
  ['TN', 'Tunezja'],
  ['TR', 'Turcja'],
  ['UA', 'Ukraina'],
  ['VA', 'Watykan'],
  ['HU', 'Węgry'],
  ['GB', 'Wielka Brytania'],
  ['IT', 'Włochy'],
  ['FO', 'Wyspy Owcze'],
  ['ST', 'Wyspy Świętego Tomasza i Książęca'],
  ['AE', 'Zjednoczone Emiraty Arabskie'],
]

export function ibanLengthRows(locale: Locale): string[][] {
  if (locale === 'pl') return POLISH_COUNTRIES.map(([code, name]) => [name, code, String(IBAN_REGISTRY[code]!.length)])

  return Object.entries(IBAN_REGISTRY)
    .map(([code, { name, length }]) => [name, code, String(length)])
    .sort((a, b) => (a[0]! < b[0]! ? -1 : 1))
}
