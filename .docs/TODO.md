# NeoBank: TODO

Work list for any coding agent or person. Read `AGENTS.md`, the README and the [search plan](../docs/seo.md) first. Tick a task only after lint, types, tests and `npm run db:verify` pass.

## State (2026-12-31)

Version 2.1.2, live at https://neobank.dawidolko.pl. A demo bank with invented money on a real double-entry ledger. CI runs lint, types, unit and integration tests and starts the container stack.

Progress: 71% (5 of 7 tasks of this list are done, each counts as one).

## Who can take what

| Who | Open tasks | Start with |
| --- | --- | --- |
| An agent alone | 1 | Node version of the deploy. |
| An agent, then a person reads it | 1 | npm audit. |
| Any person | 0 | nothing |
| The owner | 0 | nothing |
| The lawyer | 0 | nothing |

## Open

- [ ] **npm audit.** On 2026-12-31 the production tree has high and critical advisories in vite, cross-spawn, tar, node-forge, ws, js-yaml, zod and the Prisma command line tools. A fix exists for each; zod needs a new major version. Who: agent; review by a person.
- [ ] **Node version of the deploy.** `deploy.yml` builds on Node 20, while `package.json` asks for 22 or newer and CI and the Dockerfile use 22. Who: agent.

## Done

- [x] Double-entry ledger in minor units, serialisable transfers with locks in a fixed order, checked by `db:verify`.
- [x] Accounts, cards with limits, savings goals, budgets, currency exchange, payment requests and bill splits.
- [x] Shared demo accounts: one click to enter, a read-only administrator, no view into the sessions of others.
- [x] Argon2id, hashed sessions and rate limits on sign-in, registration and transfers.
- [x] Polish and English pages with a description each, checked by a test.
