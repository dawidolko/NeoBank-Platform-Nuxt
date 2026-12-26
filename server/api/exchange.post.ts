/* Exchange between the caller's own accounts. */
import { requireUser } from '../utils/auth'
import { prisma } from '../utils/prisma'
import { enforceRateLimit } from '../utils/rateLimit'
import { exchangeSchema, parseOrThrow } from '../utils/validation'
import { parseMoney, withDomainErrors } from '../utils/http'
import { serializeBigInt } from '../utils/serialize'
import { executeExchange } from '../services/transfers'

export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  enforceRateLimit(event, { key: 'exchange', limit: 20, windowMs: 60_000, identifier: user.id })

  const input = parseOrThrow(exchangeSchema, await readBody(event))
  const account = await prisma.account.findFirst({
    where: { id: input.fromAccountId, userId: user.id },
    select: { currency: true },
  })

  if (!account) throw createError({ statusCode: 404, statusMessage: 'Account not found' })

  const result = await withDomainErrors(() =>
    executeExchange({
      userId: user.id,
      fromAccountId: input.fromAccountId,
      toAccountId: input.toAccountId,
      amountCents: parseMoney(input.amount, account.currency),
    }),
  )

  setResponseStatus(event, 201)

  return serializeBigInt({ transferId: result.transfers[0]!.id, convertedCents: result.convertedCents })
})
