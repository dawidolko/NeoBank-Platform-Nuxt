/* Security page, English. */
import type { PageContent } from '~~/shared/pageContent'

export default {
  title: 'Security of a demo bank, and what is missing | NeoBank',
  description: 'How the NeoBank demo protects sign-in, data and money: Argon2id, hashed sessions, rate limits, locked transfers. And what a real bank adds on top.',
  h1: 'How the demo bank is protected',
  lead: 'There is no real money here. The code is still written as if there were, and this page also lists what it lacks.',
  blocks: [
    { h2: 'Signing in' },
    { ul: ['Passwords are stored only as Argon2id hashes.', 'The session cookie cannot be read by scripts, and the database keeps only a SHA-256 digest of it.', 'Sign-in attempts are limited per address and per email.', 'Changing the password signs out every other device.'] },
    { shot: 'devices', alt: 'List of signed-in devices with a button that signs out the others', caption: 'Profile: devices that are signed in, and one button to sign out the rest.' },
    { h2: 'Your data' },
    { ul: ['The demo accounts are shared, so each visitor sees only their own visit there, and nobody can change their password.', 'The demo administrator can look but not change anything, and does not see people who opened their own account.', 'Every question to the database is limited to the signed-in customer. The address of someone else\'s account answers "not found".', 'In the ledger view you see your own balances. Other people\'s balances are left out.', 'The site loads nothing from other companies and has no trackers. Fonts come from this server.', 'A content security policy stops the browser from sending data to another address.'] },
    { h2: 'Money' },
    { ul: ['Only one part of the code may change a balance, always together with an entry in the ledger.', 'Both accounts are locked before the balance is checked, so two transfers cannot spend the same money.', 'Card limits are checked inside the payment itself.', 'A separate script adds up the whole ledger and compares it with the balances.'] },
    { h2: 'What a real bank adds' },
    {
      table: {
        caption: 'The demo compared with a real bank', head: ['Area', 'NeoBank demo', 'A real bank'],
        rows: [
          ['Sign-in', 'Password', 'Password and a second factor'],
          ['Identity', 'None, any name works', 'Checked by law before an account is opened'],
          ['Payments', 'Only inside the demo', 'Elixir, SEPA and card networks'],
          ['Watching for fraud', 'Rate limits only', 'Monitoring day and night'],
          ['Deposits', 'Pretend', 'Protected by a guarantee fund'],
        ],
      },
    },
    { note: 'The password of the demo customer is public on purpose. Never type a password here that you use anywhere else.' },
  ],
  faq: [
    { q: 'Can I lose money here?', a: 'No. The demo has no connection to any bank, card network or payment system.' },
    { q: 'What do you store about me?', a: 'Only what you type when you open a demo account and what you do in it. The signed-in address and device are kept so that you can see and end your sessions.' },
  ],
  related: ['ledger', 'nuxtPrisma', 'features'],
  action: { title: 'Look at it from the inside', text: 'Enter the demo, or open your own account to end sessions and change a password.', button: 'Open the demo' },
} satisfies PageContent
