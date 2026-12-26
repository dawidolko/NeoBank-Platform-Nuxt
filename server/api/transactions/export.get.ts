/* CSV export of the filtered history.
   csvCell: RFC 4180 quoting, plus neutralisation of spreadsheet formula injection. A transfer titled
   `=HYPERLINK(...)` is user-controlled text; Excel and Sheets execute a leading =, +, - or @ as a formula on
   open, so it is prefixed with a tab that the spreadsheet strips but the parser keeps as data. Our own plain
   numbers are left alone, or every debit would arrive as text.
   counterpartyOf: Same resolution order the UI uses, so the export matches the screen.
   BOM keeps Excel from mangling non-ASCII names. */
import { prisma } from '../../utils/prisma'
import { requireUser } from '../../utils/auth'
import { enforceRateLimit } from '../../utils/rateLimit'
import { historyFilterSchema, parseOrThrow } from '../../utils/validation'
import { centsToDecimalString, type CurrencyCode } from '../../utils/money'
import { PARTY } from '../../utils/party'
import { historyWhere } from '../../services/history'

const MAX_ROWS = 10_000

function csvCell(value: string | number | null | undefined): string {
  let text = String(value ?? '')

  if (/^[=+\-@\t\r]/.test(text) && !/^-\d+\.\d{2}$/.test(text)) text = `\t${text}`

  return /[",\n\r\t]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export default defineEventHandler(async (event) => {
  const user = requireUser(event)

  enforceRateLimit(event, { key: 'export', limit: 5, windowMs: 60000, identifier: user.id })
  const where = await historyWhere(user.id, parseOrThrow(historyFilterSchema, getQuery(event)))

  const entries = await prisma.entry.findMany({
    where,
    orderBy: { bookedAt: 'desc' },
    take: MAX_ROWS,
    include: {
      account: { select: { name: true, iban: true, currency: true } },
      transfer: {
        select: {
          reference: true,
          title: true,
          type: true,
          category: true,
          status: true,
          externalName: true,
          externalIban: true,
          sourceAccount: PARTY,
          destinationAccount: PARTY,
        },
      },
    },
  })

  const header = [
    'Date',
    'Reference',
    'Description',
    'Counterparty',
    'Account',
    'IBAN',
    'Type',
    'Category',
    'Status',
    'Direction',
    'Amount',
    'Currency',
    'Balance after',
  ]

  function counterpartyOf(entry: (typeof entries)[number]): string {
    const { transfer } = entry

    if (transfer.externalName) return transfer.externalName === 'Card payment' ? transfer.title : transfer.externalName

    const other =
      entry.direction === 'CREDIT' ? transfer.sourceAccount : transfer.destinationAccount

    if (other?.user) return `${other.user.firstName} ${other.user.lastName}`
    if (transfer.type === 'DEPOSIT') return 'Incoming payment'
    if (transfer.type === 'WITHDRAWAL') return 'Cash withdrawal'

    return 'External account'
  }

  const rows = entries.map((entry) =>
    [
      entry.bookedAt.toISOString(),
      entry.transfer.reference,
      entry.transfer.title,
      counterpartyOf(entry),
      entry.account.name,
      entry.account.iban,
      entry.transfer.type,
      entry.transfer.category,
      entry.transfer.status,
      entry.direction,
      centsToDecimalString(entry.amountCents, entry.account.currency as CurrencyCode),
      entry.account.currency,
      centsToDecimalString(entry.balanceAfterCents, entry.account.currency as CurrencyCode),
    ]
      .map(csvCell)
      .join(','),
  )

  const filename = `neobank-statement-${new Date().toISOString().slice(0, 10)}.csv`

  setResponseHeaders(event, {
    'content-type': 'text/csv; charset=utf-8',
    'content-disposition': `attachment; filename="${filename}"`,
    'cache-control': 'no-store',
  })

  const BOM = '\uFEFF'

  return `${BOM}${[header.join(','), ...rows].join('\r\n')}`
})
