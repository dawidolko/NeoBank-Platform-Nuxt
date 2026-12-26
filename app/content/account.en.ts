/* Polish account number checker, English. */
import { POLISH_BANKS } from '~~/shared/polishAccount'
import type { PageContent } from '~~/shared/pageContent'

export default {
  title: 'Polish bank account number checker (NRB) | NeoBank',
  description: 'Check a Polish account number: 26 digits, check digits and the bank behind it. Learn what each part means. Works in your browser, nothing is sent.',
  h1: 'Polish bank account number checker',
  lead: 'Type or paste 26 digits to see whether the number is correct and which bank it belongs to.',
  blocks: [
    { h2: 'What the 26 digits mean' },
    { table: { caption: 'Parts of a Polish account number (NRB)', head: ['Digits', 'Meaning', 'Example'], rows: [['1 to 2', 'Check digits, calculated from all the others', '61'], ['3 to 6', 'The bank', '1090'], ['7 to 9', 'The branch', '101'], ['10', 'Check digit of the bank and branch code', '4'], ['11 to 26', 'The customer\'s account, numbered by the bank', '0000 0712 1981 2874']] } },
    { p: 'Put PL in front and the same number becomes an international one. Any other country can be checked with the [IBAN checker](iban).' },
    { h2: 'Bank codes' },
    { p: 'The third to sixth digit tell you the bank. These are the ones people meet most often:' },
    { table: { caption: 'Codes of selected banks in Poland', head: ['Code', 'Bank'], rows: Object.entries(POLISH_BANKS).map(([code, bank]) => [code, bank]) } },
    { note: 'The list is not complete. The full and current register is kept by the National Bank of Poland under the name EWIB. Santander Bank Polska became Erste Bank Polska in April 2026 and the account numbers stayed the same.' },
    { shot: 'recipients', alt: 'Saved recipients in the NeoBank demo with account numbers and bank names', caption: 'The demo recognises the bank in the same way when you save a recipient.' },
    { h2: 'When a number is rejected' },
    { ul: ['**Too few or too many digits.** Count the groups: two digits and then six groups of four.', '**Check digits do not match.** Most often one digit is wrong or two neighbours are swapped. Compare the number with the source.', '**An old number.** Numbers printed years ago may belong to a bank that has since changed its name or joined another.'] },
  ],
  faq: [
    { q: 'Can I find out who owns the account?', a: 'No. The number says which bank it is, never whose account it is.' },
    { q: 'Does a correct number mean the account exists?', a: 'No. It means only that the digits fit each other. A closed account still has a correct number.' },
    { q: 'What happens if I send money to a wrong but correct number?', a: 'The transfer goes to whoever has that account. Tell your bank at once: it can contact the recipient and ask for the money back, and the law gives you help if they refuse.' },
    { q: 'Is the number stored?', a: 'No. Everything is calculated in your browser.' },
  ],
  related: ['iban', 'elixir', 'budget'],
  action: { title: 'Try it with a pretend transfer', text: 'In the demo you can send money to any correct number. Nothing leaves the site.', button: 'Open the demo' },
} satisfies PageContent
