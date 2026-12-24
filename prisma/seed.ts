/**
 * NeoBank seed data.
 *
 * Idempotent: every write is an upsert keyed on a natural identifier, and the
 * transaction history is only generated when an account has no entries yet.
 * Safe to run on every container boot.
 */
import { PrismaClient, type Account, type Currency, type Prisma } from '@prisma/client'
import argon2 from 'argon2'
import { categorize } from '../server/utils/categorize'

const prisma = new PrismaClient()

const ARGON_OPTIONS = {
  type: argon2.argon2id,
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
} as const

// --- Deterministic helpers --------------------------------------------------

/**
 * Seeded PRNG (mulberry32). Demo data must be identical on every machine, so
 * Math.random() is deliberately avoided.
 */
function createRandom(seed: number) {
  let state = seed

  return () => {
    state |= 0
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const random = createRandom(20260809)

function pick<T>(items: readonly T[]): T {
  return items[Math.floor(random() * items.length)]!
}

function randomInt(min: number, max: number): number {
  return Math.floor(random() * (max - min + 1)) + min
}

// --- IBAN (mirrors server/utils/iban.ts; seed runs outside Nitro) -----------

const SORT_CODE = '10203040'

function mod97(numeric: string): number {
  let remainder = 0
  for (const char of numeric) remainder = (remainder * 10 + Number(char)) % 97
  return remainder
}

function buildIban(accountNumber: string): string {
  const bban = `${SORT_CODE}${accountNumber}`
  const numeric = `${bban}PL00`
    .split('')
    .map((char) => (/[A-Z]/.test(char) ? String(char.charCodeAt(0) - 55) : char))
    .join('')
  const checkDigits = String(98 - mod97(numeric)).padStart(2, '0')
  return `PL${checkDigits}${bban}`
}

/** Deterministic IBAN from a stable key, so re-seeding reuses the same rows. */
function ibanFor(key: string): string {
  let hash = 2166136261
  for (const char of key) {
    hash ^= char.charCodeAt(0)
    hash = Math.imul(hash, 16777619)
  }
  return buildIban(String(hash >>> 0).padStart(16, '0').slice(-16))
}

// --- Demo catalogue ---------------------------------------------------------

const SPEND_MERCHANTS = [
  ['Biedronka', 1_800, 16_500], ['Żabka', 600, 4_200], ['Lidl', 2_400, 19_800], ['Allegro', 2_900, 24_900],
  ['Empik', 2_499, 9_900], ['Orlen', 12_000, 31_000], ['Uber', 1_400, 5_600], ['Rossmann', 1_900, 11_500],
  ['Media Expert', 7_900, 59_900], ['IKEA', 3_900, 42_000], ['Decathlon', 2_900, 27_900],
  ['Starbucks', 1_600, 4_300], ['Booking.com', 18_000, 64_000], ['PKP Intercity', 2_900, 16_900],
] as const

const SUBSCRIPTIONS = [
  ['Netflix', 4_900, 12],
  ['Spotify', 2_399, 5],
] as const

const EXTRA_INCOME = [
  ['Freelance invoice #2291', 120_000, 240_000],
  ['Tax refund', 38_000, 91_000],
  ['Interest payment', 1_100, 2_900],
] as const

const EXTERNAL_BANKS = [
  { name: 'Jan Nowak', iban: 'PL61109010140000071219812874', bank: 'Santander' },
  { name: 'Maria Wiśniewska', iban: 'DE89370400440532013000', bank: 'Deutsche Bank' },
  { name: 'Thomas Kaufmann', iban: 'NL91ABNA0417164300', bank: 'ABN AMRO' },
] as const

let referenceCounter = 1000

function nextReference(): string {
  referenceCounter += 1
  return `NB-${referenceCounter.toString(16).toUpperCase().padStart(8, '0')}`
}

// --- Ledger writer ----------------------------------------------------------

interface LedgerOptions {
  account: Account
  counterAccount?: Account
  amountCents: bigint
  title: string
  type: 'INTERNAL' | 'EXTERNAL' | 'DEPOSIT' | 'WITHDRAWAL'
  direction: 'CREDIT' | 'DEBIT'
  bookedAt: Date
  externalName?: string
  externalIban?: string
}

/**
 * Book one historical transfer with balanced entries, keeping the running
 * balance in `balances` so `balanceAfterCents` is accurate on every row.
 */
async function bookTransfer(
  tx: Prisma.TransactionClient,
  balances: Map<string, bigint>,
  options: LedgerOptions,
): Promise<void> {
  const { account, counterAccount, amountCents, direction, bookedAt } = options
  const isCredit = direction === 'CREDIT'

  const transfer = await tx.transfer.create({
    data: {
      reference: nextReference(),
      type: options.type,
      status: 'COMPLETED',
      amountCents,
      currency: account.currency,
      title: options.title,
      externalIban: options.externalIban ?? null,
      externalName: options.externalName ?? null,
      category: categorize(options.title, options.type),
      sourceAccountId: isCredit ? (counterAccount?.id ?? null) : account.id,
      destinationAccountId: isCredit ? account.id : (counterAccount?.id ?? null),
      createdAt: bookedAt,
      updatedAt: bookedAt,
    },
  })

  const current = balances.get(account.id) ?? 0n
  const balanceAfter = isCredit ? current + amountCents : current - amountCents
  balances.set(account.id, balanceAfter)

  await tx.entry.create({
    data: {
      accountId: account.id,
      transferId: transfer.id,
      direction,
      amountCents: isCredit ? amountCents : -amountCents,
      balanceAfterCents: balanceAfter,
      bookedAt,
    },
  })

  // The mirror leg only exists when both sides are NeoBank accounts.
  if (counterAccount) {
    const counterCurrent = balances.get(counterAccount.id) ?? 0n
    const counterAfter = isCredit ? counterCurrent - amountCents : counterCurrent + amountCents
    balances.set(counterAccount.id, counterAfter)

    await tx.entry.create({
      data: {
        accountId: counterAccount.id,
        transferId: transfer.id,
        direction: isCredit ? 'DEBIT' : 'CREDIT',
        amountCents: isCredit ? -amountCents : amountCents,
        balanceAfterCents: counterAfter,
        bookedAt,
      },
    })
  }
}

// --- Seed -------------------------------------------------------------------

async function main() {
  console.log('🌱 Seeding NeoBank...')

  // The administrator everybody may enter from the public page. It is marked as shared, so the server keeps it read-only.
  const demoAdminEmail = 'admin@neobank.dev'
  const demoAdminPassword = 'Admin12345!'
  const adminEmail = process.env.SEED_ADMIN_EMAIL || demoAdminEmail
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || demoAdminPassword
  const customerEmail = process.env.SEED_CUSTOMER_EMAIL || 'anna.kowalska@example.com'
  const customerPassword = process.env.SEED_CUSTOMER_PASSWORD || 'Customer12345!'

  const [adminHash, customerHash] = await Promise.all([
    argon2.hash(adminEmail === demoAdminEmail ? adminPassword : demoAdminPassword, ARGON_OPTIONS),
    argon2.hash(customerPassword, ARGON_OPTIONS),
  ])

  // --- Users ---------------------------------------------------------------
  /*
   * The demo password is refreshed on update too, not only on account creation.
   * Otherwise changing SEED_*_PASSWORD would have no effect on an existing
   * account - and demo accounts are the ones that must match the credentials
   * hinted on the login screen.
   */
  const admin = await prisma.user.upsert({
    where: { email: demoAdminEmail },
    update: { role: 'ADMIN', status: 'ACTIVE', passwordHash: adminHash, demo: true },
    create: {
      demo: true,
      email: demoAdminEmail,
      passwordHash: adminHash,
      firstName: 'Dawid',
      lastName: 'Olko',
      role: 'ADMIN',
      phone: '+48 600 100 200',
    },
  })

  // A real administrator is a different address with its own secret password; never one with the published password.
  if (adminEmail !== demoAdminEmail) {
    if (adminPassword === demoAdminPassword) {
      console.warn('   SEED_ADMIN_EMAIL needs its own SEED_ADMIN_PASSWORD; no real administrator was created.')
    } else {
      const passwordHash = await argon2.hash(adminPassword, ARGON_OPTIONS)
      await prisma.user.upsert({
        where: { email: adminEmail },
        update: { role: 'ADMIN', status: 'ACTIVE', passwordHash, demo: false },
        create: { email: adminEmail, passwordHash, firstName: 'Bank', lastName: 'Administrator', role: 'ADMIN' },
      })
    }
  }

  const customer = await prisma.user.upsert({
    where: { email: customerEmail },
    update: { status: 'ACTIVE', passwordHash: customerHash, demo: true },
    create: {
      demo: true,
      email: customerEmail,
      passwordHash: customerHash,
      firstName: 'Anna',
      lastName: 'Kowalska',
      phone: '+48 601 202 303',
    },
  })

  const secondaryCustomers = await Promise.all(
    [
      { email: 'piotr.zielinski@example.com', firstName: 'Piotr', lastName: 'Zieliński' },
      { email: 'marta.lewandowska@example.com', firstName: 'Marta', lastName: 'Lewandowska' },
      { email: 'tomasz.wojcik@example.com', firstName: 'Tomasz', lastName: 'Wójcik' },
    ].map(async (person) =>
      prisma.user.upsert({
        where: { email: person.email },
        update: { demo: true },
        create: {
          ...person,
          demo: true,
          passwordHash: customerHash,
          phone: `+48 6${randomInt(10, 99)} ${randomInt(100, 999)} ${randomInt(100, 999)}`,
        },
      }),
    ),
  )

  console.log(`   users: ${2 + secondaryCustomers.length}`)

  // --- Accounts ------------------------------------------------------------
  const accountBlueprints: Array<{
    key: string
    userId: string
    name: string
    type: 'CHECKING' | 'SAVINGS' | 'CREDIT'
    currency: Currency
    overdraftCents?: bigint
  }> = [
    { key: `${customer.email}:main`, userId: customer.id, name: 'Everyday Account', type: 'CHECKING', currency: 'PLN' },
    { key: `${customer.email}:savings`, userId: customer.id, name: 'Savings Goal', type: 'SAVINGS', currency: 'PLN' },
    { key: `${customer.email}:eur`, userId: customer.id, name: 'Euro Travel', type: 'CHECKING', currency: 'EUR' },
    { key: `${admin.email}:main`, userId: admin.id, name: 'Operations Account', type: 'CHECKING', currency: 'PLN' },
  ]

  for (const [index, person] of secondaryCustomers.entries()) {
    accountBlueprints.push({
      key: `${person.email}:main`,
      userId: person.id,
      name: 'Personal Account',
      type: 'CHECKING',
      currency: index === 2 ? 'EUR' : 'PLN',
    })
  }

  const accounts = new Map<string, Account>()

  for (const blueprint of accountBlueprints) {
    const account = await prisma.account.upsert({
      where: { iban: ibanFor(blueprint.key) },
      update: {},
      create: {
        iban: ibanFor(blueprint.key),
        name: blueprint.name,
        type: blueprint.type,
        currency: blueprint.currency,
        userId: blueprint.userId,
        overdraftCents: blueprint.overdraftCents ?? 0n,
      },
    })
    accounts.set(blueprint.key, account)
  }

  console.log(`   accounts: ${accounts.size}`)

  // --- Cards ---------------------------------------------------------------
  const mainAccount = accounts.get(`${customer.email}:main`)!
  const savingsAccount = accounts.get(`${customer.email}:savings`)!
  const eurAccount = accounts.get(`${customer.email}:eur`)!

  const existingCards = await prisma.card.count({ where: { accountId: mainAccount.id } })

  if (existingCards === 0) {
    await prisma.card.createMany({
      data: [
        { accountId: mainAccount.id, last4: '4291', brand: 'Visa', type: 'DEBIT', expiryMonth: 8, expiryYear: 2029 },
        { accountId: mainAccount.id, last4: '7715', brand: 'Mastercard', type: 'CREDIT', expiryMonth: 3, expiryYear: 2028, design: 'ink' },
        { accountId: eurAccount.id, last4: '9032', brand: 'Visa', type: 'DEBIT', expiryMonth: 11, expiryYear: 2027, design: 'grid' },
      ],
    })
  }

  // --- Beneficiaries -------------------------------------------------------
  for (const beneficiary of EXTERNAL_BANKS) {
    await prisma.beneficiary.upsert({
      where: { userId_iban: { userId: customer.id, iban: beneficiary.iban } },
      update: {},
      create: {
        userId: customer.id,
        name: beneficiary.name,
        iban: beneficiary.iban,
        bankName: beneficiary.bank,
      },
    })
  }

  // --- Standing orders -----------------------------------------------------
  // Upserted on a natural key (owner + reference) so a re-run does not duplicate.
  const existingOrders = await prisma.standingOrder.count({ where: { userId: customer.id } })

  if (existingOrders === 0) {
    const firstOfNextMonth = new Date()
    firstOfNextMonth.setMonth(firstOfNextMonth.getMonth() + 1)
    firstOfNextMonth.setDate(1)
    firstOfNextMonth.setHours(9, 0, 0, 0)

    await prisma.standingOrder.createMany({
      data: [
        {
          userId: customer.id,
          sourceAccountId: mainAccount.id,
          destinationIban: 'PL61109010140000071219812874',
          recipientName: 'Property Management Ltd',
          title: 'Monthly rent',
          amountCents: 280_000n,
          interval: 'MONTHLY',
          nextRunAt: firstOfNextMonth,
        },
        {
          userId: customer.id,
          sourceAccountId: mainAccount.id,
          destinationIban: savingsAccount.iban,
          recipientName: 'Savings Goal',
          title: 'Monthly savings',
          amountCents: 100_000n,
          interval: 'MONTHLY',
          nextRunAt: firstOfNextMonth,
        },
      ],
    })
  }

  // --- Low balance alert ---------------------------------------------------
  await prisma.account.update({
    where: { id: mainAccount.id },
    data: { lowBalanceCents: 500_000n },
  })

  const notificationCount = await prisma.notification.count({ where: { userId: customer.id } })

  if (notificationCount === 0) {
    await prisma.notification.createMany({
      data: [
        {
          userId: customer.id,
          kind: 'SECURITY',
          title: 'Welcome to NeoBank',
          body: 'Your accounts are ready. Explore your statement or send your first transfer.',
          link: '/dashboard',
        },
        {
          userId: customer.id,
          kind: 'STANDING_ORDER',
          title: 'Standing orders active',
          body: 'Monthly rent and savings are scheduled for the 1st of each month.',
          link: '/standing-orders',
        },
      ],
    })
  }

  // --- Goals, budgets and a payment request ---------------------------------
  // No money moves here, so these are safe to add to a database with history.
  if ((await prisma.savingsGoal.count({ where: { userId: customer.id } })) === 0) {
    await prisma.savingsGoal.create({
      data: {
        userId: customer.id,
        accountId: savingsAccount.id,
        name: 'Emergency fund',
        targetCents: 2_000_000n,
        rules: {
          create: { userId: customer.id, sourceAccountId: mainAccount.id, kind: 'ROUND_UP', roundToCents: 500n },
        },
      },
    })
  }

  if ((await prisma.budget.count({ where: { userId: customer.id } })) === 0) {
    await prisma.budget.createMany({
      data: (
        [
          ['GROCERIES', 120_000n],
          ['ENTERTAINMENT', 30_000n],
          ['SHOPPING', 90_000n],
        ] as const
      ).map(([category, limitCents]) => ({ userId: customer.id, category, currency: 'PLN' as const, limitCents })),
    })
  }

  const friend = secondaryCustomers[0]!
  const friendAccount = accounts.get(`${friend.email}:main`)!

  if ((await prisma.paymentRequest.count({ where: { requesterId: friend.id } })) === 0) {
    await prisma.paymentRequest.create({
      data: {
        requesterId: friend.id,
        requesterAccountId: friendAccount.id,
        payerEmail: customer.email,
        payerId: customer.id,
        amountCents: 4_250n,
        currency: 'PLN',
        title: 'Concert tickets',
      },
    })
  }

  // --- Transaction history -------------------------------------------------
  // Only generated once; a re-run leaves existing history untouched.
  const alreadyBooked = await prisma.entry.count({ where: { accountId: mainAccount.id } })

  if (alreadyBooked > 0) {
    console.log('   history already present — skipping ledger generation')
    console.log('✅ Seed complete.')
    return
  }

  const balances = new Map<string, bigint>()
  const peerAccounts = secondaryCustomers
    .map((person) => accounts.get(`${person.email}:main`))
    .filter((account): account is Account => Boolean(account) && account!.currency === 'PLN')

  // Every event is collected first and booked in date order below. Writing them
  // as they are generated would stamp `balanceAfterCents` in category order
  // rather than chronological order, so statements would show a running balance
  // that never matches the dates beside it.
  const planned: LedgerOptions[] = []
  const now = new Date()
  const start = new Date(now)
  start.setMonth(start.getMonth() - 9)

  planned.push(
    {
      account: mainAccount,
      amountCents: 1_250_000n, // 12 500.00 PLN
      title: 'Opening balance',
      type: 'DEPOSIT',
      direction: 'CREDIT',
      bookedAt: start,
    },
    {
      account: eurAccount,
      amountCents: 320_000n, // 3 200.00 EUR
      title: 'Opening balance',
      type: 'DEPOSIT',
      direction: 'CREDIT',
      bookedAt: start,
    },
  )

  for (const peer of peerAccounts) {
    planned.push({
      account: peer,
      amountCents: BigInt(randomInt(400_000, 900_000)),
      title: 'Opening balance',
      type: 'DEPOSIT',
      direction: 'CREDIT',
      bookedAt: start,
    })
  }

  for (let monthsAgo = 8; monthsAgo >= 0; monthsAgo -= 1) {
    const monthStart = new Date(now)
    monthStart.setMonth(monthStart.getMonth() - monthsAgo)
    monthStart.setDate(1)

    // Days still in the future for the current month are folded back into the
    // days that have already happened. Clamping them to `now` instead would
    // stack a dozen events on one timestamp, so the statement would show a
    // whole month of activity all labelled "Today".
    const dayIn = (day: number, hour = 10) => {
      const daysAvailable = monthsAgo === 0 ? now.getDate() : 28
      const date = new Date(monthStart)

      date.setDate(((day - 1) % daysAvailable) + 1)
      date.setHours(hour, randomInt(0, 59), randomInt(0, 59), 0)

      return date > now ? new Date(now.getTime() - randomInt(1, 240) * 60_000) : date
    }

    planned.push({
      account: mainAccount,
      amountCents: BigInt(randomInt(890_000, 1_020_000)),
      title: 'Salary, Softmind Sp. z o.o.',
      type: 'DEPOSIT',
      direction: 'CREDIT',
      bookedAt: dayIn(10, 9),
    })

    if (random() > 0.6) {
      const [title, min, max] = pick(EXTRA_INCOME)
      planned.push({
        account: mainAccount,
        amountCents: BigInt(randomInt(min, max)),
        title,
        type: 'DEPOSIT',
        direction: 'CREDIT',
        bookedAt: dayIn(randomInt(15, 26), 11),
      })
    }

    for (const [title, amountCents, day] of SUBSCRIPTIONS) {
      planned.push({
        account: mainAccount,
        amountCents: BigInt(amountCents),
        title,
        type: 'EXTERNAL',
        direction: 'DEBIT',
        bookedAt: dayIn(day, 6),
        externalName: title,
      })
    }

    planned.push({
      account: mainAccount,
      amountCents: 280_000n,
      title: 'Monthly rent',
      type: 'EXTERNAL',
      direction: 'DEBIT',
      bookedAt: dayIn(12, 8),
      externalName: 'Property Management Ltd',
      externalIban: 'PL61109010140000071219812874',
    })

    planned.push({
      account: savingsAccount,
      counterAccount: mainAccount,
      amountCents: 100_000n,
      title: 'Monthly savings',
      type: 'INTERNAL',
      direction: 'CREDIT',
      bookedAt: dayIn(13, 7),
    })

    for (let i = 0; i < randomInt(9, 16); i += 1) {
      const [title, min, max] = pick(SPEND_MERCHANTS)
      const amountCents = BigInt(randomInt(min, max))
      planned.push({
        account: mainAccount,
        amountCents,
        title,
        type: 'EXTERNAL',
        direction: 'DEBIT',
        bookedAt: dayIn(randomInt(1, 28), randomInt(8, 21)),
        externalName: title,
      })
    }

    if (peerAccounts.length > 0 && random() > 0.35) {
      planned.push({
        account: pick(peerAccounts),
        counterAccount: mainAccount,
        amountCents: BigInt(randomInt(5_000, 60_000)),
        title: pick(['Dinner split', 'Concert tickets', 'Shared gift', 'Holiday deposit']),
        type: 'INTERNAL',
        direction: 'CREDIT',
        bookedAt: dayIn(randomInt(14, 27), randomInt(12, 20)),
      })
    }

    if (random() > 0.5) {
      const amountCents = BigInt(randomInt(2_000, 25_000))
      const title = pick(['Booking.com', 'Ryanair', 'Airbnb', 'Lufthansa'])
      planned.push({
        account: eurAccount,
        amountCents,
        title,
        type: 'EXTERNAL',
        direction: 'DEBIT',
        bookedAt: dayIn(randomInt(5, 25), randomInt(9, 19)),
        externalName: title,
      })
    }
  }

  planned.sort((a, b) => a.bookedAt.getTime() - b.bookedAt.getTime())

  await prisma.$transaction(
    async (tx) => {
      for (const event of planned) {
        await bookTransfer(tx, balances, event)
      }

      // Persist the final running balances.
      for (const [accountId, balanceCents] of balances) {
        await tx.account.update({ where: { id: accountId }, data: { balanceCents } })
      }
    },
    { timeout: 120_000, maxWait: 20_000 },
  )

  const entryCount = await prisma.entry.count()
  const transferCount = await prisma.transfer.count()

  console.log(`   transfers: ${transferCount}`)
  console.log(`   ledger entries: ${entryCount}`)
  console.log('')
  console.log('   Demo credentials')
  console.log(`   ├─ admin:    ${adminEmail} / ${adminPassword}`)
  console.log(`   └─ customer: ${customerEmail} / ${customerPassword}`)
  console.log('')
  console.log('✅ Seed complete.')
}

main()
  .catch((error) => {
    console.error('❌ Seed failed:', error)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
