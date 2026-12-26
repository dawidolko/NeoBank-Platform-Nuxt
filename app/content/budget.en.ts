/* Household budget planner, English. */
import type { PageContent } from '~~/shared/pageContent'

export default {
  title: 'Household budget planner for one month, free | NeoBank',
  description: 'Fill in a month and see what is left, how it splits into needs, wants and savings, and how that compares with 50/30/20. Free, private, with CSV export.',
  h1: 'Household budget planner',
  lead: 'Type in one month of income and spending. The result changes as you write, and your figures stay in this browser.',
  blocks: [
    { h2: 'How to plan a month' },
    { ol: ['Write down everything that comes in after tax.', 'Start with what you cannot skip: home, bills, food, getting to work, loans.', 'Add what makes life pleasant: going out, shopping, trips.', 'Put savings in as a cost at the start of the month, not as what happens to be left.', 'Divide yearly costs, such as car insurance, by twelve and add them to a monthly row.'] },
    { h2: 'The 50/30/20 split' },
    { p: 'It is a simple guide: about half of the income for needs, up to 30% for wants and 20% for savings. It is a starting point, not a rule. With a high rent, needs can easily take 60% or more, and that does not mean you are doing it wrong.' },
    { table: { caption: 'The split for three incomes, in PLN a month', head: ['Income', 'Needs, 50%', 'Wants, 30%', 'Savings, 20%'], numeric: [1, 2, 3], rows: [['5 000', '2 500', '1 500', '1 000'], ['8 000', '4 000', '2 400', '1 600'], ['12 000', '6 000', '3 600', '2 400']] } },
    { h2: 'Keeping to the plan' },
    { p: 'A plan works when you look at it during the month. In the NeoBank demo a budget is set for one category, each card payment counts towards it, and a mark on the bar shows how much of the month has passed. If the bar is ahead of the mark, the money will run out early.' },
    { shot: 'budgets', alt: 'Monthly budgets in the NeoBank demo with bars and a mark for the passing month', caption: 'Budgets in the demo: how much is left and whether you are ahead of the month.' },
  ],
  faq: [
    { q: 'Where are my figures kept?', a: 'Only in this browser. They are not sent to any server, and clearing the browser data removes them.' },
    { q: 'What should I do with money that is left?', a: 'Decide before the month starts. Many people first build a reserve for three to six months of needs, and only then think about longer goals. This is general information, not financial advice.' },
    { q: 'Can I open the result in a spreadsheet?', a: 'Yes. The CSV button saves a file that opens in Excel, LibreOffice and Google Sheets.' },
  ],
  related: ['features', 'account', 'elixir'],
  action: { title: 'Watch a budget at work', text: 'The demo has ready budgets and payments that count towards them.', button: 'Open the demo' },
} satisfies PageContent
