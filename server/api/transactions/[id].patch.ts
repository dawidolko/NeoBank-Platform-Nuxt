/* Moves a payment to another category. */
import { requireUser } from '../../utils/auth'
import { categoryChangeSchema, parseOrThrow, requireUuidParam } from '../../utils/validation'
import { withDomainErrors } from '../../utils/http'
import { changeCategory } from '../../services/history'

export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  const id = requireUuidParam(getRouterParam(event, 'id'), 'Transaction')
  const { category } = parseOrThrow(categoryChangeSchema, await readBody(event))

  await withDomainErrors(() => changeCategory(user.id, id, category))

  return { category }
})
