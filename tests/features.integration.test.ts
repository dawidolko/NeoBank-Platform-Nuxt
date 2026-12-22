/**
 * Money rules of the newer features against real PostgreSQL: card controls,
 * round-ups, deposit shares, exchange, payment requests and budget warnings.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { PrismaClient } from '@prisma/client'
import { executeDeposit, executeExchange, TransferError } from '../server/services/transfers'
import { createGoal, setRule } from '../server/services/goals'
import { createVirtualCard, payWithCard, updateCard } from '../server/services/cards'
import { createRequests, listRequests, payRequest } from '../server/services/paymentRequests'
import { setBudget } from '../server/services/budgets'
import { viewTransfer } from '../server/services/ledgerView'
import { generateIban } from '../server/utils/iban'

const suite = process.env.DATABASE_URL ? describe : describe.skip
const prisma = new PrismaClient()

suite('money features', () => {
  const stamp = `features-${Date.now()}`
  let user: { id: string; email: string; firstName: string }
  let friend: { id: string; email: string; firstName: string }
  let pln: string
  let eur: string
  let friendPln: string
  let pot: string

  const balance = async (id: string) =>
    (await prisma.account.findUniqueOrThrow({ where: { id } })).balanceCents

  async function open(name: string) {
    const created = await prisma.user.create({
      data: {
        email: `${stamp}-${name}@test.local`,
        passwordHash: 'x',
        firstName: name,
        lastName: 'Test',
        accounts: {
          create: [
            { iban: generateIban(), name: 'A', currency: 'PLN' },
            { iban: generateIban(), name: 'E', currency: 'EUR' },
          ],
        },
      },
      include: { accounts: { orderBy: { name: 'asc' } } },
    })

    return created
  }

  beforeAll(async () => {
    const a = await open('anna')
    const b = await open('bart')
    user = a
    friend = b
    pln = a.accounts[0]!.id
    eur = a.accounts[1]!.id
    friendPln = b.accounts[0]!.id

    await executeDeposit({ userId: a.id, accountId: pln, amountCents: 1_000_000n, title: 'Fund' })
    await executeDeposit({ userId: b.id, accountId: friendPln, amountCents: 100_000n, title: 'Fund' })

    const goal = await createGoal(a.id, { name: 'Pot', targetCents: 100_000n, currency: 'PLN' })
    pot = goal.accountId
    await setRule(a.id, goal.id, { kind: 'ROUND_UP', sourceAccountId: pln, roundToCents: 500n })
    await setRule(a.id, goal.id, { kind: 'DEPOSIT_SHARE', sourceAccountId: pln, percent: 10 })
  })

  afterAll(async () => {
    const ids = (
      await prisma.account.findMany({ where: { userId: { in: [user.id, friend.id] } }, select: { id: true } })
    ).map((account) => account.id)
    const touched = await prisma.transfer.findMany({
      where: { OR: [{ sourceAccountId: { in: ids } }, { destinationAccountId: { in: ids } }] },
      select: { id: true },
    })
    const transferIds = touched.map((t) => t.id)

    // Exchanges also moved the treasury: give its balance back before removing the entries.
    const treasuryEntries = await prisma.entry.findMany({
      where: { transferId: { in: transferIds }, account: { system: true } },
    })

    for (const entry of treasuryEntries) {
      await prisma.account.update({
        where: { id: entry.accountId },
        data: { balanceCents: { decrement: entry.amountCents } },
      })
    }

    await prisma.transfer.deleteMany({ where: { id: { in: transferIds } } })
    await prisma.user.deleteMany({ where: { id: { in: [user.id, friend.id] } } })
    await prisma.$disconnect()
  })

  it('saves a share of every deposit', async () => {
    await executeDeposit({ userId: user.id, accountId: pln, amountCents: 50_000n, title: 'Pay' })

    expect(await balance(pot)).toBe(5_000n)
  })

  it('rounds a card payment up into the pot and obeys a freeze and limits', async () => {
    const card = await createVirtualCard(user.id, pln)
    const before = await balance(pln)

    await payWithCard(user.id, card.id, { merchant: 'Biedronka', amountCents: 1_382n, online: true })

    expect(await balance(pln)).toBe(before - 1_382n - 118n)
    expect(await balance(pot)).toBe(5_118n)

    const pay = (amountCents: bigint) =>
      payWithCard(user.id, card.id, { merchant: 'Biedronka', amountCents, online: true })

    await updateCard(user.id, card.id, { frozen: true })
    await expect(pay(100n)).rejects.toThrow(/frozen/)
    await updateCard(user.id, card.id, { frozen: false, dailyLimitCents: 2_000n })
    await expect(pay(1_000n)).rejects.toThrow(/daily limit/)
    await expect(payWithCard(friend.id, card.id, { merchant: 'X', amountCents: 1n, online: true })).rejects.toThrow(TransferError)
  })

  it('warns once when a budget is passed', async () => {
    await setBudget(user.id, { category: 'ENTERTAINMENT', currency: 'PLN', limitCents: 1_000n })
    const card = await createVirtualCard(user.id, pln)

    for (const amountCents of [1_100n, 100n]) {
      await payWithCard(user.id, card.id, { merchant: 'Netflix', amountCents, online: true })
    }

    expect(await prisma.notification.count({ where: { userId: user.id, kind: 'BUDGET' } })).toBe(1)
  })

  it('books an exchange as two balanced transfers, one per currency', async () => {
    const before = await balance(pln)
    const { transfers, convertedCents } = await executeExchange({
      userId: user.id,
      fromAccountId: pln,
      toAccountId: eur,
      amountCents: 43_000n,
    })

    expect(convertedCents).toBe(10_000n)
    expect(await balance(pln)).toBe(before - 43_000n)
    expect(await balance(eur)).toBe(10_000n)

    const views = await viewTransfer({ id: user.id, role: 'CUSTOMER' }, transfers[0]!.id)

    expect(views).toHaveLength(2)
    expect(views.map((view) => view.sumCents)).toEqual([0n, 0n])
    await expect(viewTransfer({ id: friend.id, role: 'CUSTOMER' }, transfers[0]!.id)).rejects.toThrow(/not found/i)
  })

  it('refuses to exchange money that is not there', async () => {
    await expect(
      executeExchange({ userId: user.id, fromAccountId: eur, toAccountId: pln, amountCents: 999_999n }),
    ).rejects.toThrow(/insufficient/i)
  })

  it('lets a split share be paid exactly once', async () => {
    const result = await createRequests(user, {
      accountId: pln,
      amountCents: 10_001n,
      title: 'Dinner',
      emails: [friend.email],
      split: true,
    })

    expect(result.shares).toEqual([5_001n])

    const request = await prisma.paymentRequest.findFirstOrThrow({ where: { payerEmail: friend.email } })
    const before = await balance(friendPln)
    const attempts = await Promise.allSettled([
      payRequest(friend, request.id, friendPln),
      payRequest(friend, request.id, friendPln),
    ])

    expect(attempts.filter((a) => a.status === 'fulfilled')).toHaveLength(1)
    expect(await balance(friendPln)).toBe(before - 5_001n)
  })

  it('does not hand a request to someone who signs up with the address later', async () => {
    const email = `${stamp}-late@test.local`
    await createRequests(user, { accountId: pln, amountCents: 500n, title: 'Early', emails: [email], split: false })
    const late = await prisma.user.create({
      data: { email, passwordHash: 'x', firstName: 'Late', lastName: 'Test' },
    })

    try {
      expect((await listRequests({ id: late.id, email })).incoming).toEqual([])
    } finally {
      await prisma.user.delete({ where: { id: late.id } })
    }
  })

  it('keeps the bank exchange balances away from customers', async () => {
    const { transfers } = await executeExchange({ userId: user.id, fromAccountId: pln, toAccountId: eur, amountCents: 430n })
    const lines = (await viewTransfer({ id: user.id, role: 'CUSTOMER' }, transfers[0]!.id)).flatMap((view) => view.lines)

    expect(lines.filter((line) => !line.yours).every((line) => line.balanceAfterCents === null)).toBe(true)
  })

  it('keeps every balance equal to its entries', async () => {
    const accounts = await prisma.account.findMany({
      where: { userId: { in: [user.id, friend.id] } },
      include: { entries: true },
    })

    for (const account of accounts) {
      expect(account.balanceCents).toBe(account.entries.reduce((sum, e) => sum + e.amountCents, 0n))
    }
  })
})
