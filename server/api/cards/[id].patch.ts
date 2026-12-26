/* Freeze, limit or cancel a card. */
import { requireUser } from '../../utils/auth'
import { cardControlsSchema, parseOrThrow, requireUuidParam } from '../../utils/validation'
import { parseMoney, withDomainErrors } from '../../utils/http'
import { serializeBigInt } from '../../utils/serialize'
import { updateCard } from '../../services/cards'

export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  const id = requireUuidParam(getRouterParam(event, 'id'), 'Card')
  const input = parseOrThrow(cardControlsSchema, await readBody(event))
  const limit = (value: string | null | undefined, field: string) =>
    value === undefined ? undefined : value === null ? null : parseMoney(value, 'PLN', field)

  const card = await withDomainErrors(() =>
    updateCard(user.id, id, {
      frozen: input.frozen,
      onlinePayments: input.onlinePayments,
      perPaymentLimitCents: limit(input.perPaymentLimit, 'perPaymentLimit'),
      dailyLimitCents: limit(input.dailyLimit, 'dailyLimit'),
      design: input.design,
      cancel: input.cancel,
    }),
  )

  return serializeBigInt({ card })
})
