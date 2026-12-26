/* Draws an account statement as an A4 PDF with its own font, so Polish letters and the minus sign are right.
   plain: The font holds plain and no-break spaces only, while Intl also uses the narrow one.
   printable: Characters the font does not have would come out as empty boxes, so they become question marks. */
import fontkit from '@pdf-lib/fontkit'
import { PDFDocument, rgb, type PDFFont, type PDFPage } from 'pdf-lib'
import type { Locale } from '../../shared/site'
import { translateServerText } from '../../shared/serverText'
import type { readStatement } from './statement'

type Statement = Awaited<ReturnType<typeof readStatement>>

const WORDS = {
  en: {
    title: 'Account statement', demo: 'Demonstration only. NeoBank is not a bank and this is not a bank document.',
    holder: 'Holder', account: 'Account', period: 'Period', opening: 'Opening balance', closing: 'Closing balance',
    in: 'Money in', out: 'Money out', date: 'Date', details: 'Details', amount: 'Amount', balance: 'Balance',
    page: 'Page', of: 'of', none: 'No entries in this period.', truncated: 'Only the first 500 entries are listed.',
  },
  pl: {
    title: 'Wyciąg z konta', demo: 'Wersja demonstracyjna. NeoBank nie jest bankiem, a ten plik nie jest dokumentem bankowym.',
    holder: 'Posiadacz', account: 'Konto', period: 'Okres', opening: 'Saldo początkowe', closing: 'Saldo końcowe',
    in: 'Wpływy', out: 'Wydatki', date: 'Data', details: 'Szczegóły', amount: 'Kwota', balance: 'Saldo',
    page: 'Strona', of: 'z', none: 'Brak operacji w tym okresie.', truncated: 'Lista obejmuje pierwsze 500 operacji.',
  },
} as const

const WIDTH = 595.28
const HEIGHT = 841.89
const MARGIN = 48
const RIGHT = WIDTH - MARGIN
const ROW = 27
const INK = rgb(0, 0, 0)
const SOFT = rgb(0.3, 0.33, 0.38)
const LINE = rgb(0.87, 0.89, 0.9)
const BRAND = rgb(0, 0.459, 0.341)

export async function drawStatement(
  statement: Statement,
  lang: Locale,
  fonts: { regular: Uint8Array; bold: Uint8Array },
): Promise<Uint8Array> {
  const words = WORDS[lang]
  const tag = lang === 'pl' ? 'pl-PL' : 'en-GB'
  const file = await PDFDocument.create()
  file.registerFontkit(fontkit)
  const regular = await file.embedFont(fonts.regular, { subset: true })
  const bold = await file.embedFont(fonts.bold, { subset: true })

  file.setTitle(`${words.title}, NeoBank demo`)
  file.setLanguage(lang)

  const plain = (text: string) => text.replace(/[\u202f\u2009]/g, '\u00a0')
  const money = (cents: bigint) =>
    plain(
      new Intl.NumberFormat(tag, { style: 'currency', currency: statement.account.currency, useGrouping: 'always' as never })
        .format(Number(cents) / 100)
        .replace('-', '−'),
    )
  const day = (value: Date | string) =>
    plain(
      new Intl.DateTimeFormat(tag, { timeZone: 'Europe/Warsaw', day: '2-digit', month: '2-digit', year: 'numeric' }).format(
        typeof value === 'string' ? new Date(`${value}T12:00:00Z`) : value,
      ),
    )

  let page: PDFPage
  let y = 0

  const write = (text: string, x: number, size = 9.5, font: PDFFont = regular, color = INK) =>
    page.drawText(printable(text, font), { x, y, size, font, color })
  const writeRight = (text: string, x: number, size = 9.5, font: PDFFont = regular, color = INK) =>
    page.drawText(printable(text, font), { x: x - font.widthOfTextAtSize(printable(text, font), size), y, size, font, color })
  const rule = () => page.drawLine({ start: { x: MARGIN, y }, end: { x: RIGHT, y }, thickness: 0.6, color: LINE })

  function tableHead() {
    write(words.date, MARGIN, 8.5, bold, SOFT)
    write(words.details, MARGIN + 74, 8.5, bold, SOFT)
    writeRight(words.amount, RIGHT - 96, 8.5, bold, SOFT)
    writeRight(words.balance, RIGHT, 8.5, bold, SOFT)
    y -= 8
    rule()
    y -= 16
  }

  function startPage() {
    page = file.addPage([WIDTH, HEIGHT])
    y = HEIGHT - 58
  }

  startPage()
  write('NeoBank', MARGIN, 15, bold, BRAND)
  writeRight(words.title, RIGHT, 15, bold)
  y -= 18
  write(words.demo, MARGIN, 8.5, regular, SOFT)
  y -= 32

  const facts: Array<[string, string]> = [
    [words.holder, statement.holder],
    [words.account, translateServerText(statement.account.name, lang)],
    ['IBAN', statement.account.iban.replace(/(.{4})/g, '$1 ').trim()],
    [words.period, `${day(statement.from)} – ${day(statement.to)}`],
  ]
  for (const [label, value] of facts) {
    write(label, MARGIN, 9.5, regular, SOFT)
    write(value, MARGIN + 74, 9.5, bold)
    y -= 16
  }

  y -= 12
  const totals: Array<[string, bigint]> = [
    [words.opening, statement.openingCents],
    [words.in, statement.inCents],
    [words.out, statement.outCents],
    [words.closing, statement.closingCents],
  ]
  const column = (RIGHT - MARGIN) / totals.length
  for (const [index, [label, cents]] of totals.entries()) {
    write(label, MARGIN + column * index, 8.5, regular, SOFT)
    y -= 15
    write(money(cents), MARGIN + column * index, 11, bold)
    y += 15
  }
  y -= 46
  tableHead()

  for (const line of statement.lines) {
    if (y < 72) {
      startPage()
      tableHead()
    }
    write(day(line.bookedAt), MARGIN)
    write(fit(translateServerText(line.transfer.title, lang), regular, 9.5, 232), MARGIN + 74)
    writeRight(money(line.amountCents), RIGHT - 96, 9.5, bold)
    writeRight(money(line.balanceAfterCents), RIGHT)
    y -= 11
    write(line.transfer.reference, MARGIN + 74, 7.5, regular, SOFT)
    y -= ROW - 11 - 10
    rule()
    y -= 14
  }

  if (!statement.lines.length) write(words.none, MARGIN, 9.5, regular, SOFT)
  if (statement.truncated) write(words.truncated, MARGIN, 9.5, regular, SOFT)

  const pages = file.getPages()
  for (const [index, item] of pages.entries()) {
    page = item
    y = 32
    writeRight(`${words.page} ${index + 1} ${words.of} ${pages.length}`, RIGHT, 8, regular, SOFT)
  }

  return file.save()
}

function printable(text: string, font: PDFFont): string {
  const known = new Set(font.getCharacterSet())

  return [...text].map((char) => (known.has(char.codePointAt(0)!) ? char : '?')).join('')
}

function fit(text: string, font: PDFFont, size: number, width: number): string {
  if (font.widthOfTextAtSize(printable(text, font), size) <= width) return text
  let short = text
  while (short.length > 1 && font.widthOfTextAtSize(printable(`${short}...`, font), size) > width) short = short.slice(0, -1)

  return `${short.trimEnd()}...`
}
