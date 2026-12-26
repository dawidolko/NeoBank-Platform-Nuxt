/* Ask for money, or split a bill. */
import { requireUser } from '../../utils/auth'
import { prisma } from '../../utils/prisma'
import { enforceRateLimit } from '../../utils/rateLimit'
import { parseOrThrow, paymentRequestSchema } from '../../utils/validation'
import { parseMoney, withDomainErrors } from '../../utils/http'
import { serializeBigInt } from '../../utils/serialize'
import { createRequests } from '../../services/paymentRequests'

export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  enforceRateLimit(event, { key: 'request', limit: 10, windowMs: 60_000, identifier: user.id })

  const input = parseOrThrow(paymentRequestSchema, await readBody(event))
  const account = await prisma.account.findFirst({
    where: { id: input.accountId, userId: user.id },
    select: { currency: true },
  })

  if (!account) throw createError({ statusCode: 404, statusMessage: 'Account not found' })

  const result = await withDomainErrors(() =>
    createRequests(user, { ...input, amountCents: parseMoney(input.amount, account.currency) }),
  )

  setResponseStatus(event, 201)

  return serializeBigInt(result)
})
