/* Elixir transfer times, English. */
import type { PageContent } from '~~/shared/pageContent'

export default {
  title: 'Elixir transfer times: when money arrives | NeoBank',
  description: 'When does a Polish bank transfer arrive? Three Elixir sessions on working days, a calculator with public holidays, Express Elixir and SORBNET compared.',
  h1: 'When will a bank transfer in Poland arrive?',
  lead: 'Choose the day and the hour you send it. The calculator knows weekends and Polish public holidays.',
  blocks: [
    { h2: 'Three sessions on a working day' },
    { p: 'Banks in Poland exchange ordinary transfers in złoty through Elixir, a system run by the clearing house KIR. It does not work all the time. On each working day there are three rounds: your bank sends a file with transfers, KIR settles it, and the other bank receives the money.' },
    { table: { caption: 'Elixir sessions on working days, approximate hours', head: ['Session', 'Files accepted until', 'Money reaches the other bank'], rows: [['First', '9:30', '10:30 to 11:00'], ['Second', '13:30', '14:30 to 15:00'], ['Third', '16:00', '17:00 to 17:30']] } },
    { note: 'Your bank stops taking transfers for a session earlier than KIR does, often by an hour or more. The exact times are in the table of hours on your bank\'s website.' },
    { h2: 'Examples' },
    { ul: ['**Tuesday, 8:00.** The transfer catches the first session and arrives before noon.', '**Tuesday, 18:00.** The sessions are over. It leaves with the first one on Wednesday.', '**Friday, 20:00.** Nothing happens at the weekend. Expect it on Monday around 11.', '**The last working day of the year.** There are only two sessions, so send it in the morning.'] },
    { h2: 'When you cannot wait' },
    { table: { caption: 'Ways to send złoty between banks', head: ['Way', 'When it works', 'How fast', 'Good to know'], rows: [['Elixir', 'Working days, three sessions', 'The same or the next working day', 'Usually free in online banking'], ['Express Elixir', 'Day and night, all week', 'Usually within seconds', 'Up to 100 000 PLN in the system; banks may set less and charge for it'], ['SORBNET', 'Working days', 'The same day', 'For large or urgent sums, usually with a higher fee'], ['Transfer inside one bank', 'Day and night in most banks', 'At once', 'No clearing house is needed']] } },
    { h2: 'Why it sometimes takes longer' },
    { p: 'The other bank has to post the money on the account, and each does it at its own pace. A transfer can also be stopped for a security check. If it has not arrived by the end of the next working day, ask your bank to confirm that it was sent.' },
    { shot: 'standing', alt: 'Standing orders in the NeoBank demo with dates of the next payments', caption: 'Rent and other fixed payments are easier with a standing order set a day early.' },
  ],
  faq: [
    { q: 'Do transfers arrive on Saturday?', a: 'An ordinary Elixir transfer does not. Express Elixir and transfers inside one bank work at weekends too.' },
    { q: 'Does Christmas Eve count as a working day?', a: 'No. Since 2025 it is a public holiday in Poland, and the calculator treats it that way.' },
    { q: 'Are these times exact?', a: 'They are approximate session times published for the system. Your bank and the recipient\'s bank have their own hours, so treat the result as an estimate.' },
  ],
  related: ['account', 'iban', 'ledger'],
  action: { title: 'Transfers in the demo arrive at once', text: 'Send one from Anna to Piotr and look at both accounts.', button: 'Open the demo' },
} satisfies PageContent
