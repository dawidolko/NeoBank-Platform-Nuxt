/* Ledger explanation, English. */
import type { PageContent } from '~~/shared/pageContent'

export default {
  title: 'How a bank ledger works, with a live example | NeoBank',
  description: 'Send a pretend transfer and watch the ledger write both sides. Four rules that keep balances true, and how an exchange takes four entries.',
  h1: 'How the ledger of a bank works',
  lead: 'Every payment has two sides: money leaves one account and lands on another. Change the amount, send it, and see what gets written.',
  blocks: [
    { h2: 'What just happened' },
    { p: 'The bank did not simply lower one number and raise another. It wrote two entries: a minus on Anna\'s account and the same plus on Piotr\'s. Each entry also remembers the balance after it. Together they make zero, which means that no money appeared and none was lost.' },
    { shot: 'entry', alt: 'Details of a transfer with two ledger entries that add up to zero', caption: 'In the demo, open any payment to see its entries.' },
    { h2: 'Four rules that keep it true' },
    { ol: ['**A balance is the sum of its entries.** It never changes without a new entry.', '**A transfer inside the bank writes two entries that make zero.** A payment that leaves the bank writes one here, because the other side is in the other bank\'s books.', '**Lock first, then look.** Both accounts are locked before the balance is checked, so two transfers cannot spend the same money.', '**Money is a whole number.** Amounts are kept in grosze or cents. A decimal fraction such as 0.10 cannot be stored exactly by a computer.'] },
    { h2: 'Exchange takes four entries' },
    { p: 'Adding złoty to euro makes no sense, so an exchange is written as two transfers. The bank stands in the middle with one account in each currency. Exchanging 430 PLN for 100 EUR looks like this:' },
    { table: { caption: 'Exchange of 430.00 PLN for 100.00 EUR at a demonstration rate', head: ['Account', 'PLN', 'EUR'], numeric: [1, 2], rows: [['Your PLN account', '−430.00', ''], ['The bank\'s PLN account', '+430.00', ''], ['The bank\'s EUR account', '', '−100.00'], ['Your EUR account', '', '+100.00'], ['Sum', '0.00', '0.00']] } },
    { h2: 'How to check a bank like this' },
    { p: 'Add up every entry of an account and compare the result with its balance. In the demo there is a button for that on each account page, and a separate script does it for the whole bank. If you want to build one yourself, read [double-entry bookkeeping by example](bookkeeping).' },
  ],
  faq: [
    { q: 'What if I send too much?', a: 'Nothing is written. The balance is checked while both accounts are locked, and a transfer that cannot happen leaves no half of itself behind.' },
    { q: 'Can an entry be corrected?', a: 'No. Entries are never edited or removed. A mistake is put right with a new transfer in the opposite direction, so the history stays honest.' },
    { q: 'Do real banks work this way?', a: 'The principle of double entry is the same and it is hundreds of years old. Real banks have many more kinds of accounts, settlement between banks and accounting rules set by law.' },
  ],
  related: ['bookkeeping', 'features', 'elixir'],
  action: { title: 'Open the books of the demo bank', text: 'Send a transfer as Anna and look under it.', button: 'Open the demo' },
} satisfies PageContent
