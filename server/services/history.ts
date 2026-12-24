// Transaction history: one filter for the screen and the CSV file, and changing a category by hand.
import type { Category, Prisma } from '@prisma/client'
import type { z } from 'zod'
import { dayRange } from '../utils/bankDay'
import { prisma } from '../utils/prisma'
import type { historyFilterSchema } from '../utils/validation'
import { recordAudit } from './audit'
import { TransferError } from './transfers'

/** Entries of the caller's own accounts that match the filters. */
export async function historyWhere(
  userId: string,
  filter: z.infer<typeof historyFilterSchema>,
): Promise<Prisma.EntryWhereInput> {
  const owned = await prisma.account.findMany({ where: { userId }, select: { id: true } })
  const ids = owned.map((account) => account.id)
  const searches = [filter.search, filter.searchAlt].filter((text): text is string => Boolean(text))
  const contains = (text: string) => ({ contains: text, mode: 'insensitive' as const })

  return {
    // Narrow to one account only when the caller actually owns it.
    accountId: { in: filter.accountId && ids.includes(filter.accountId) ? [filter.accountId] : ids },
    ...(filter.direction ? { direction: filter.direction === 'IN' ? 'CREDIT' : 'DEBIT' } : {}),
    ...(filter.from || filter.to ? { bookedAt: dayRange(filter.from, filter.to) } : {}),
    transfer: {
      ...(filter.type ? { type: filter.type } : {}),
      ...(filter.status ? { status: filter.status } : {}),
      ...(filter.category ? { category: filter.category } : {}),
      ...(searches.length
        ? {
            OR: searches.flatMap((text) => [
              { title: contains(text) },
              { reference: contains(text) },
              { externalName: contains(text) },
            ]),
          }
        : {}),
    },
  }
}

/**
 * Move a payment to another category. Budgets and insights read the category
 * from the transfer, so both follow at once. An internal transfer has two
 * customers or two own accounts behind it and always stays a transfer.
 */
export async function changeCategory(userId: string, entryId: string, category: Category) {
  await prisma.$transaction(async (tx) => {
    const entry = await tx.entry.findFirst({
      where: { id: entryId, account: { userId } },
      select: { transfer: { select: { id: true, type: true, category: true } } },
    })

    if (!entry) throw new TransferError('Transaction not found', 404)
    if (entry.transfer.type === 'INTERNAL') {
      throw new TransferError('This transaction cannot be moved to another category')
    }

    await tx.transfer.update({ where: { id: entry.transfer.id }, data: { category } })
    await recordAudit(tx, {
      userId,
      action: 'transfer.category_changed',
      entityType: 'Transfer',
      entityId: entry.transfer.id,
      metadata: { from: entry.transfer.category, to: category },
    })
  })
}
