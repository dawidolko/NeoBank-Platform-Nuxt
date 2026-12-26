/* Create or change a category budget. */
import { requireUser } from '../../utils/auth'
import { budgetSchema, parseOrThrow } from '../../utils/validation'
import { parseMoney } from '../../utils/http'
import { serializeBigInt } from '../../utils/serialize'
import { setBudget } from '../../services/budgets'

export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  const input = parseOrThrow(budgetSchema, await readBody(event))
  const budget = await setBudget(user.id, {
    category: input.category,
    currency: input.currency,
    limitCents: parseMoney(input.limit, input.currency, 'limit'),
  })

  return serializeBigInt({ budget })
})
