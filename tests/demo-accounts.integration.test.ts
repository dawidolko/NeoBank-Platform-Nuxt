/**
 * What a stranger may do with the public demo accounts. The real middleware and
 * the real handlers run on a small h3 app, so a missing check shows up here.
 * endpoints: Every endpoint of the app, read from the files as Nitro does.
 * BALANCE: Balances after each side, all different, so a leaked one is recognised.
 * Nitro gives handlers these without an import.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import * as h3 from 'h3'
import { PrismaClient } from '@prisma/client'
import { hashPassword, hashSessionToken, SESSION_COOKIE } from '../server/utils/auth'
import { generateIban } from '../server/utils/iban'
import { __resetRateLimits } from '../server/utils/rateLimit'

const suite = process.env.DATABASE_URL ? describe : describe.skip
const prisma = new PrismaClient()
const api = fileURLToPath(new URL('../server/api', import.meta.url))

const endpoints = (readdirSync(api, { recursive: true }) as string[])
  .filter((file) => file.endsWith('.ts'))
  .map((file) => {
    const [, path, method] = /^(.*)\.(get|post|patch|put|delete)\.ts$/.exec(file.replaceAll('\\', '/'))!

    return { file: `${api}/${file}`, method: method!.toUpperCase(), route: `/api/${path!.replace(/(^|\/)index$/, '').replace(/\[(\w+)\]/g, ':$1')}` }
  })

suite('shared demo accounts', () => {
  const stamp = `demo-${Date.now()}`
  const secret = 'Private12345!'
  const ids: Record<string, string> = {}
  const accounts: Record<string, string> = {}
  const transfers: Record<string, string> = {}
  const entries: Record<string, string> = {}
  const BALANCE: Record<string, bigint> = { guide: 710001n, anna: 720002n, visitor: 730003n, owner: 740004n }
  let handle: (request: Request) => Promise<Response>

  async function person(name: string, role: 'CUSTOMER' | 'ADMIN', demo: boolean) {
    const user = await prisma.user.create({
      data: {
        email: `${stamp}-${name}@test.local`, firstName: name, lastName: stamp, role, demo, passwordHash: await hashPassword(secret),
        accounts: { create: { iban: generateIban(), name: 'A', currency: 'PLN' } },
        sessions: { create: ['one', 'two'].map((visit) => ({ tokenHash: hashSessionToken(`${stamp}-${name}-${visit}`), userAgent: `Agent ${visit}`, ipAddress: visit === 'one' ? '192.0.2.1' : '192.0.2.2', expiresAt: new Date(Date.now() + 3_600_000) })) },
      },
      include: { accounts: true },
    })
    ids[name] = user.id
    accounts[name] = user.accounts[0]!.id
  }

  async function call(name: string | null, method: string, path: string, body?: unknown) {
    const response = await handle(new Request(`http://local${path}`, {
      method,
      headers: { 'content-type': 'application/json', ...(name ? { cookie: `${SESSION_COOKIE}=${stamp}-${name}-one` } : {}) },
      body: method === 'GET' ? undefined : JSON.stringify(body ?? {}),
    }))
    const text = await response.text()

    return { status: response.status, text, json: text.startsWith('{') ? JSON.parse(text) : null }
  }

  beforeAll(async () => {
    for (const [name, value] of Object.entries(h3)) vi.stubGlobal(name, value)
    vi.stubGlobal('useRuntimeConfig', () => ({ sessionTtlHours: 1 }))

    const app = h3.createApp()
    const session = fileURLToPath(new URL('../server/middleware/01.session.ts', import.meta.url))
    app.use((await import(/* @vite-ignore */ session)).default)
    const router = h3.createRouter()
    for (const { file, method, route } of endpoints) {
      if (file.includes('/statement/pdf')) continue
      router.add(route, (await import(/* @vite-ignore */ file)).default, method.toLowerCase() as 'get')
    }
    app.use(router)
    handle = h3.toWebHandler(app)

    await person('guide', 'ADMIN', true)
    await person('anna', 'CUSTOMER', true)
    await person('owner', 'ADMIN', false)
    await person('visitor', 'CUSTOMER', false)

    async function move(title: string, from: string, to: string, groupId?: string) {
      const side = (who: string, sign: bigint) => ({ accountId: accounts[who]!, direction: sign < 0n ? ('DEBIT' as const) : ('CREDIT' as const), amountCents: 100n * sign, balanceAfterCents: BALANCE[who]! })
      const made = await prisma.transfer.create({
        data: {
          reference: `${stamp}-${title}`, title: `${stamp} ${title}`, type: 'INTERNAL', status: 'COMPLETED', amountCents: 100n, currency: 'PLN', groupId,
          sourceAccountId: accounts[from], destinationAccountId: accounts[to], entries: { create: [side(from, -1n), side(to, 1n)] },
        },
        include: { entries: { orderBy: { amountCents: 'asc' } } },
      })
      transfers[title] = made.id
      entries[title] = made.entries[0]!.id
    }
    await move('seeded', 'anna', 'guide')
    await move('mixed', 'visitor', 'anna')
    await move('private', 'visitor', 'owner')
    await move('own', 'visitor', 'guide')
    await move('pair seeded', 'anna', 'guide', stamp)
    await move('pair private', 'visitor', 'owner', stamp)
    await prisma.auditLog.createMany({ data: ['anna', 'visitor'].map((name) => ({ userId: ids[name], action: `${stamp}.visit`, entityType: 'User', ipAddress: '192.0.2.77' })) })
  })

  afterAll(async () => {
    const mine = Object.values(ids)
    await prisma.auditLog.deleteMany({ where: { OR: [{ userId: { in: mine } }, { action: { startsWith: stamp } }] } })
    await prisma.entry.deleteMany({ where: { transfer: { reference: { startsWith: stamp } } } })
    await prisma.transfer.deleteMany({ where: { reference: { startsWith: stamp } } })
    await prisma.account.deleteMany({ where: { userId: { in: mine } } })
    await prisma.user.deleteMany({ where: { id: { in: mine } } })
    await prisma.$disconnect()
    vi.unstubAllGlobals()
  })

  it('refuses every write of the public administrator, whatever the endpoint', async () => {
    const writes = endpoints.filter(({ method, route }) => method !== 'GET' && !route.startsWith('/api/auth/'))
    expect(writes.length).toBeGreaterThan(15)

    for (const { method, route } of writes) {
      const answer = await call('guide', method, route.replace(/:\w+/g, ids.visitor!))
      expect(`${method} ${route} ${answer.status}`).toBe(`${method} ${route} 403`)
    }
  })

  it('leaves role and status alone when the public administrator tries to change them', async () => {
    expect((await call('guide', 'PATCH', `/api/admin/users/${ids.visitor}`, { role: 'ADMIN' })).status).toBe(403)
    expect((await call('guide', 'PATCH', `/api/admin/users/${ids.visitor}`, { status: 'SUSPENDED' })).status).toBe(403)
    expect(await prisma.user.findUniqueOrThrow({ where: { id: ids.visitor } })).toMatchObject({ role: 'CUSTOMER', status: 'ACTIVE' })
  })

  it('keeps the administrator endpoint locked without the middleware too', async () => {
    const { requireAdminWriter } = await import('../server/utils/demo')
    const event = (demo: boolean) => ({ context: { user: { id: 'x', role: 'ADMIN', demo } } }) as unknown as h3.H3Event

    expect(() => requireAdminWriter(event(true))).toThrow(/look, not change/)
    expect(requireAdminWriter(event(false)).id).toBe('x')
  })

  it('shows the public administrator only seeded people', async () => {
    const seen = await call('guide', 'GET', `/api/admin/users?search=${stamp}&perPage=50`)
    expect(seen.json.users.map((user: { firstName: string }) => user.firstName).sort()).toEqual(['anna', 'guide'])
    expect(seen.json.pagination.total).toBe(2)

    const all = await call('owner', 'GET', `/api/admin/users?search=${stamp}&perPage=50`)
    expect(all.json.users).toHaveLength(4)
  })

  it('hides transfers that touch anybody else', async () => {
    const seen = await call('guide', 'GET', `/api/admin/transactions?search=${stamp}`)
    expect(seen.json.transfers.map((transfer: { title: string }) => transfer.title).sort()).toEqual([`${stamp} pair seeded`, `${stamp} seeded`])
    expect((await call('owner', 'GET', `/api/admin/transactions?search=${stamp}`)).json.transfers).toHaveLength(6)

    const stats = await call('guide', 'GET', '/api/admin/stats')
    expect(stats.status).toBe(200)
    expect(stats.text).toContain(`${stamp} seeded`)
    expect(stats.text).not.toMatch(new RegExp(`${stamp} (mixed|private|own|pair private)|visitor`))
  })

  it('answers "not found" for the entries of a transfer it may not list', async () => {
    for (const title of ['private', 'mixed', 'pair private']) {
      expect(`${title} ${(await call('guide', 'GET', `/api/ledger/transfer/${transfers[title]}`)).status}`).toBe(`${title} 404`)
    }

    const seeded = await call('guide', 'GET', `/api/ledger/transfer/${transfers.seeded}`)
    expect(seeded.json.transfers[0].lines.map((line: { balanceAfterCents: string }) => line.balanceAfterCents)).toEqual(['720002', '710001'])
  })

  it('withholds the balance of a private account from a mixed transfer', async () => {
    const own = await call('guide', 'GET', `/api/ledger/transfer/${transfers.own}`)
    expect(own.status).toBe(200)
    expect(own.json.transfers[0].lines.map((line: { balanceAfterCents: string | null }) => line.balanceAfterCents)).toEqual([null, '710001'])
    expect(own.text).not.toContain('730003')

    const customer = await call('anna', 'GET', `/api/ledger/transfer/${transfers.mixed}`)
    expect(customer.status).toBe(200)
    expect(customer.text).not.toContain('730003')
  })

  it('does not reach a private transfer through the group of a visible one', async () => {
    const group = await call('guide', 'GET', `/api/ledger/transfer/${transfers['pair seeded']}`)
    expect(group.json.transfers).toHaveLength(1)
    expect(group.text).not.toMatch(/730003|740004|private/)
  })

  it('shows a real administrator every transfer with both balances', async () => {
    for (const [title, balances] of [['mixed', ['730003', '720002']], ['private', ['730003', '740004']]] as const) {
      const seen = await call('owner', 'GET', `/api/ledger/transfer/${transfers[title]}`)
      expect(seen.json.transfers[0].lines.map((line: { balanceAfterCents: string }) => line.balanceAfterCents)).toEqual(balances)
    }
    expect((await call('owner', 'GET', `/api/ledger/transfer/${transfers['pair seeded']}`)).json.transfers).toHaveLength(2)
  })

  it('answers "not found" on every page of one record that belongs to somebody else', async () => {
    const reads = endpoints.filter(({ method, route }) => method === 'GET' && route.includes(':'))
    expect(reads.length).toBeGreaterThan(3)

    for (const { route } of reads) {
      for (const id of [ids.visitor, accounts.visitor, transfers.private, entries.private]) {
        const answer = await call('guide', 'GET', route.replace(/:\w+/, id!))
        expect(`${route} ${answer.status}`).toBe(`${route} 404`)
      }
    }
    for (const path of [`/api/transactions?accountId=${accounts.visitor}`, `/api/transactions/export?accountId=${accounts.visitor}`]) {
      expect((await call('guide', 'GET', path)).text).not.toMatch(/730003|7300[.,]03/)
    }
    expect((await call('guide', 'GET', `/api/statement?accountId=${accounts.visitor}&from=2026-01-01&to=2030-01-01`)).status).toBeGreaterThanOrEqual(400)
  })

  it('leaves other people and every address out of the event log', async () => {
    const seen = await call('guide', 'GET', `/api/admin/audit?action=${stamp}`)
    expect(seen.json.logs).toHaveLength(1)
    expect(seen.json.logs[0]).toMatchObject({ ipAddress: null, user: { firstName: 'anna' } })
    expect((await call('guide', 'GET', '/api/admin/audit')).text).not.toContain('192.0.2.')

    const all = await call('owner', 'GET', `/api/admin/audit?action=${stamp}`)
    expect(all.json.logs).toHaveLength(2)
    expect(all.text).toContain('192.0.2.77')
  })

  it('shows a visitor of a shared account only their own visit', async () => {
    for (const name of ['anna', 'guide']) {
      const seen = await call(name, 'GET', '/api/profile/sessions')
      expect(seen.json.sessions).toHaveLength(1)
      expect(seen.json.sessions[0].current).toBe(true)
      expect(seen.text).not.toMatch(/192\.0\.2\.2|Agent two/)
    }

    expect((await call('visitor', 'GET', '/api/profile/sessions')).json.sessions).toHaveLength(2)
  })

  it('does not let one visitor lock the others out of a shared account', async () => {
    const change = { currentPassword: secret, newPassword: 'Another12345!', confirmPassword: 'Another12345!' }
    expect((await call('anna', 'PATCH', '/api/profile/password', change)).status).toBe(403)
    expect((await call('anna', 'DELETE', '/api/profile/sessions')).status).toBe(403)
    expect(await prisma.session.count({ where: { userId: ids.anna } })).toBe(2)

    expect((await call('visitor', 'DELETE', '/api/profile/sessions')).json).toEqual({ revoked: 1 })
  })

  it('keeps the name and the phone of a shared account as they are for everyone', async () => {
    const change = { firstName: 'Someone', lastName: 'Else', phone: '+48500000000' }
    expect((await call('anna', 'PATCH', '/api/profile', change)).status).toBe(403)
    expect((await prisma.user.findUniqueOrThrow({ where: { id: ids.anna } })).firstName).not.toBe('Someone')
    expect((await call('visitor', 'PATCH', '/api/profile', change)).status).toBe(200)
  })

  it('enters only accounts marked as shared, and never by a password from the browser', async () => {
    __resetRateLimits()
    const entered = await call(null, 'POST', '/api/auth/demo', { role: 'ADMIN' })
    expect(entered.status).toBe(200)
    expect(entered.json.user).toMatchObject({ role: 'ADMIN', demo: true })
    expect((await call(null, 'POST', '/api/auth/demo', { role: 'OWNER' })).status).toBe(422)
    await prisma.session.deleteMany({ where: { userId: entered.json.user.id, createdAt: { gt: new Date(Date.now() - 5000) }, userAgent: null } })
  })

  it('still lets a real administrator change people', async () => {
    expect((await call('owner', 'PATCH', `/api/admin/users/${ids.visitor}`, { status: 'SUSPENDED' })).status).toBe(200)
    expect((await call('owner', 'PATCH', `/api/admin/users/${ids.visitor}`, { status: 'ACTIVE' })).status).toBe(200)
  })
})

describe('client code', () => {
  it('carries no password of a demo account', () => {
    const app = fileURLToPath(new URL('../app', import.meta.url))
    for (const file of (readdirSync(app, { recursive: true }) as string[]).filter((name) => /\.(ts|vue)$/.test(name))) {
      expect(`${file}: ${/(?:Admin|Customer)12345/.test(readFileSync(`${app}/${file}`, 'utf8'))}`).toBe(`${file}: false`)
    }
  })
})
