// Paged list of all transfers for administrators.
import type { Prisma } from '@prisma/client'
import { paginate } from '../../utils/pagination'
import { prisma } from '../../utils/prisma'
import { requireRole } from '../../utils/auth'
import { visibleTransfers } from '../../utils/demo'
import { adminTransferQuerySchema, parseOrThrow } from '../../utils/validation'
import { serializeBigInt } from '../../utils/serialize'

/** Bank-wide transfer ledger; the public demo administrator only sees transfers between seeded people. */
export default defineEventHandler(async (event) => {
  const admin = requireRole(event, 'ADMIN')

  const { page, perPage, search, status } = parseOrThrow(
    adminTransferQuerySchema,
    getQuery(event),
  )

  const where: Prisma.TransferWhereInput = {
    ...visibleTransfers(admin),
    ...(status ? { status } : {}),
    ...(search
      ? {
          OR: [
            { reference: { contains: search, mode: 'insensitive' } },
            { title: { contains: search, mode: 'insensitive' } },
            { externalIban: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {}),
  }

  const total = await prisma.transfer.count({ where })
  const pagination = paginate(total, page, perPage)

  const transfers = await prisma.transfer.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      skip: pagination.skip,
      take: pagination.perPage,
      include: {
        sourceAccount: {
          select: { iban: true, name: true, user: { select: { firstName: true, lastName: true, email: true } } },
        },
        destinationAccount: {
          select: { iban: true, name: true, user: { select: { firstName: true, lastName: true, email: true } } },
        },
      },
    })

  return serializeBigInt({
    transfers,
    pagination: {
      page: pagination.page,
      perPage: pagination.perPage,
      total: pagination.total,
      pages: pagination.pages,
    },
  })
})
