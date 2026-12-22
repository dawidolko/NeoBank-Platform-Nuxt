// One account's entries for a period, for the print-ready statement.
import { requireUser } from '../utils/auth'
import { prisma } from '../utils/prisma'
import { parseOrThrow, statementQuerySchema } from '../utils/validation'
import { serializeBigInt } from '../utils/serialize'

const MAX_LINES = 500

export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  const query = parseOrThrow(statementQuerySchema, getQuery(event))
  const account = await prisma.account.findFirst({
    where: { id: query.accountId, userId: user.id },
    select: { id: true, name: true, iban: true, currency: true },
  })

  if (!account) throw createError({ statusCode: 404, statusMessage: 'Account not found' })

  const to = query.to ? new Date(`${query.to}T23:59:59.999Z`) : new Date()
  const from = query.from ? new Date(`${query.from}T00:00:00.000Z`) : new Date(to.getTime() - 30 * 86_400_000)

  const [before, entries] = await Promise.all([
    prisma.entry.aggregate({ where: { accountId: account.id, bookedAt: { lt: from } }, _sum: { amountCents: true } }),
    prisma.entry.findMany({
      where: { accountId: account.id, bookedAt: { gte: from, lte: to } },
      orderBy: [{ bookedAt: 'asc' }, { id: 'asc' }],
      take: MAX_LINES + 1,
      include: { transfer: { select: { title: true, reference: true } } },
    }),
  ])

  const openingCents = before._sum.amountCents ?? 0n
  const lines = entries.slice(0, MAX_LINES)

  return serializeBigInt({
    account,
    holder: `${user.firstName} ${user.lastName}`,
    from,
    to,
    openingCents,
    closingCents: lines.reduce((sum, entry) => sum + entry.amountCents, openingCents),
    truncated: entries.length > MAX_LINES,
    lines,
  })
})
