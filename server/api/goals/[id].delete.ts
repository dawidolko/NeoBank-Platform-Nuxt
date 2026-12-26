/* Remove a goal; its savings account stays. */
import { requireUser } from '../../utils/auth'
import { requireUuidParam } from '../../utils/validation'
import { withDomainErrors } from '../../utils/http'
import { deleteGoal } from '../../services/goals'

export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  const id = requireUuidParam(getRouterParam(event, 'id'), 'Goal')

  await withDomainErrors(() => deleteGoal(user.id, id))

  return { ok: true }
})
