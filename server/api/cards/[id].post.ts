/* A simulated card payment at a demo shop. */
import { requireUser } from '../../utils/auth'
import { enforceRateLimit } from '../../utils/rateLimit'
import { cardPaymentSchema, parseOrThrow, requireUuidParam } from '../../utils/validation'
import { parseMoney, withDomainErrors } from '../../utils/http'
import { serializeBigInt } from '../../utils/serialize'
import { payWithCard } from '../../services/cards'

export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  enforceRateLimit(event, { key: 'card-payment', limit: 30, windowMs: 60_000, identifier: user.id })

  const id = requireUuidParam(getRouterParam(event, 'id'), 'Card')
  const input = parseOrThrow(cardPaymentSchema, await readBody(event))
  const transfer = await withDomainErrors(() =>
    payWithCard(user.id, id, {
      merchant: input.merchant,
      online: input.online,
      amountCents: parseMoney(input.amount, 'PLN'),
    }),
  )

  setResponseStatus(event, 201)

  return serializeBigInt({ transfer })
})
