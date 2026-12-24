// Paged, filtered transaction history.
import { paginate } from '../../utils/pagination'
import { prisma } from '../../utils/prisma'
import { requireUser } from '../../utils/auth'
import { parseOrThrow, transactionQuerySchema } from '../../utils/validation'
import { serializeBigInt } from '../../utils/serialize'
import { PARTY, showParties } from '../../utils/party'
import { historyWhere } from '../../services/history'

/**
 * Statement view: every ledger entry touching one of the caller's accounts,
 * newest first. Reading entries (not transfers) means an internal transfer
 * between two own accounts correctly appears twice, once per leg.
 */
export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  const query = parseOrThrow(transactionQuerySchema, getQuery(event))
  const where = await historyWhere(user.id, query)
  const { page, perPage, pages, total, skip } = paginate(await prisma.entry.count({ where }), query.page, query.perPage)

  const transactions = await prisma.entry.findMany({
    where,
    orderBy: [{ bookedAt: 'desc' }, { id: 'desc' }],
    skip,
    take: perPage,
    include: {
      account: { select: { id: true, name: true, iban: true, currency: true } },
      transfer: { include: { sourceAccount: PARTY, destinationAccount: PARTY } },
    },
  })

  return serializeBigInt({ transactions: transactions.map((entry) => showParties(user.id, entry)), pagination: { page, perPage, total, pages } })
})
