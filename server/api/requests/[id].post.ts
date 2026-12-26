/* Pay, decline or cancel a request. */
import { requireUser } from '../../utils/auth'
import { enforceRateLimit } from '../../utils/rateLimit'
import { parseOrThrow, requestActionSchema, requireUuidParam } from '../../utils/validation'
import { withDomainErrors } from '../../utils/http'
import { closeRequest, payRequest } from '../../services/paymentRequests'

export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  enforceRateLimit(event, { key: 'request-action', limit: 20, windowMs: 60_000, identifier: user.id })

  const id = requireUuidParam(getRouterParam(event, 'id'), 'Request')
  const { action, accountId } = parseOrThrow(requestActionSchema, await readBody(event))

  if (action !== 'pay') {
    await withDomainErrors(() => closeRequest(user, id, action))
  } else if (!accountId) {
    throw createError({ statusCode: 422, data: { errors: { accountId: 'Select an account to pay from' } } })
  } else {
    await withDomainErrors(() => payRequest(user, id, accountId))
  }

  return { ok: true }
})
