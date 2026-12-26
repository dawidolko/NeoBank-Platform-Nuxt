/* The statement as a PDF file in the language of the page. */
import { requireUser } from '../../utils/auth'
import { withDomainErrors } from '../../utils/http'
import { enforceRateLimit } from '../../utils/rateLimit'
import { parseOrThrow, statementPdfSchema } from '../../utils/validation'
import { readStatement } from '../../services/statement'
import { drawStatement } from '../../services/statementPdf'

export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  enforceRateLimit(event, { key: 'export', limit: 5, windowMs: 60_000, identifier: user.id })

  const { lang, ...period } = parseOrThrow(statementPdfSchema, getQuery(event))
  const statement = await withDomainErrors(() => readStatement(user, period))
  const font = async (name: string) =>
    new Uint8Array((await useStorage('assets:server').getItemRaw(`fonts:${name}.ttf`)) as Uint8Array)
  const file = await drawStatement(statement, lang, { regular: await font('statement-regular'), bold: await font('statement-bold') })

  setResponseHeaders(event, {
    'content-type': 'application/pdf',
    'content-disposition': `attachment; filename="neobank-${period.from}-${period.to}.pdf"`,
    'cache-control': 'no-store',
  })

  return Buffer.from(file)
})
