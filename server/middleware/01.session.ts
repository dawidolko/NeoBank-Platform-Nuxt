// Resolves the session cookie to a user on every API request.
import { resolveSessionUser } from '../utils/auth'
import { refuseReadOnlyWrite } from '../utils/demo'

/**
 * Populates `event.context.user` for every request so handlers can call
 * `requireUser(event)` without repeating the cookie lookup.
 */
export default defineEventHandler(async (event) => {
  if (!event.path.startsWith('/api/')) return

  const user = await resolveSessionUser(event)
  event.context.user = user
  refuseReadOnlyWrite(event, user)
})
