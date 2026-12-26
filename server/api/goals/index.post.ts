/* Open a savings goal. */
import { requireUser } from '../../utils/auth'
import { enforceRateLimit } from '../../utils/rateLimit'
import { goalSchema, parseOrThrow } from '../../utils/validation'
import { parseMoney, withDomainErrors } from '../../utils/http'
import { serializeBigInt } from '../../utils/serialize'
import { createGoal } from '../../services/goals'

export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  enforceRateLimit(event, { key: 'goal', limit: 10, windowMs: 60_000, identifier: user.id })

  const input = parseOrThrow(goalSchema, await readBody(event))
  const goal = await withDomainErrors(() =>
    createGoal(user.id, {
      name: input.name,
      currency: input.currency,
      targetCents: parseMoney(input.target, input.currency, 'target'),
    }),
  )

  setResponseStatus(event, 201)

  return serializeBigInt({ goal })
})
