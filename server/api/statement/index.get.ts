/* The statement shown on the screen. */
import { requireUser } from '../../utils/auth'
import { withDomainErrors } from '../../utils/http'
import { serializeBigInt } from '../../utils/serialize'
import { parseOrThrow, statementQuerySchema } from '../../utils/validation'
import { readStatement } from '../../services/statement'

export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  const query = parseOrThrow(statementQuerySchema, getQuery(event))

  return serializeBigInt(await withDomainErrors(() => readStatement(user, query)))
})
