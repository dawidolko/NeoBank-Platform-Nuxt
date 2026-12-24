// Home page, English.
export default {
  title: 'Banking app demo you can really use | NeoBank',
  description: 'Try a banking app demo with one click: send transfers, manage cards, split bills and see both sides of every payment. Pretend money, open source.',
  h1: 'A banking app demo where everything works',
  lead: 'Send a transfer, freeze a card, split a bill. NeoBank behaves like a bank down to its books, only the money is pretend.',
  second: 'Look as the administrator',
  enterAs: 'You enter as Anna, a customer with some history. No sign-up and no form.',
  photo: { alt: 'Two espresso cups filling up under a coffee machine', text: 'One bill, two people. Send your half below.' },
  tiles: {
    title: 'Everyday money, tried out for real',
    text: 'Pick a situation and the demo opens on that very screen. Move the pretend money as you like.',
    open: 'Open in the demo',
    list: [
      { key: 'exchange', to: '/exchange', title: 'Exchange', text: 'Four currencies, both sides booked at once', alt: 'Rate board of a currency exchange office in Warsaw' },
      { key: 'goals', to: '/goals', title: 'Goals', text: 'Round up card payments and save for a trip', alt: 'Mountains and forest seen through a car window' },
      { key: 'split', to: '/requests', title: 'Splitting a bill', text: 'Equal shares, to the last grosz', alt: 'Coffee poured by hand at a shared table' },
      { key: 'cards', to: '/cards', title: 'Cards', text: 'A new sofa, within your limit', alt: 'A velvet cushion on a yellow sofa by the window' },
      { key: 'standing', to: '/standing-orders', title: 'Standing orders', text: 'Rent goes out by itself, every month', alt: 'Desk organiser with a calendar and coins' },
      { key: 'budgets', to: '/budgets', title: 'Budgets', text: 'A warning at 80% of the limit, not after it', alt: 'Evening motorway seen from behind the wheel' },
    ],
  },
  overview: {
    title: 'One screen for the whole month',
    text: 'Balance over 30 days, latest payments, budgets and what is due next. Put the blocks in your own order and hide the rest.',
    alt: 'NeoBank overview with the balance chart, accounts, latest transactions and spending by category',
  },
  cards: {
    title: 'Six cards, your limits',
    text: 'Pick a design, then set a limit for one payment and for the day, a switch for online payments and a freeze button. The very next payment obeys.',
  },
  spending: {
    title: 'See where the money goes',
    text: 'Every payment has a category you can change. Bars are ranked and labelled, the period before is marked, and any chart turns into a table.',
    alt: 'Spending page with ranked categories and monthly columns',
  },
  phone: {
    title: 'A transfer in three steps',
    text: 'Nothing leaves before the last look. On a phone, sending sits in the middle of the bottom bar.',
    steps: [
      { title: 'Who', text: 'Pick a saved person, or paste a number. The IBAN is checked as you type.', alt: 'Choosing a recipient on a phone' },
      { title: 'How much', text: 'The balance you will be left with is worked out before you go on.', alt: 'Entering the amount and the title on a phone' },
      { title: 'Check', text: 'Everything once more on one screen, and only then the button that sends.', alt: 'Checking the transfer before sending on a phone' },
    ],
  },
  tools: { title: 'Tools without an account', text: 'Four small tools that work in your browser and send nothing anywhere.' },
  build: {
    title: 'Open source',
    text: 'NeoBank is a portfolio project by Dawid Olko. The code is public under the MIT licence.',
    rows: [['Interface', 'Nuxt 4, Vue 3, TypeScript'], ['Data', 'PostgreSQL with Prisma'], ['Money', 'Whole grosze and cents, never decimals'], ['Books', 'Double entry, checked by a separate script'], ['Languages', 'Polish and English']],
    link: 'How the app is built',
  },
  blocks: [],
  faq: [
    { q: 'Is NeoBank a real bank?', a: 'No. It is a demonstration. It holds, moves and lends no real money, its exchange rates are invented and the account numbers it gives out belong to no customer of any bank.' },
    { q: 'Do I have to register to try it?', a: 'No. One button signs you in as a demo customer, another as the administrator. You can also [open your own demo account](register) with empty history.' },
    { q: 'Can other people see what I do in the demo account?', a: 'Yes. The demo customer is shared by everyone, so do not type anything private there. For a space of your own, open a separate demo account.' },
    { q: 'What happens behind a transfer?', a: 'The bank writes a minus on one account and the same plus on the other in a single step. You can open those entries under any payment. More in [how the ledger works](ledger).' },
    { q: 'May I use the code?', a: 'Yes, it is open source under the MIT licence. Start with the [Nuxt and Prisma example](nuxtPrisma), which walks through the structure.' },
  ],
  related: [],
}
