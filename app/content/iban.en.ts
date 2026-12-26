/* IBAN checker, English. */
import { ibanLengthRows } from '~/utils/ibanTable'
import type { PageContent } from '~~/shared/pageContent'

export default {
  title: 'IBAN checker: length, country, check digits | NeoBank',
  description: 'Check an IBAN in your browser. See the country, the right length, the check digits step by step and the number in groups. Nothing is sent anywhere.',
  h1: 'IBAN checker',
  lead: 'Paste a number to see whether it is written correctly. The check runs on your device.',
  blocks: [
    { h2: 'How the check works' },
    { ol: ['The first two letters say the country, and each country has a fixed length.', 'The first four characters move to the end.', 'Every letter becomes a number: A is 10, B is 11, and so on up to Z, which is 35.', 'The long number is divided by 97. The remainder has to be exactly 1.'] },
    { p: 'The number has far more digits than a computer keeps exactly in an ordinary variable, so it is divided digit by digit:' },
    { code: 'let remainder = 0\nfor (const digit of digits) {\n  remainder = (remainder * 10 + Number(digit)) % 97\n}\n// a correct IBAN ends with remainder === 1' },
    { h2: 'What the check can and cannot tell you' },
    { ul: ['It catches every single wrong character and almost every pair of swapped neighbours.', 'It does not say whether the account exists or who owns it. Only the bank knows that.', 'For a Polish number you can also learn the name of the bank: use the [Polish account number checker](account).'] },
    { shot: 'send', alt: 'New recipient form in the NeoBank demo that recognises the bank from the number', caption: 'The same check runs in the demo when you add a recipient.' },
    { h2: 'IBAN length by country' },
    { p: 'Based on the [SWIFT IBAN Registry](https://www.swift.com/standards/data-standards/iban), the official register for the ISO 13616 standard. The register changes from time to time, so check there before you rely on it.' },
    { table: { caption: 'Number of characters in an IBAN', head: ['Country', 'Code', 'Characters'], numeric: [2], rows: ibanLengthRows('en') } },
  ],
  faq: [
    { q: 'Is my number sent anywhere?', a: 'No. The page does the arithmetic in your browser and stores nothing.' },
    { q: 'The IBAN is correct. Is it safe to pay?', a: 'Correct digits only mean there is no typing mistake. A fraudster can also have a correct number. Confirm it with the recipient in another way, for example by phone.' },
    { q: 'How long is a Polish IBAN?', a: 'It has 28 characters: PL and 26 digits. Inside Poland people usually write just the 26 digits.' },
    { q: 'What is the difference between IBAN and BIC?', a: 'IBAN is the number of one account. BIC, also called SWIFT, is the code of a bank. Transfers in euro inside SEPA usually need only the IBAN.' },
  ],
  related: ['account', 'elixir', 'ledger'],
  action: { title: 'See what happens after the check', text: 'Send a pretend transfer in the demo and look at both sides of it.', button: 'Open the demo' },
} satisfies PageContent
