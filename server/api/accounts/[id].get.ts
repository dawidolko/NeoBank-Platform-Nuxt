/* One account with its cards and recent entries.
   account: Scoped by userId — an id belonging to someone else reads as 404, not 403. */
import { prisma } from '../../utils/prisma'
import { requireUser } from '../../utils/auth'
import { requireUuidParam } from '../../utils/validation'
import { PARTY, showParties } from '../../utils/party'
import { serializeBigInt } from '../../utils/serialize'

export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  const id = requireUuidParam(getRouterParam(event, 'id'), 'Account')

  const account = await prisma.account.findFirst({
    where: { id, userId: user.id },
    include: {
      cards: true,
      entries: {
        orderBy: [{ bookedAt: 'desc' }, { id: 'desc' }],
        take: 10,
        include: {
          transfer: {
            include: {
              sourceAccount: PARTY,
              destinationAccount: PARTY,
            },
          },
        },
      },
    },
  })

  if (!account) {
    throw createError({ statusCode: 404, statusMessage: 'Account not found' })
  }

  return serializeBigInt({ account: { ...account, entries: account.entries.map((entry) => showParties(user.id, entry)) } })
})
