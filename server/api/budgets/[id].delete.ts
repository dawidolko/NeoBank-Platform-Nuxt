/* Remove a budget. */
import { requireUser } from '../../utils/auth'
import { requireUuidParam } from '../../utils/validation'
import { withDomainErrors } from '../../utils/http'
import { deleteBudget } from '../../services/budgets'

export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  const id = requireUuidParam(getRouterParam(event, 'id'), 'Budget')

  await withDomainErrors(() => deleteBudget(user.id, id))

  return { ok: true }
})
