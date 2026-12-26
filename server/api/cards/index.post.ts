/* Issue a virtual card. */
import { requireUser } from '../../utils/auth'
import { enforceRateLimit } from '../../utils/rateLimit'
import { parseOrThrow, virtualCardSchema } from '../../utils/validation'
import { withDomainErrors } from '../../utils/http'
import { serializeBigInt } from '../../utils/serialize'
import { createVirtualCard } from '../../services/cards'

export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  enforceRateLimit(event, { key: 'card', limit: 10, windowMs: 60_000, identifier: user.id })

  const input = parseOrThrow(virtualCardSchema, await readBody(event))
  const card = await withDomainErrors(() => createVirtualCard(user.id, input.accountId, input.design))

  setResponseStatus(event, 201)

  return serializeBigInt({ card })
})
