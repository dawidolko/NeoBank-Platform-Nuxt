# Changelog

## 2026-12-23

### Added
- Savings goals with round-ups and deposit-share rules, monthly budgets, card controls with virtual cards and a demo shop, currency exchange at invented demonstration rates, payment requests and bill splits, printable statements and confirmations, a command palette.
- "Show the ledger": the entries, their sum and the running balance behind an amount.
- One-click entry as the demo customer or administrator.
- Public pages: how the ledger works, features, security, an IBAN checker and a double-entry guide, with social pictures, JSON-LD, sitemap and `llms.txt`.

### Changed
- New identity: bank green and brass, Archivo, and a living ledger in the hero.
- Phone layout with a bottom tab bar and sheets.

### Fixed
- Sideways scroll on phones, dialog hydration mismatches and off-palette chart colours.
- The home link in the phone header keeps its accessible name below 380 px.
- The toast close button has a touch-sized target; the administrator transfer filters are labelled.

### Upgrading
- Three additive Prisma migrations run on start through `prisma migrate deploy`. Present users, accounts, transfers and entries are left unchanged.
- Demo goals, budgets and requests appear only if the seed runs (`SEED_ON_BOOT=true`). Without it the new pages start with empty states.
