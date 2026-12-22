// The ledger: the only place money moves. Every balance change writes its entry here.
import { randomBytes, randomUUID } from 'node:crypto'
import { Prisma, type Currency, type Transfer, type TransferType } from '@prisma/client'
import { prisma } from '../utils/prisma'
import { centsToDecimalString, hasSufficientFunds } from '../utils/money'
import { generateIban, isValidIban, normalizeIban } from '../utils/iban'
import { convertCents } from '../utils/fx'
import { budgetState, cardDeclineReason, depositShareCents, roundUpCents } from '../utils/moneyRules'
import { categorize } from '../utils/categorize'
import { checkLowBalance, notify } from './notifications'
import { recordAudit } from './audit'

export class TransferError extends Error {
  constructor(
    message: string,
    readonly statusCode = 422,
  ) {
    super(message)
    this.name = 'TransferError'
  }
}

/** Ceiling for a single self-service deposit: 1 000 000.00 in minor units. */
export const MAX_DEPOSIT_CENTS = 100_000_000n

/** Ceiling for a single outgoing transfer: 1 000 000.00 in minor units. */
export const MAX_TRANSFER_CENTS = 100_000_000n

export interface TransferInput {
  userId: string
  sourceAccountId: string
  amountCents: bigint
  title: string
  /** Internal transfer: the destination NeoBank IBAN. */
  destinationIban: string
  /** Shown on the statement when the destination is outside NeoBank. */
  externalName?: string
  /** Present for card payments: the card's controls are enforced under the lock. */
  card?: { cardId: string; online: boolean }
  /** Runs inside the same transaction; throwing rolls the payment back. */
  afterBooking?: (tx: Prisma.TransactionClient, transfer: Transfer) => Promise<void>
}

/** Human-facing reference, e.g. 'NB-3F8A21C4'. */
function generateReference(): string {
  return `NB-${randomBytes(4).toString('hex').toUpperCase()}`
}

/**
 * Postgres serialization failure / deadlock — the transaction may be retried.
 *
 * The SQLSTATE is not always on `error.code`: Prisma surfaces a failed
 * `$queryRaw` as P2010 and keeps the real `40001` only in the message text, so
 * matching on the code alone silently disables every retry.
 */
function isRetryableConflict(error: unknown): boolean {
  const { code, message } = (error ?? {}) as { code?: string; message?: string }

  // Direct SQLSTATEs and Prisma's own transaction-conflict code.
  if (code === '40001' || code === '40P01' || code === 'P2034') return true

  // P2010 = raw query failed; the SQLSTATE is embedded in the message.
  if (code === 'P2010' && /\b40001\b|\b40P01\b/.test(message ?? '')) return true

  return /could not serialize access|deadlock detected/i.test(message ?? '')
}

/**
 * Retry a serializable transaction that lost a write conflict.
 *
 * Under SERIALIZABLE, two transfers racing on the same account can abort with
 * SQLSTATE 40001 even though neither is wrong — the correct response is to
 * replay, not to surface a database error to the customer. Business failures
 * (TransferError) are never retried.
 */
async function withSerializableRetry<T>(
  operation: () => Promise<T>,
  attempts = 8,
): Promise<T> {
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await operation()
    } catch (error) {
      if (error instanceof TransferError || !isRetryableConflict(error))
        throw error

      // Exponential backoff with full jitter. Under a burst on one account the
      // aborts arrive together, so a fixed delay just re-synchronizes the
      // replays into the same collision; spreading them out is what actually
      // drains the queue. Capped so a caller never waits unboundedly.
      if (attempt < attempts) {
        const ceiling = Math.min(15 * 2 ** (attempt - 1), 400)

        await new Promise((resolve) => setTimeout(resolve, Math.random() * ceiling))
      }
    }
  }

  throw new TransferError(
    'The account was busy processing another payment. Please try again.',
    409,
  )
}

const SERIALIZABLE = {
  isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
  timeout: 10_000,
}

/** Lock every touched row in a stable order to avoid deadlocks. */
async function lockAccounts(tx: Prisma.TransactionClient, ids: string[]) {
  const ordered = [...new Set(ids)].sort()

  await tx.$queryRaw`SELECT id FROM accounts WHERE id = ANY(${ordered}::text[]) ORDER BY id FOR UPDATE`
}

/** Move a locked account's balance and write the matching entry, never one without the other. */
async function postEntry(
  tx: Prisma.TransactionClient,
  accountId: string,
  transferId: string,
  signedCents: bigint,
  bookedAt = new Date(),
) {
  const account = await tx.account.update({
    where: { id: accountId },
    data: { balanceCents: { increment: signedCents } },
  })

  await tx.entry.create({
    data: {
      accountId,
      transferId,
      direction: signedCents < 0n ? 'DEBIT' : 'CREDIT',
      amountCents: signedCents,
      balanceAfterCents: account.balanceCents,
      bookedAt,
    },
  })

  return account
}

/** Active rules of one kind whose savings pot can receive this currency. */
function rulesFor(
  tx: Prisma.TransactionClient,
  userId: string,
  sourceAccountId: string,
  currency: Currency,
  kind: 'ROUND_UP' | 'DEPOSIT_SHARE',
) {
  return tx.automationRule.findMany({
    where: {
      userId,
      sourceAccountId,
      kind,
      goal: { account: { userId, currency, status: 'ACTIVE', id: { not: sourceAccountId } } },
    },
    include: { goal: true },
    orderBy: { createdAt: 'asc' },
  })
}

/** A rule's own transfer into a savings pot. Skipped, never overdrawn, when money is short. */
async function saveIntoPot(
  tx: Prisma.TransactionClient,
  options: { sourceId: string; potId: string; amountCents: bigint; currency: Currency; title: string; after: Date },
) {
  if (options.amountCents <= 0n) return

  const source = await tx.account.findUniqueOrThrow({ where: { id: options.sourceId } })

  if (!hasSufficientFunds(source.balanceCents, 0n, options.amountCents)) return

  const transfer = await tx.transfer.create({
    data: {
      reference: generateReference(),
      type: 'INTERNAL',
      status: 'COMPLETED',
      amountCents: options.amountCents,
      currency: options.currency,
      title: options.title,
      category: 'TRANSFER',
      sourceAccountId: options.sourceId,
      destinationAccountId: options.potId,
    },
  })
  const bookedAt = new Date(options.after.getTime() + 1)

  await postEntry(tx, options.sourceId, transfer.id, -options.amountCents, bookedAt)
  await postEntry(tx, options.potId, transfer.id, options.amountCents, bookedAt)
}

/** Warn once when a payment carries a monthly budget past 80% and past 100%. */
async function checkBudget(tx: Prisma.TransactionClient, userId: string, transfer: Transfer) {
  const budget = await tx.budget.findUnique({
    where: { userId_category_currency: { userId, category: transfer.category, currency: transfer.currency } },
  })

  if (!budget) return

  const monthStart = new Date()
  monthStart.setDate(1)
  monthStart.setHours(0, 0, 0, 0)

  const { _sum } = await tx.transfer.aggregate({
    _sum: { amountCents: true },
    where: {
      sourceAccount: { userId },
      type: { in: ['EXTERNAL', 'WITHDRAWAL'] },
      status: 'COMPLETED',
      category: transfer.category,
      currency: transfer.currency,
      createdAt: { gte: monthStart },
    },
  })
  const after = _sum.amountCents ?? 0n
  const state = budgetState(after, budget.limitCents)

  if (state === 'ok' || state === budgetState(after - transfer.amountCents, budget.limitCents)) return

  const name = transfer.category.toLowerCase()

  await notify(tx, {
    userId,
    kind: 'BUDGET',
    title: state === 'over' ? `Over your ${name} budget` : `80% of your ${name} budget used`,
    body: `${centsToDecimalString(after)} of ${centsToDecimalString(budget.limitCents)} ${transfer.currency} this month.`,
    link: '/budgets',
  })
}

/** Internals exposed for unit tests only — not part of the service API. */
export const __testing = { isRetryableConflict }

/**
 * Execute a transfer.
 *
 * Runs in a single serializable transaction: both accounts are locked in a
 * deterministic order (by id) before any balance is read, so two concurrent
 * transfers touching the same pair cannot interleave into a lost update or a
 * deadlock. The debit is re-checked against the *locked* balance, never the
 * value the caller saw.
 */
export async function executeTransfer(input: TransferInput) {
  const { userId, sourceAccountId, amountCents, title } = input

  if (amountCents <= 0n) {
    throw new TransferError('Amount must be greater than zero')
  }

  if (amountCents > MAX_TRANSFER_CENTS) {
    throw new TransferError(
      `Transfers are limited to ${centsToDecimalString(MAX_TRANSFER_CENTS)} per transaction`,
    )
  }

  const destinationIban = normalizeIban(input.destinationIban)

  if (!isValidIban(destinationIban)) {
    throw new TransferError('Recipient IBAN is not valid')
  }

  return withSerializableRetry(() =>
    prisma.$transaction(
      async (tx) => {
        const source = await tx.account.findFirst({
          where: { id: sourceAccountId, userId },
        })

        if (!source || source.system) throw new TransferError('Source account not found', 404)
        if (source.status !== 'ACTIVE') {
          throw new TransferError(
            `Source account is ${source.status.toLowerCase()}`,
          )
        }
        if (source.iban === destinationIban) {
          throw new TransferError('Cannot transfer to the same account')
        }

        const match = await tx.account.findUnique({
          where: { iban: destinationIban },
        })

        // A destination that cannot receive the money is treated as external
        // rather than rejected with a specific reason. Saying "that account is
        // frozen" or "that account is in EUR" would confirm the IBAN belongs to
        // NeoBank and disclose its state, turning transfers into an account
        // enumeration oracle. Only the owner's own accounts get a real message.
        const usable =
          match !== null && !match.system && match.status === 'ACTIVE' && match.currency === source.currency

        if (match && !usable && match.userId === userId) {
          throw new TransferError(
            match.status !== 'ACTIVE'
              ? `Your ${match.name} account is ${match.status.toLowerCase()} and cannot receive transfers`
              : `Your ${match.name} account is in ${match.currency}; a transfer does not convert currency. Use Exchange instead`,
          )
        }

        const destination = usable ? match : null
        const isInternal = destination !== null

        const roundUps = input.card
          ? await rulesFor(tx, userId, source.id, source.currency, 'ROUND_UP')
          : []

        await lockAccounts(tx, [
          source.id,
          ...(destination ? [destination.id] : []),
          ...roundUps.map((rule) => rule.goal.accountId),
        ])

        // Re-read post-lock: this is the balance the decision is actually made on.
        const lockedSource = await tx.account.findUniqueOrThrow({
          where: { id: source.id },
        })

        if (
          !hasSufficientFunds(
            lockedSource.balanceCents,
            lockedSource.overdraftCents,
            amountCents,
          )
        ) {
          throw new TransferError('Insufficient funds')
        }

        if (input.card) {
          const card = await tx.card.findFirst({
            where: { id: input.card.cardId, accountId: source.id },
          })

          if (!card) throw new TransferError('Card not found', 404)

          const now = new Date()
          const { _sum } = await tx.transfer.aggregate({
            _sum: { amountCents: true },
            where: {
              cardId: card.id,
              status: 'COMPLETED',
              createdAt: { gte: new Date(now.getFullYear(), now.getMonth(), now.getDate()) },
            },
          })
          const reason = cardDeclineReason(card, {
            amountCents,
            online: input.card.online,
            spentTodayCents: _sum.amountCents ?? 0n,
            now,
          })

          if (reason) throw new TransferError(`Payment declined: ${reason}`)
        }

        const type: TransferType = isInternal ? 'INTERNAL' : 'EXTERNAL'
        const transfer = await tx.transfer.create({
          data: {
            reference: generateReference(),
            type,
            status: 'COMPLETED',
            amountCents,
            currency: source.currency as Currency,
            title: title.trim(),
            sourceAccountId: source.id,
            destinationAccountId: destination?.id ?? null,
            externalIban: isInternal ? null : destinationIban,
            externalName: isInternal
              ? null
              : input.externalName?.trim() || 'External recipient',
            category: categorize(title, type),
            cardId: input.card?.cardId ?? null,
          },
        })

        const bookedAt = new Date()
        const { balanceCents: sourceBalanceAfter } = await postEntry(tx, source.id, transfer.id, -amountCents, bookedAt)

        // The credit leg only exists when the money stays inside NeoBank.
        if (destination) {
          await postEntry(tx, destination.id, transfer.id, amountCents, bookedAt)
        }

        for (const rule of roundUps) {
          await saveIntoPot(tx, {
            sourceId: source.id,
            potId: rule.goal.accountId,
            amountCents: roundUpCents(amountCents, rule.roundToCents ?? 0n),
            currency: source.currency,
            title: `Round-up for ${rule.goal.name}`,
            after: bookedAt,
          })
        }

        if (type === 'EXTERNAL') await checkBudget(tx, userId, transfer)

        await checkLowBalance(tx, {
          accountId: source.id,
          userId,
          accountName: source.name,
          before: lockedSource.balanceCents,
          after: sourceBalanceAfter,
        })

        // The recipient is told immediately; the sender gets a receipt.
        if (destination && destination.userId !== userId) {
          await notify(tx, {
            userId: destination.userId,
            kind: 'TRANSFER_RECEIVED',
            title: 'Money received',
            body: `${transfer.title} — ${centsToDecimalString(amountCents, source.currency as never)} ${source.currency}`,
            link: `/accounts/${destination.id}`,
          })
        }

        await recordAudit(tx, {
          userId,
          action: 'transfer.executed',
          entityType: 'Transfer',
          entityId: transfer.id,
          metadata: {
            reference: transfer.reference,
            amountCents: amountCents.toString(),
            currency: source.currency,
            type,
          },
        })

        await input.afterBooking?.(tx, transfer)

        return transfer
      },
      SERIALIZABLE,
    ),
  )
}

/**
 * Credit an account from outside the system (salary, top-up).
 * Same locking discipline as `executeTransfer`, single leg.
 */
export async function executeDeposit(params: {
  userId: string
  accountId: string
  amountCents: bigint
  title: string
}) {
  if (params.amountCents <= 0n) {
    throw new TransferError('Amount must be greater than zero')
  }

  // Deposits are self-service in this demo, so they need an explicit ceiling —
  // otherwise any customer could mint an unbounded balance.
  if (params.amountCents > MAX_DEPOSIT_CENTS) {
    throw new TransferError(
      `Deposits are limited to ${centsToDecimalString(MAX_DEPOSIT_CENTS)} per transaction`,
    )
  }

  return withSerializableRetry(() =>
    prisma.$transaction(
      async (tx) => {
        const account = await tx.account.findFirst({
          where: { id: params.accountId, userId: params.userId },
        })

        if (!account) throw new TransferError('Account not found', 404)
        if (account.status !== 'ACTIVE')
          throw new TransferError('Account is not active')

        const shares = await rulesFor(tx, params.userId, account.id, account.currency, 'DEPOSIT_SHARE')

        await lockAccounts(tx, [account.id, ...shares.map((rule) => rule.goal.accountId)])

        const transfer = await tx.transfer.create({
          data: {
            reference: generateReference(),
            type: 'DEPOSIT',
            status: 'COMPLETED',
            amountCents: params.amountCents,
            currency: account.currency,
            title: params.title.trim(),
            destinationAccountId: account.id,
          },
        })
        const bookedAt = new Date()

        await postEntry(tx, account.id, transfer.id, params.amountCents, bookedAt)

        for (const rule of shares) {
          await saveIntoPot(tx, {
            sourceId: account.id,
            potId: rule.goal.accountId,
            amountCents: depositShareCents(params.amountCents, rule.percent ?? 0),
            currency: account.currency,
            title: `${rule.percent}% of a deposit for ${rule.goal.name}`,
            after: bookedAt,
          })
        }

        await recordAudit(tx, {
          userId: params.userId,
          action: 'deposit.executed',
          entityType: 'Transfer',
          entityId: transfer.id,
          metadata: {
            reference: transfer.reference,
            amountCents: params.amountCents.toString(),
          },
        })

        return transfer
      },
      SERIALIZABLE,
    ),
  )
}

/** The bank's side of an exchange. It can never sign in and is never a payment destination. */
export const TREASURY_EMAIL = 'treasury@neobank.invalid'

async function treasuryAccount(tx: Prisma.TransactionClient, currency: Currency) {
  const treasury = await tx.user.upsert({
    where: { email: TREASURY_EMAIL },
    update: {},
    create: {
      email: TREASURY_EMAIL,
      passwordHash: '!',
      firstName: 'NeoBank',
      lastName: 'Treasury',
      status: 'SUSPENDED',
    },
  })
  // Fail closed: only the record created above may ever hold the bank's positions.
  if (treasury.passwordHash !== '!' || treasury.status !== 'SUSPENDED' || treasury.role !== 'CUSTOMER') {
    throw new TransferError('Exchange is not available right now', 503)
  }

  const existing = await tx.account.findFirst({ where: { userId: treasury.id, currency, system: true } })

  return (
    existing ??
    tx.account.create({
      data: {
        userId: treasury.id,
        iban: generateIban(),
        name: `${currency} exchange position`,
        currency,
        system: true,
        // A position account is short whichever currency customers are buying.
        overdraftCents: 1_000_000_000_000_000n,
      },
    })
  )
}

/**
 * Exchange between two of the caller's own accounts.
 *
 * Money never changes currency on a ledger line: the customer pays the bank's
 * position in one currency and is paid from its position in the other, so each
 * currency sums to zero on its own.
 */
export async function executeExchange(params: {
  userId: string
  fromAccountId: string
  toAccountId: string
  amountCents: bigint
}) {
  const { userId, amountCents } = params

  if (amountCents <= 0n) throw new TransferError('Amount must be greater than zero')
  if (amountCents > MAX_TRANSFER_CENTS) {
    throw new TransferError(`Exchanges are limited to ${centsToDecimalString(MAX_TRANSFER_CENTS)} per transaction`)
  }

  return withSerializableRetry(() =>
    prisma.$transaction(async (tx) => {
      const from = await tx.account.findFirst({ where: { id: params.fromAccountId, userId } })
      const to = await tx.account.findFirst({ where: { id: params.toAccountId, userId } })

      if (!from || !to || from.system || to.system) throw new TransferError('Account not found', 404)
      if (from.status !== 'ACTIVE' || to.status !== 'ACTIVE') throw new TransferError('Both accounts must be active')
      if (from.currency === to.currency) throw new TransferError('Choose accounts in two different currencies')

      const converted = convertCents(amountCents, from.currency, to.currency)

      if (converted <= 0n) throw new TransferError('That amount is too small to exchange')

      const sold = await treasuryAccount(tx, from.currency)
      const bought = await treasuryAccount(tx, to.currency)

      await lockAccounts(tx, [from.id, to.id, sold.id, bought.id])

      const locked = await tx.account.findUniqueOrThrow({ where: { id: from.id } })

      // Borrowed money is never exchanged, so the overdraft does not count.
      if (!hasSufficientFunds(locked.balanceCents, 0n, amountCents)) throw new TransferError('Insufficient funds')

      const groupId = randomUUID()
      const bookedAt = new Date()
      const legs = [
        { source: from.id, destination: sold.id, cents: amountCents, currency: from.currency },
        { source: bought.id, destination: to.id, cents: converted, currency: to.currency },
      ]
      const transfers: Transfer[] = []

      for (const leg of legs) {
        const transfer = await tx.transfer.create({
          data: {
            reference: generateReference(),
            type: 'INTERNAL',
            status: 'COMPLETED',
            amountCents: leg.cents,
            currency: leg.currency,
            title: `Exchange ${from.currency} to ${to.currency} at demo rate`,
            category: 'TRANSFER',
            sourceAccountId: leg.source,
            destinationAccountId: leg.destination,
            groupId,
          },
        })

        await postEntry(tx, leg.source, transfer.id, -leg.cents, bookedAt)
        await postEntry(tx, leg.destination, transfer.id, leg.cents, bookedAt)
        transfers.push(transfer)
      }

      await recordAudit(tx, {
        userId,
        action: 'exchange.executed',
        entityType: 'Transfer',
        entityId: transfers[0]!.id,
        metadata: {
          from: `${amountCents} ${from.currency}`,
          to: `${converted} ${to.currency}`,
        },
      })

      return { transfers, convertedCents: converted }
    }, SERIALIZABLE),
  )
}
