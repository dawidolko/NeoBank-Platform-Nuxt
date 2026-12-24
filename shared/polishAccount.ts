// Reads a Polish account number (NRB): check digits, the bank behind it and the branch code's own check digit.
import { ibanNumericForm, mod97 } from './ibanRegistry'

/** The first four digits of the bank's code. Only banks that are certain are listed; the full register is kept by NBP. */
export const POLISH_BANKS: Record<string, string> = {
  '1010': 'Narodowy Bank Polski',
  '1020': 'PKO Bank Polski',
  '1030': 'Citi Handlowy',
  '1050': 'ING Bank Śląski',
  '1090': 'Erste Bank Polska (Santander)',
  '1130': 'Bank Gospodarstwa Krajowego',
  '1140': 'mBank',
  '1160': 'Bank Millennium',
  '1240': 'Bank Pekao',
  '1320': 'Bank Pocztowy',
  '1540': 'Bank Ochrony Środowiska',
  '1610': 'SGB-Bank',
  '1870': 'Nest Bank',
  '1930': 'Bank Polskiej Spółdzielczości',
  '1940': 'Credit Agricole Bank Polska',
  '2030': 'BNP Paribas Bank Polska',
  '2490': 'Alior Bank',
}

const SORT_CODE_WEIGHTS = [3, 9, 7, 1, 3, 9, 7]

export interface AccountReport {
  digits: string
  /** "61 1090 1014 0000 0712 1981 2874" */
  grouped: string
  checkDigits: string
  sortCode: string
  customerPart: string
  bank: string | null
  sortCodeOk: boolean
  expectedCheckDigits: string | null
  problem: 'empty' | 'characters' | 'length' | 'checksum' | null
  valid: boolean
}

export function inspectPolishAccount(input: string): AccountReport {
  const digits = input.toUpperCase().replace(/[\s-]/g, '').replace(/^PL/, '')
  const clean = /^\d*$/.test(digits)
  const complete = clean && digits.length === 26
  const sortCode = digits.slice(2, 10)
  const sum = SORT_CODE_WEIGHTS.reduce((total, weight, index) => total + weight * Number(sortCode[index] ?? 0), 0)

  let problem: AccountReport['problem'] = null
  if (!digits) problem = 'empty'
  else if (!clean) problem = 'characters'
  else if (!complete) problem = 'length'
  else if (mod97(ibanNumericForm(`PL${digits}`)) !== 1) problem = 'checksum'

  return {
    digits,
    grouped: `${digits.slice(0, 2)} ${digits.slice(2).replace(/(.{4})/g, '$1 ')}`.trim(),
    checkDigits: digits.slice(0, 2),
    sortCode,
    customerPart: digits.slice(10),
    bank: clean ? (POLISH_BANKS[digits.slice(2, 6)] ?? null) : null,
    sortCodeOk: clean && sortCode.length === 8 && (10 - (sum % 10)) % 10 === Number(sortCode[7]),
    expectedCheckDigits: complete ? String(98 - mod97(ibanNumericForm(`PL00${digits.slice(2)}`))).padStart(2, '0') : null,
    problem,
    valid: problem === null,
  }
}

/** Polish customers write their number without the country code; the bank stores the IBAN. */
export function toIban(input: string): string {
  const clean = input.replace(/[\s-]/g, '').toUpperCase()

  return /^\d{26}$/.test(clean) ? `PL${clean}` : clean
}
