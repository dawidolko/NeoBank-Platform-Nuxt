# Changelog

## 2.1.2, 2026-12-26

New pictures for shared links.

- Every shared page has a new picture: the page itself above a band with the logo, the name and the address.

## 2.1.1, 2026-12-25

### Changed
- The home page opens with the app itself on a phone held in one hand, up to the edge of the window. The photo of a coffee machine is gone.
- The tile about splitting a bill shows a shared table instead of coffee.

### Fixed
- On the narrowest phones the name in the header no longer touches the button beside it.

## 2.1.0, 2026-12-24

### Added
- Search in the transactions also finds the other person by name, an own account by name and an exact amount such as 229,88.
- An unknown account number pasted into the recipient search can be paid at once. The number is checked while it is typed.
- The transfer shows its three steps by name, a finished step can be opened again, and a summary stays beside the form.
- The situations on the home page open the demo on that very screen.

### Changed
- Look: black and near-white with one green, square corners, Unbounded for titles and the main amount, real photos on the home page. Rounded grey cards, pastel circles, middle dots and centred blocks are gone.
- The transaction list is a dense table on wide screens, with category, account, time, amount and the balance after each payment, and a heading that stays in view for every day.
- The balance chart moves in steps, because a balance stays the same until something is booked.
- The demo history has believable prices: each shop has its own range and subscriptions cost the same every month. This shows after a fresh seed; an existing history is left alone.

### Fixed
- The round accessibility button no longer sits on top of the page on windows between 1080 and 1360 pixels wide.

## 2.0.0, 2026-12-24

### Security
- The public demo administrator is read-only. The server refuses every write before it reaches a handler, and shows this account only the seeded people, their transfers and events without network addresses. Before, any visitor could change roles, suspend people and read e-mails and addresses.
- A shared demo account lists only the caller's own session, and its name, phone, password and other sessions cannot be changed.
- Entry to the demo goes through `POST /api/auth/demo`; the browser code holds no password.
- Names and ids of other people's accounts no longer leave the server with a transaction.

### Added
- Polish and English in the whole app and on every public page, with Polish addresses below `/pl`.
- Polish account number checker, household budget planner, Elixir transfer times and a Nuxt and Prisma guide.
- Overview with blocks in your own order, categories you can change, six card designs, PDF statements made on the server.
- Installing the app, a page for when there is no network and a notice when a new version is ready.
- `docs/seo.md`, a sitemap built from the page list, a social picture for every page.

### Changed
- New look: white and light grey with bank green, Instrument Sans, one set of controls with every state, light grouped sidebar, a bottom bar with Send in the middle on phones, a neutral dark theme.
- Transactions are grouped by day and open in a side panel. Sending is done in steps.
- Charts are labelled, readable without colour and have a table view.

### Fixed
- A statement with more than 500 entries now adds up: totals come from the database.
- Closing an emptied goal closes its savings account as well.

### Upgrading
- Two additive migrations: card design and overview order; the mark of shared demo accounts.
- `admin@neobank.dev` can no longer change anything. For a working administrator set `SEED_ADMIN_EMAIL` to another address with its own `SEED_ADMIN_PASSWORD` and run the seed.
- Before this version visitors could give administrator access to accounts they had opened. Check the list once: `SELECT email FROM users WHERE role = 'ADMIN' AND NOT demo;`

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
