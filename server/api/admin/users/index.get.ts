/* Paged user list for administrators. */
import type { Prisma } from '@prisma/client'
import { paginate } from '../../../utils/pagination'
import { prisma } from '../../../utils/prisma'
import { requireRole } from '../../../utils/auth'
import { visiblePeople } from '../../../utils/demo'
import { adminUserQuerySchema, parseOrThrow } from '../../../utils/validation'
import { serializeBigInt } from '../../../utils/serialize'
import { TREASURY_EMAIL } from '../../../services/transfers'

export default defineEventHandler(async (event) => {
  const admin = requireRole(event, 'ADMIN')

  const { page, perPage, search } = parseOrThrow(adminUserQuerySchema, getQuery(event))

  const where: Prisma.UserWhereInput = {
    ...visiblePeople(admin),
    email: { not: TREASURY_EMAIL },
    ...(search
      ? {
          OR: [
            { email: { contains: search, mode: 'insensitive' } },
            { firstName: { contains: search, mode: 'insensitive' } },
            { lastName: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {}),
  }

  const total = await prisma.user.count({ where })
  const pagination = paginate(total, page, perPage)

  const users = await prisma.user.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: pagination.skip,
      take: pagination.perPage,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        status: true,
        createdAt: true,
        accounts: { select: { id: true, balanceCents: true, currency: true } },
      },
    })

  return serializeBigInt({
    users,
    pagination: {
      page: pagination.page,
      perPage: pagination.perPage,
      total: pagination.total,
      pages: pagination.pages,
    },
  })
})
