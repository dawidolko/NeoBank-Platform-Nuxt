// Transaction history: one filter for the screen and the CSV file, and changing a category by hand.
// The search matches what the list shows: titles, references, shops, other customers by name, own accounts by name
// and an exact amount such as 229,88. The bank's own treasury stays out, because the list never names it.
import type { Category, Prisma } from '@prisma/client'
import type { z } from 'zod'
import { dayRange } from '../utils/bankDay'
import { prisma } from '../utils/prisma'
import type { historyFilterSchema } from '../utils/validation'
import { recordAudit } from './audit'
import { TransferError } from './transfers'

export function amountInCents(text: string): bigint | null {
  const match = text.replace(/\s/g, '').replace(',', '.').match(/^[-+\u2212]?(\d{1,12})(?:\.(\d{1,2}))?$/)

  return match ? BigInt(match[1]!) * 100n + BigInt((match[2] ?? '').padEnd(2, '0')) : null
}

/** Entries of the caller's own accounts that match the filters. */
export async function historyWhere(
  userId: string,
  filter: z.infer<typeof historyFilterSchema>,
): Promise<Prisma.EntryWhereInput> {
  const owned = await prisma.account.findMany({ where: { userId }, select: { id: true } })
  const ids = owned.map((account) => account.id)
  const searches = [filter.search, filter.searchAlt].filter((text): text is string => Boolean(text))
  const contains = (text: string) => ({ contains: text, mode: 'insensitive' as const })
  const named = (text: string): Prisma.AccountWhereInput => ({
    system: false,
    OR: [
      { userId, name: contains(text) },
      { userId: { not: userId }, AND: text.trim().split(/\s+/).map((word) => ({ user: { OR: [{ firstName: contains(word) }, { lastName: contains(word) }] } })) },
    ],
  })
  const amount = searches.map(amountInCents).find((cents) => cents !== null)

  return {
    // Narrow to one account only when the caller actually owns it.
    accountId: { in: filter.accountId && ids.includes(filter.accountId) ? [filter.accountId] : ids },
    ...(filter.direction ? { direction: filter.direction === 'IN' ? 'CREDIT' : 'DEBIT' } : {}),
    ...(filter.from || filter.to ? { bookedAt: dayRange(filter.from, filter.to) } : {}),
    ...(searches.length
      ? {
          OR: [
            ...searches.flatMap((text) => [
              { transfer: { title: contains(text) } },
              { transfer: { reference: contains(text) } },
              { transfer: { externalName: contains(text) } },
              { transfer: { sourceAccount: named(text) } },
              { transfer: { destinationAccount: named(text) } },
            ]),
            ...(amount ? [{ amountCents: { in: [amount, -amount] } }] : []),
          ],
        }
      : {}),
    transfer: {
      ...(filter.type ? { type: filter.type } : {}),
      ...(filter.status ? { status: filter.status } : {}),
      ...(filter.category ? { category: filter.category } : {}),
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
