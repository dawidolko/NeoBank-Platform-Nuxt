// IBAN length per country, after the SWIFT IBAN Registry (ISO 13616). Used by server and browser.
export const IBAN_REGISTRY: Record<string, { name: string; length: number }> = Object.fromEntries(
  (
    'AD:Andorra:24 AE:United Arab Emirates:23 AL:Albania:28 AT:Austria:20 AZ:Azerbaijan:28 BA:Bosnia and Herzegovina:20 ' +
    'BE:Belgium:16 BG:Bulgaria:22 BH:Bahrain:22 BR:Brazil:29 BY:Belarus:28 CH:Switzerland:21 CR:Costa Rica:22 CY:Cyprus:28 ' +
    'CZ:Czechia:24 DE:Germany:22 DK:Denmark:18 DO:Dominican Republic:28 EE:Estonia:20 EG:Egypt:29 ES:Spain:24 FI:Finland:18 ' +
    'FO:Faroe Islands:18 FR:France:27 GB:United Kingdom:22 GE:Georgia:22 GI:Gibraltar:23 GL:Greenland:18 GR:Greece:27 ' +
    'GT:Guatemala:28 HR:Croatia:21 HU:Hungary:28 IE:Ireland:22 IL:Israel:23 IQ:Iraq:23 IS:Iceland:26 IT:Italy:27 JO:Jordan:30 ' +
    'KW:Kuwait:30 KZ:Kazakhstan:20 LB:Lebanon:28 LC:Saint Lucia:32 LI:Liechtenstein:21 LT:Lithuania:20 LU:Luxembourg:20 ' +
    'LV:Latvia:21 MC:Monaco:27 MD:Moldova:24 ME:Montenegro:22 MK:North Macedonia:19 MR:Mauritania:27 MT:Malta:31 ' +
    'MU:Mauritius:30 NL:Netherlands:18 NO:Norway:15 PK:Pakistan:24 PL:Poland:28 PS:Palestine:29 PT:Portugal:25 QA:Qatar:29 ' +
    'RO:Romania:24 RS:Serbia:22 SA:Saudi Arabia:24 SC:Seychelles:31 SE:Sweden:24 SI:Slovenia:19 SK:Slovakia:24 ' +
    'SM:San Marino:27 ST:Sao Tome and Principe:25 SV:El Salvador:28 TL:Timor-Leste:23 TN:Tunisia:24 TR:Turkey:26 ' +
    'UA:Ukraine:29 VA:Vatican City:22 VG:British Virgin Islands:24 XK:Kosovo:20'
  )
    .split(/ (?=[A-Z]{2}:)/)
    .map((row) => {
      const [code, name, length] = row.split(':')

      return [code!, { name: name!, length: Number(length) }]
    }),
)

/** mod-97 digit by digit, so an IBAN of any length stays an ordinary number. */
export function mod97(numeric: string): number {
  let remainder = 0

  for (const char of numeric) remainder = (remainder * 10 + Number(char)) % 97

  return remainder
}

/** Move the first four characters to the end and turn letters into 10..35. */
export function ibanNumericForm(iban: string): string {
  return (iban.slice(4) + iban.slice(0, 4)).replace(/[A-Z]/g, (char) => String(char.charCodeAt(0) - 55))
}

export interface IbanReport {
  iban: string
  grouped: string
  country: string | null
  expectedLength: number | null
  numeric: string | null
  remainder: number | null
  valid: boolean
  problem: string | null
  /** What the check digits would have to be for the rest of the number to pass. */
  expectedCheckDigits: string | null
}

export function inspectIban(input: string): IbanReport {
  const iban = input.replace(/[\s-]+/g, '').toUpperCase()
  const entry = IBAN_REGISTRY[iban.slice(0, 2)]
  const shaped = /^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(iban)
  const numeric = shaped ? ibanNumericForm(iban) : null
  const remainder = numeric === null ? null : mod97(numeric)
  const complete = shaped && entry !== undefined && iban.length === entry.length

  let problem: string | null = null
  if (!shaped) problem = 'An IBAN starts with two letters and two digits, followed by letters and digits only.'
  else if (!entry) problem = `${iban.slice(0, 2)} is not a country code in the registry.`
  else if (iban.length !== entry.length) problem = `${entry.name} IBANs have ${entry.length} characters; this has ${iban.length}.`
  else if (remainder !== 1) problem = `The checksum fails: the remainder is ${remainder}, it must be 1.`

  return {
    iban,
    grouped: iban.replace(/(.{4})/g, '$1 ').trim(),
    country: entry?.name ?? null,
    expectedLength: entry?.length ?? null,
    numeric,
    remainder,
    valid: problem === null,
    problem,
    expectedCheckDigits: complete
      ? String(98 - mod97(ibanNumericForm(`${iban.slice(0, 2)}00${iban.slice(4)}`))).padStart(2, '0')
      : null,
  }
}
