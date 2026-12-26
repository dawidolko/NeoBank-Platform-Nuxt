/* Add or change an automatic rule of a goal. */
import { requireUser } from '../../utils/auth'
import { parseOrThrow, requireUuidParam, ruleSchema } from '../../utils/validation'
import { withDomainErrors } from '../../utils/http'
import { serializeBigInt } from '../../utils/serialize'
import { setRule } from '../../services/goals'

export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  const id = requireUuidParam(getRouterParam(event, 'id'), 'Goal')
  const input = parseOrThrow(ruleSchema, await readBody(event))

  const rule = await withDomainErrors(() =>
    setRule(user.id, id, {
      kind: input.kind,
      sourceAccountId: input.sourceAccountId,
      roundToCents: input.kind === 'ROUND_UP' ? BigInt(input.roundTo) * 100n : undefined,
      percent: input.kind === 'DEPOSIT_SHARE' ? input.percent : undefined,
    }),
  )

  return serializeBigInt({ rule })
})
