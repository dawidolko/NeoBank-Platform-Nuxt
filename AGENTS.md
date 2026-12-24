# AGENTS.md

Guide for agents working on NeoBank. Add a section per area as conventions
emerge — don't pad sections with content that isn't established yet.

## What this project is

A fullstack banking platform: Nuxt 4 (Vue 3, SSR, Nitro), TypeScript in strict
mode, Prisma 6 against PostgreSQL 17, containerized with Docker. Customers hold
multi-currency accounts and move money through a double-entry ledger;
administrators manage users and review an audit trail.

Read [README.md](README.md) first — the "How the money works" and "Architecture"
sections explain the invariants the code exists to protect.

## Language

**Every visible text lives in two languages.** Labels, buttons, hints, validation
messages, page titles, empty states and error text come from `app/locales/en.ts`
and `app/locales/pl.ts` through `useI18n()`, with the same keys in both files
(`tests/locales.test.ts` compares them). Never write a visible text into a
component. Code, comments, commits and documentation are English.

User-supplied data (transfer titles, recipient names) is whatever the user
typed. Render it as-is; never "normalize" it.

The boundary: did a developer write this string, or did a user? Developer
strings go to the language files. Everything else → don't touch.

## Money

Read this before touching anything that holds an amount.

**Every amount is a `BigInt` of minor units** (grosze, cents) — in the database,
in services, in API responses. Never `number`, never a float, never a decimal
string in business logic.

```ts
const amountCents = parseAmountToCents('120.50', 'PLN') // 12050n
```

Rules:

1. **Parse at the edge.** User input becomes `BigInt` in the endpoint via
   `parseAmountToCents(input, currency)`, which rejects negatives, zero and
   over-precise values. Services receive `BigInt` and nothing else.
2. **Serialize on the way out.** `BigInt` cannot cross JSON. Every response goes
   through `serializeBigInt(...)`, which converts money to strings. The client
   formats via `useFormat()`.
3. **Never sum across currencies.** Group by currency first — see
   `balancesByCurrency` *and* `flowByCurrency` in `server/api/dashboard.get.ts`.
   A `groupBy(['direction'])` over entries spanning several currencies produces
   an integer that is not money in any of them; group by account and map each
   back to its currency.
4. **Compare with the helper.** Use `hasSufficientFunds(balance, overdraft, debit)`
   rather than reimplementing the overdraft rule.

## The ledger

`server/services/transfers.ts` is the only place money moves. Do not write
balance updates anywhere else.

Non-negotiable invariants — every one is covered by a test in
`tests/transfers.integration.test.ts`:

1. **An account's balance equals the sum of its entries.** Never write
   `balanceCents` without writing the matching `Entry` in the same transaction.
   Seeding an "opening balance" directly onto the column breaks reconciliation —
   book a `DEPOSIT` instead.
2. **Internal transfers write exactly two entries summing to zero.**
3. **Balances are read after locking, never before.** The transaction locks the
   touched accounts `FOR UPDATE` **ordered by id**, then re-reads. The ordering
   is what prevents deadlocks between opposing transfers; keep it.
4. **Funds are re-checked against the locked balance**, not the value the caller
   saw.
5. **Amounts are capped.** `MAX_TRANSFER_CENTS` and `MAX_DEPOSIT_CENTS` bound a
   single transaction. Deposits are self-service in this demo, so without the
   ceiling any customer could mint an unbounded balance.
6. **A failed transfer never reveals who banks here.** If the destination IBAN
   exists but cannot receive the money (frozen, wrong currency), it is treated
   as *external* rather than refused with a reason — a specific error would
   confirm the IBAN belongs to NeoBank. Only the caller's own accounts get a
   descriptive message.

Money that repeats goes through `server/services/standingOrders.ts`, which
calls `executeTransfer` like any other payment — the locking and balancing
rules are identical. `nextDueDate` anchors to the *previous due date*, not to
`now`, so a late run never drifts the schedule later.

Run `npm run db:verify` after touching the ledger or the seeder. It re-derives
eight invariants straight from SQL, independently of the code that wrote the
rows.

### Serialization conflicts

Under `SERIALIZABLE`, PostgreSQL aborts transactions that race. That is not a
business error — `withSerializableRetry` replays with jittered backoff.

Prisma does **not** put the SQLSTATE on `error.code` for raw queries: a failed
`$queryRaw` surfaces as `P2010` with the real `40001` only in the message.
Matching on the code alone silently disables every retry. `isRetryableConflict`
handles both shapes and is pinned by `tests/retry.test.ts` — extend it there if
you meet a new error shape.

## Server code

### Endpoints stay thin

An endpoint does four things: validate input, resolve the caller, call a
service, shape the response.

```ts
export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  const input = parseOrThrow(transferSchema, await readBody(event))
  const transfer = await executeTransfer({ userId: user.id, ...input })

  return serializeBigInt({ transfer })
})
```

- **No business logic in handlers.** Multi-step work with a transaction belongs
  in `server/services/`.
- **No `prisma.$transaction` in an endpoint.** That's a service.
- **Scope by owner.** `prisma.account.findFirst({ where: { id, userId } })` —
  never `findUnique({ where: { id } })` followed by a manual ownership check. A
  foreign id should read as 404.
- **Validate with Zod.** Add the schema to `server/utils/validation.ts` and call
  `parseOrThrow`, which turns failures into a 422 whose `data.errors` maps
  field → message. That is the shape the forms render.
- **Path parameters are user input too.** `requireUuidParam(getRouterParam(...))`
  — passing a raw param to Prisma surfaces a driver error as a 500 instead of a
  clean 404.
- **Query strings get a schema too.** The admin list endpoints previously cast a
  raw string into a Prisma enum filter, so `?status=BOGUS` returned a 500.

### Rate limiting

Anything expensive or abusable calls `enforceRateLimit(event, ...)` *before* the
work, not after. Sign-in is limited per IP **and** per email so a spray across
many accounts is capped without letting one attacker lock a victim out. Call
`clearRateLimit` on success so honest users are never penalized.

The limiter is process memory: behind multiple replicas each process keeps its
own window. A shared store would be needed to make the limit global.

### Services

One use case per service, verb-named, in `server/services/<domain>.ts`. Domain
errors are typed (`TransferError` carries its own status code) so the endpoint
can translate them; bugs propagate.

Side effects are explicit. The service that saves also writes the audit entry,
in the same transaction — pass the transaction client to `recordAudit`, so the
log commits or rolls back with the thing it describes.

## Frontend

### SSR and authentication

Protected pages must forward the session cookie:

```ts
const { data } = await useFetch('/api/dashboard', { headers: useApiHeaders() })
```

During SSR, `useFetch` opens a fresh internal request carrying none of the
browser's cookies. Without this the page renders as signed-out and guarded
routes bounce to `/login`.

**Never patch `globalThis.$fetch` to do this automatically.** It is shared by
every concurrent SSR render, so pinning one visitor's cookie leaks their session
into other users' responses. This was tried and reverted; keep it per-request.

### Forms and feedback

Use the shared pieces rather than re-implementing them per page:

- `useFormErrors()` owns `submitting`, `errors` and a `submit(fn)` wrapper that
  maps a rejection onto field errors. Do not hand-roll the
  `(error as { data?: ... }).data?.data` cast — `extractApiError` does it.
- `<UiField>` renders the label, wires `aria-describedby` to the error and
  gives the control an id. Every input belongs in one.
- `useToast()` for the outcome of a mutation. Every successful create, update or
  delete says so; failures surface the server's message.
- `<ConfirmDialog>` before anything destructive, and the description must state
  the consequence ("signed out of every device", "cards will be blocked") rather
  than asking "are you sure?".
- `<SkeletonRows>` while data loads, `<PageNumbers>` for paged lists,
  `<EmptyState>` when a list is empty — with an action when one makes sense.

Counterparty naming goes through `useCounterparty()`. Three pages previously had
their own version and the same transfer showed a different name on each.

### Accessibility

Non-negotiable, and cheap if you use the components above:

- Never remove the global `:focus-visible` outline.
- Icons and decorative glyphs are `aria-hidden="true"`; if the icon carries
  meaning, add a `.sr-only` text equivalent.
- Error alerts get `role="alert"`; wide tables get a `<caption>`, `scope` on
  headers, and a `tabindex="0"` scroll region.
- Use `100dvh`, never `100vh` — mobile browser chrome overflows the latter.

### Icons and charts

`<AppIcon name="…">` renders an inline SVG from the map in `app/utils/icons.ts` — no
emoji anywhere in the UI, since they render differently per platform. Add a path
to that map rather than importing an icon package. The charts in
`app/components/chart/` draw straight from minor-unit strings, are labelled and
have a table view; there is no chart library.

### Styling

Hand-written CSS in `app/assets/css/main.css` — no Tailwind, no UI framework.

- **Use the tokens.** `var(--brand)`, `var(--s-4)`, `var(--t-14)`,
  `var(--display)`, `var(--normal)` — never raw hex, px or ms. Spacing is a 4px
  scale and type is a named scale; ad-hoc values like `13px` or `0.87rem` drift.
- **Weights are 400/500/600/700 only** . Intermediate values like
  650 silently round unless the variable font happens to load.
- **The look**: black and near-white with one green, square corners, sheets with a
  2px rule on top. Only things that are round in life stay round: the bank card,
  switch, slider, spinner. Unbounded is for titles and the one main amount of a
  screen (`.display`); everything else is Instrument Sans.
- Both themes plus a manual `[data-theme]` override are defined; a hard-coded
  colour breaks at least one of them.
- **Use the existing controls** in `app/components/ui/` (`<UiButton>`,
  `<UiInput>`, `<UiSelect>`, `<UiDialog>`, ...) and the shared classes before
  writing new ones: `.panel`, `.form`, `.cols`, `.stack`, `.table`, `.facts`.
- **Component-specific styles go in `<style scoped>`.** Only genuinely shared
  utilities belong in `main.css`.
- Extract a component when the same markup appears **3+ times** or carries
  non-trivial logic. Don't extract on impulse.

### Formatting

All display formatting goes through `useFormat()` — `money`, `signedMoney`,
`date`, `relative`, `iban`, `maskIban`. Don't hand-roll `Intl` calls in a
component; amounts arrive as strings and must be converted in one place.

## Database

Schema changes go through Prisma migrations — never edit a committed migration.

```bash
npm run db:migrate    # create + apply
npm run db:deploy     # apply only (production, and the container entrypoint)
```

The seed (`prisma/seed.ts`) runs on **every** container boot, so it must stay
idempotent: upsert on natural keys, and guard history generation behind an
existence check. It uses a seeded PRNG — demo data must be identical on every
machine, so `Math.random()` and `Date.now()` are out for anything persisted.

History is **collected first and booked in date order**. Writing events as they
are generated stamps `balanceAfterCents` in category order rather than
chronological order, so statements show a running balance that contradicts the
dates beside it. `npm run db:verify` catches exactly this.

## Testing

```bash
npm test          # unit and integration tests
npm run db:verify # reconcile the ledger from SQL
```

- Unit tests for pure logic (`money`, `iban`, `validation`, rate limiting,
  retry detection).
- Integration tests for the ledger, against real PostgreSQL — the locking and
  isolation guarantees cannot be reproduced with a mock. They skip themselves
  when `DATABASE_URL` is unset.
- Open test accounts at zero and fund them through `executeDeposit`, so
  balances stay reconcilable against entries.

Any change to `server/services/transfers.ts` needs a test proving the invariant
it touches still holds.

## Notifications and categories

`categorize(title, type)` assigns a spending category inside the write
transaction — keyword rules, no network call, auditable. An INTERNAL transfer is
always `TRANSFER`, never spending, or moving money to your own savings would
show up as an expense.

`notify(tx, …)` takes the transaction client for the same reason `recordAudit`
does: a customer must never be told about a transfer that was rolled back.
`checkLowBalance` fires only on the *crossing* — comparing the pre- and
post-transaction balances — so a persistently low account is not a notification
firehose.

## Docker

Everything lives in `.tools/docker/`:

| File                      | Purpose                                            |
| ------------------------- | -------------------------------------------------- |
| `Dockerfile`              | Production, four stages, runtime carries no source |
| `Dockerfile.dev`          | Development, source bind-mounted                   |
| `docker-compose.yml`      | Dev stack with hot reload                          |
| `docker-compose.prod.yml` | Production-like stack                              |
| `entrypoint.sh`           | Wait for DB → migrate → seed → start               |

The production runtime deliberately installs only `prisma`, `@prisma/client`,
`tsx` and `argon2` rather than the app's dependency tree — Nitro inlines
everything else into `.output`. Do **not** prune packages from that install to
save space: `effect` looks like test tooling but is a real runtime dependency of
`@prisma/config`, and removing it breaks `migrate deploy` at container start.

## Checklist before finishing

- [ ] `npm run lint` and `npm run typecheck` pass.
- [ ] `npm test` passes, including integration tests against a real database.
- [ ] `npm run db:verify` reconciles if the ledger or seeder was touched.
- [ ] Money stayed `BigInt`; responses went through `serializeBigInt`.
- [ ] Queries are scoped by `userId`; admin endpoints call `requireRole`.
- [ ] New protected page passes `useApiHeaders()` to `useFetch`.
- [ ] Mutations show a toast; destructive ones ask first via `<ConfirmDialog>`.
- [ ] Inputs sit in `<UiField>`; icons are `aria-hidden`.
- [ ] Colours and spacing come from tokens, not literals.
- [ ] Every new text is in `en.ts` and `pl.ts` under the same key.
- [ ] Integration tests that create accounts also delete their transfers — the
      FK is SetNull, so orphaned transfers break `db:verify` for everyone.
- [ ] Pagination goes through `paginate()`; list endpoints clamp out-of-range pages.
- [ ] Any endpoint feeding `<TransactionRow>` includes `sourceAccount` and
      `destinationAccount`, or the counterparty renders as a generic placeholder.

<!-- standard:start -->
## Shared rules

The same in every repository of the owner. Their source is `standard/` in [dawidolko/dawidolko](https://github.com/dawidolko/dawidolko/tree/main/standard).

- Code, file names, commits and docs are in English. Visible texts live in the language files, with the same keys in every language, where the project has them.
- A source file opens with one block comment that says what it is for. No other comments unless the reason cannot be read from the code, and then as a block.
- Never invent a number, a review, a client or a source. An unknown value stays empty.
- Never commit a secret. Keys come from the environment.
- A change that a user can see updates `README.md`, `CHANGELOG.md` and the docs in the same commit.
- Interface: WCAG 2.2 AA, no sideways scroll at 320 px, reduced motion respected. Look at real pictures before calling it done (skill `ui-review`).
- Commits are short, in the imperative, and carry no trailers of tools.
- Skills for this repository: `release`, `repo-standard`, `ui-review`.
<!-- standard:end -->
