/* Switch an automatic rule off. */
import { requireUser } from '../../../utils/auth'
import { requireUuidParam } from '../../../utils/validation'
import { withDomainErrors } from '../../../utils/http'
import { deleteRule } from '../../../services/goals'

export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  const id = requireUuidParam(getRouterParam(event, 'id'), 'Rule')

  await withDomainErrors(() => deleteRule(user.id, id))

  return { ok: true }
})
