/* Double-entry bookkeeping by example, English. */
import type { PageContent } from '~~/shared/pageContent'

export default {
  title: 'Double-entry bookkeeping example with SQL | NeoBank',
  description: 'A double-entry bookkeeping example you can follow: accounts, entries, a table in PostgreSQL, safe transfers and the query that proves balances are right.',
  h1: 'Double-entry bookkeeping by example',
  lead: 'Increasing a number in a balance column is not bookkeeping. Here is a small example on paper, and then the same thing in a database.',
  blocks: [
    { h2: 'An example on paper' },
    { p: 'Anna pays Piotr 84.50 for dinner and then receives a salary of 5 000. Each event is written on two accounts, once with a minus and once with a plus:' },
    { table: { caption: 'Three accounts, two events, four entries', head: ['Event', 'Account', 'Amount', 'Balance after'], numeric: [2, 3], rows: [['Dinner', 'Anna', '−84.50', '4 735.85'], ['Dinner', 'Piotr', '+84.50', '1 338.50'], ['Salary', 'Employer', '−5 000.00', '95 000.00'], ['Salary', 'Anna', '+5 000.00', '9 735.85']] } },
    { p: 'The four amounts add up to zero. If they did not, you would know at once that something is missing, and the entries would show where to look. You can play with the same thing on the [ledger page](ledger).' },
    { h2: 'The same in a database' },
    { p: 'A transfer says what was meant to happen: who, how much, why. An entry says what happened to one account. Entries are only ever added.' },
    { code: 'CREATE TABLE entries (\n  id            uuid PRIMARY KEY,\n  account_id    uuid NOT NULL REFERENCES accounts,\n  transfer_id   uuid NOT NULL REFERENCES transfers,\n  amount        bigint NOT NULL,   -- grosze, with a sign\n  balance_after bigint NOT NULL,\n  booked_at     timestamptz NOT NULL\n);' },
    { h2: 'Whole numbers only' },
    { p: 'A computer cannot store 0.1 exactly, so 0.1 + 0.2 does not give 0.3. Keep the smallest unit of the currency as an integer, read what the user typed once, and turn it into a decimal only for display. In JavaScript use `BigInt` and send it in JSON as text.' },
    { h2: 'A transfer that cannot break' },
    { p: 'Lock both accounts in the same order every time, or two opposite transfers will wait for each other forever. Read the balance only after locking.' },
    { code: 'BEGIN ISOLATION LEVEL SERIALIZABLE;\nSELECT id, balance FROM accounts\n WHERE id = ANY($1) ORDER BY id FOR UPDATE;\n-- check the balance, insert the transfer,\n-- insert both entries, update both balances\nCOMMIT;' },
    { p: 'PostgreSQL may stop a correct transaction with the code `40001`, or `40P01` for a deadlock. That is normal: try again after a short random pause.' },
    { h2: 'Prove it from outside' },
    { p: 'Write the check as plain SQL that shares nothing with the code that writes. This query should return no rows:' },
    { code: 'SELECT a.id\n  FROM accounts a\n  LEFT JOIN entries e ON e.account_id = a.id\n GROUP BY a.id, a.balance\nHAVING COALESCE(SUM(e.amount), 0) <> a.balance;' },
    { shot: 'proof', alt: 'Balance check in the NeoBank demo: sum of entries, stored balance, difference zero', caption: 'The same check for one account, one click away in the demo.' },
    { h2: 'Exchange and other banks' },
    { ul: ['An exchange is two transfers, one per currency, with the bank\'s own accounts in the middle.', 'A payment that leaves your system has only one side in your books. Larger systems add a settlement account, so that these also make zero.', 'A mistake is corrected with a new transfer. Never edit an entry.'] },
  ],
  faq: [
    { q: 'What do debit and credit mean here?', a: 'In this example the sign does the job: minus takes from an account, plus adds to it. Accountants use debit and credit, and which one increases an account depends on its kind.' },
    { q: 'Why keep the balance if it can be calculated?', a: 'For speed. Reading one number is quick, adding up thousands of entries is not. The rule is that both change in the same transaction and are compared regularly.' },
    { q: 'Where can I see complete code?', a: 'In the public repository of this project. [Nuxt and Prisma example](nuxtPrisma) shows where each part lives.' },
  ],
  related: ['ledger', 'nuxtPrisma', 'security'],
  action: { title: 'Look inside working books', text: 'Open any payment in the demo to see its entries.', button: 'Open the demo' },
} satisfies PageContent
