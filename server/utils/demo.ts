/* Limits of the shared demo accounts: anybody may enter them, so they must not show or change what belongs to
   others.
   isReadOnly: The public administrator may look around the bank, never change it.
   refuseReadOnlyWrite: Runs before every API handler, so an endpoint added later is covered without anyone
   remembering it. Signing in and out stays possible.
   refuseShared: A shared account has no owner who could decide about its password or its other visitors.
   visiblePeople: People an administrator may see: the public one only meets the seeded people.
   visibleTransfers: Transfers an administrator may see: for the public one, every side must be a seeded
   person or the bank itself. */
import { createError, type H3Event } from 'h3'
import type { Prisma } from '@prisma/client'
import { requireRole, type SessionUser } from './auth'

type Viewer = Pick<SessionUser, 'role' | 'demo'>

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])

function refuse(message: string) {
  return createError({ statusCode: 403, statusMessage: message, data: { errors: { form: message } } })
}

export const isReadOnly = (user: Viewer) => user.demo && user.role === 'ADMIN'

export function refuseReadOnlyWrite(event: H3Event, user: Viewer | null): void {
  if (!user || !isReadOnly(user) || SAFE_METHODS.has(event.method) || event.path.startsWith('/api/auth/')) return

  throw refuse('The demo administrator can look, not change')
}

export function requireAdminWriter(event: H3Event): SessionUser {
  const admin = requireRole(event, 'ADMIN')
  if (isReadOnly(admin)) throw refuse('The demo administrator can look, not change')

  return admin
}

export function refuseShared(user: Viewer): void {
  if (user.demo) throw refuse('This demo account is shared, so this cannot be changed here')
}

export const visiblePeople = (admin: Viewer): Prisma.UserWhereInput => (admin.demo ? { demo: true } : {})

export function visibleTransfers(admin: Viewer): Prisma.TransferWhereInput {
  if (!admin.demo) return {}
  const seeded: Prisma.AccountWhereInput = { OR: [{ system: true }, { user: { demo: true } }] }

  return {
    AND: [
      { OR: [{ sourceAccountId: null }, { sourceAccount: seeded }] },
      { OR: [{ destinationAccountId: null }, { destinationAccount: seeded }] },
    ],
  }
}
