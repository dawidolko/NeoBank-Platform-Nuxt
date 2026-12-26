/* Nuxt and Prisma example, English. */
import type { PageContent } from '~~/shared/pageContent'

export default {
  title: 'Nuxt Prisma example: an open-source bank app | NeoBank',
  description: 'A complete Nuxt 4 and Prisma example with PostgreSQL: folder structure, a thin endpoint, one place that moves money, sessions, tests and how to run it.',
  h1: 'Nuxt and Prisma example: a whole bank app',
  lead: 'Most examples stop at a list of notes. This one has sign-in, roles, transactions, scheduled jobs, PDF files and tests, and all of its code is public.',
  blocks: [
    { h2: 'What is in it' },
    { table: { caption: 'Parts of the project', head: ['Folder', 'What lives there'], rows: [['`app/`', 'Pages, components and the two language files'], ['`server/api/`', 'Endpoints: check who asks, check the input, call a service'], ['`server/services/`', 'Rules of the bank, such as transfers, cards and budgets'], ['`shared/`', 'Code used on both sides, for example the IBAN check'], ['`prisma/`', 'Database schema, migrations and demo data'], ['`tests/`', 'Unit tests and integration tests on a real PostgreSQL']] } },
    { shot: 'admin', alt: 'Administrator page of the NeoBank demo with totals and latest transfers', caption: 'The administrator view reads the same tables as the customer view.' },
    { h2: 'A thin endpoint' },
    { p: 'An endpoint should be boring. It asks who is calling, checks the input with zod and leaves the work to a service:' },
    { code: "export default defineEventHandler(async (event) => {\n  const user = requireUser(event)\n  const input = parseOrThrow(transferSchema, await readBody(event))\n\n  const transfer = await executeTransfer({ userId: user.id, ...input })\n  return serializeBigInt({ transfer })\n})" },
    { h2: 'Five things worth copying' },
    { ol: ['**BigInt does not fit in JSON.** Turn it into text in one helper, on the way out.', '**One place moves money.** Everything else calls it, so the rules cannot be skipped. The reasons are in [double-entry bookkeeping by example](bookkeeping).', '**Pass the cookie on during server rendering.** The first render asks the API from the server, and without the cookie it looks like a stranger.', '**Always filter by owner.** `findFirst({ where: { id, userId } })` answers "not found" for somebody else\'s record.', '**Test against a real database.** Locks and isolation levels cannot be imitated with a mock.'] },
    { h2: 'Run it on your computer' },
    { p: 'You need Node 22 and PostgreSQL. The [README](https://github.com/dawidolko/NeoBank-Platform-Nuxt#readme) has the details, including the environment variables.' },
    { code: 'git clone https://github.com/dawidolko/NeoBank-Platform-Nuxt\ncd NeoBank-Platform-Nuxt\nnpm ci\nnpm run db:deploy   # create the tables\nnpm run db:seed     # demo customers and history\nnpm run dev' },
    { h2: 'Why no component library' },
    { p: 'The buttons, fields, lists and calendar are written in the project. A banking screen needs a few controls that behave the same everywhere, and this way there are no styles to fight with and little code to download.' },
  ],
  faq: [
    { q: 'Which versions does it use?', a: 'Nuxt 4, Vue 3, Prisma 6 and TypeScript in strict mode, on Node 22.' },
    { q: 'Can I use it in my own project?', a: 'Yes, under the MIT licence. Keep in mind that it is a demonstration: a real financial service needs much more, as the [security page](security) says.' },
    { q: 'Does it work without Docker?', a: 'Yes. Any PostgreSQL you can connect to is enough.' },
  ],
  related: ['bookkeeping', 'ledger', 'security'],
  action: { title: 'Read the code', text: 'Everything described here is in the public repository.', button: 'Open GitHub', to: 'https://github.com/dawidolko/NeoBank-Platform-Nuxt' },
} satisfies PageContent
