/* Features page, English. */
import type { PageContent } from '~~/shared/pageContent'

export default {
  title: 'Demo bank features: accounts, cards, goals | NeoBank',
  description: 'What the NeoBank demo can do: accounts in four currencies, transfers, card limits, savings goals, budgets, exchange, bill splitting and PDF statements.',
  h1: 'What you can do in the demo bank',
  lead: 'Each of these works from the button to the database, with money that does not exist.',
  blocks: [
    { h2: 'Accounts and transfers' },
    { p: 'Open accounts in PLN, EUR, USD and GBP. Each gets a number with correct check digits, so you can test it in the [IBAN checker](iban). A transfer takes three steps: recipient, amount, a last look. Between NeoBank customers it arrives at once.' },
    { ul: ['Saved recipients and your own accounts at the top of the list', 'The bank is recognised from the account number while you type', 'Standing orders every week or month, with pause and resume', 'A warning when a balance drops below the amount you chose'] },
    { shot: 'history', alt: 'Transactions grouped by day with filters for account, category, direction and period', caption: 'History: grouped by day, filtered with chips, exported to CSV or PDF.' },
    { h2: 'Cards' },
    { p: 'Every card has a design you can change, a limit for one payment, a limit for the day, a switch for online payments and a freeze button. Create a virtual card and try it in a pretend shop: when a limit says no, the payment is declined and nothing is booked.' },
    { shot: 'cards', alt: 'Card page with a drawn card, online payments switch and limits', caption: 'Cards: controls beside the card they belong to.' },
    { h2: 'Saving and budgets' },
    { p: 'A goal keeps its money on its own account. It can grow by itself: round up every payment to 1, 5 or 10, or put aside a share of each deposit. Budgets watch one category a month and warn you at 80% and again when the limit is passed.' },
    { shot: 'goals', alt: 'Savings goals with progress rings and automatic saving rules', caption: 'Goals: how much is there, how much is missing, which rules are on.' },
    { h2: 'Exchange, requests and split bills' },
    { p: 'Exchange money between your own accounts at fixed demonstration rates. Ask another customer for an amount, or split a bill between several people. The odd grosz is handed out, so the shares always add up to the whole bill.' },
    { h2: 'Everything on one page' },
    {
      table: {
        caption: 'Features of the NeoBank demo', head: ['Area', 'What works'],
        rows: [
          ['Accounts', 'Four currencies, renaming, closing, low balance warning'],
          ['Payments', 'Transfers, recipients, standing orders, requests, split bills'],
          ['Cards', 'Virtual cards, six designs, limits, freeze, pretend shop'],
          ['Planning', 'Spending by category, budgets, goals with rules'],
          ['Documents', 'PDF statement, CSV export, printable confirmation'],
          ['Books', 'Both sides of every payment, balance check'],
          ['Administration', 'Customers, all transfers, audit log'],
        ],
      },
    },
  ],
  faq: [
    { q: 'Which currencies are there?', a: 'Polish złoty, euro, US dollar and pound sterling. Amounts in different currencies are never added together.' },
    { q: 'Can I use it on a phone?', a: 'Yes. The phone layout has a bottom bar with sending in the middle, and the site can be installed as an app where the browser supports it.' },
    { q: 'What does the administrator see?', a: 'The demo people, their transfers and the log of what happened. Anyone can enter this account, so it may look but not change anything, and it does not show visitors who opened their own account. In your own copy of the app an administrator sees every customer and can suspend one, which signs them out at once.' },
  ],
  related: ['ledger', 'security', 'iban', 'budget'],
  action: { title: 'Try any of it now', text: 'You enter as Anna, a customer with a few months of history.', button: 'Open the demo' },
} satisfies PageContent
