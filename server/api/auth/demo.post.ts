/* Enters a shared demo account by its role, so no password has to be sent to the browser.
   user: Only accounts marked as shared can be entered this way; the first one seeded is the main character. */
import { z } from 'zod'
import { prisma } from '../../utils/prisma'
import { createSession } from '../../utils/auth'
import { enforceRateLimit } from '../../utils/rateLimit'
import { parseOrThrow } from '../../utils/validation'
import { recordAuditSafe } from '../../services/audit'

const schema = z.object({ role: z.enum(['CUSTOMER', 'ADMIN']) })

export default defineEventHandler(async (event) => {
  enforceRateLimit(event, { key: 'demo-login', limit: 20, windowMs: 60_000 })
  const { role } = parseOrThrow(schema, await readBody(event))

  const user = await prisma.user.findFirst({
    where: { demo: true, role, status: 'ACTIVE' },
    orderBy: { createdAt: 'asc' },
    select: { id: true, email: true, firstName: true, lastName: true, role: true, demo: true },
  })

  if (!user) throw createError({ statusCode: 404, statusMessage: 'The demo is not available right now' })

  await createSession(event, user.id)
  recordAuditSafe({ userId: user.id, action: 'auth.login', entityType: 'User', entityId: user.id, ipAddress: getRequestIP(event, { xForwardedFor: true }) })

  return { user }
})
