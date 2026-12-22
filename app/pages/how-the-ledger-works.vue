<!-- Interactive explanation of the double-entry ledger with two toy accounts. -->
<script setup lang="ts">
definePageMeta({ layout: 'public' })

const faqs = [
  { q: 'Why two entries for one payment?', a: 'Because money is never created by moving it. A debit on one account and an equal credit on another sum to zero, so a mistake shows up as a total that is not zero.' },
  { q: 'Is the balance stored or calculated?', a: 'Both. NeoBank keeps the balance on the account for speed and writes it in the same transaction as the entry. A separate check re-derives every balance from the entries.' },
  { q: 'What happens when two payments arrive at once?', a: 'Both accounts are locked in the same order before any balance is read, inside a serializable transaction. If the database still has to abort one, it is replayed.' },
  { q: 'How does currency exchange stay balanced?', a: 'It is booked as two transfers against the bank exchange position: the customer pays in one currency and is paid in the other, and each currency sums to zero on its own.' },
]

usePublicSeo({
  path: '/how-the-ledger-works',
  title: 'How a double-entry ledger works | NeoBank',
  description: 'Move pretend money between two accounts and watch the debit and credit entries appear, always summing to zero. With locking and exchange explained.',
  image: 'ledger',
  crumb: 'How the ledger works',
  faqs,
})

interface Entry { n: number; account: 'Anna' | 'Piotr'; cents: number; after: number }

const balances = reactive({ Anna: 20000, Piotr: 5000 })
const entries = ref<Entry[]>([])
const amount = ref(25)
const from = ref<'Anna' | 'Piotr'>('Anna')
const message = ref('')

const format = (cents: number) => (cents / 100).toLocaleString('en-GB', { minimumFractionDigits: 2 })
const sum = computed(() => entries.value.reduce((total, entry) => total + entry.cents, 0))

function send() {
  const cents = Math.round(amount.value * 100)
  const to = from.value === 'Anna' ? 'Piotr' : 'Anna'

  if (!(cents > 0)) message.value = 'Enter an amount above zero.'
  else if (cents > balances[from.value]) message.value = `Refused: ${from.value} does not have that much. Nothing was written.`
  else {
    balances[from.value] -= cents
    balances[to] += cents
    const n = entries.value.length / 2 + 1
    entries.value = [
      { n, account: from.value, cents: -cents, after: balances[from.value] },
      { n, account: to, cents, after: balances[to] },
      ...entries.value,
    ]
    message.value = `Booked: one debit and one credit of ${format(cents)} zł.`
  }
}
</script>

<template>
  <div>
    <header class="page-hero vault">
      <div class="container">
        <nav class="crumbs" aria-label="Breadcrumb"><NuxtLink to="/">NeoBank</NuxtLink><span aria-hidden="true">/</span><span>How the ledger works</span></nav>
        <h1>How a double-entry ledger works</h1>
        <p>Every złoty has two sides: it leaves one account and arrives at another. Try it, then read what keeps it true.</p>
      </div>
    </header>

    <div class="container prose">
      <section class="card toy" aria-label="Try a transfer">
        <div class="accounts">
          <p v-for="(balance, name) in balances" :key="name"><span>{{ name }}</span><strong class="money">{{ format(balance) }} zł</strong></p>
        </div>
        <form class="send" @submit.prevent="send">
          <label>From
            <select v-model="from" class="select"><option>Anna</option><option>Piotr</option></select>
          </label>
          <label>Amount in zł
            <input v-model.number="amount" class="input" type="number" min="0.01" step="0.01">
          </label>
          <button class="btn" type="submit">Send</button>
        </form>
        <p class="small" role="status">{{ message || 'No entries yet. Send something.' }}</p>
        <table v-if="entries.length" class="table">
          <caption class="visually-hidden">Entries written so far</caption>
          <thead><tr><th scope="col">Transfer</th><th scope="col">Account</th><th scope="col" class="align-right">Entry</th><th scope="col" class="align-right">Balance after</th></tr></thead>
          <tbody>
            <tr v-for="(entry, index) in entries" :key="index">
              <td>{{ entry.n }}</td><td>{{ entry.account }}</td>
              <td class="align-right money" :class="entry.cents > 0 ? 'amount-positive' : ''">{{ entry.cents > 0 ? '+' : '−' }}{{ format(Math.abs(entry.cents)) }}</td>
              <td class="align-right money">{{ format(entry.after) }}</td>
            </tr>
          </tbody>
        </table>
        <p class="total">Sum of all entries <strong class="money total-rule">{{ format(sum) }} zł</strong></p>
      </section>

      <h2>The four rules</h2>
      <ul>
        <li><strong>A balance equals the sum of its entries.</strong> The balance is never changed without writing the entry in the same transaction.</li>
        <li><strong>A transfer inside the bank writes two entries that sum to zero.</strong> A payment to another bank writes one; the other side is booked there.</li>
        <li><strong>Lock first, then read.</strong> Both accounts are locked in a fixed order, and funds are checked against the locked balance.</li>
        <li><strong>Money is a whole number.</strong> Every amount is stored in grosze or cents, never as a decimal fraction.</li>
      </ul>

      <h2>Currency exchange in four entries</h2>
      <p>430.00 PLN becomes 100.00 EUR at the demonstration rate. No ledger line ever changes currency:</p>
      <pre tabindex="0"><code>PLN  your PLN account       −430.00
PLN  bank's PLN position    +430.00   sum 0.00
EUR  bank's EUR position    −100.00
EUR  your EUR account       +100.00   sum 0.00</code></pre>

      <h2>See it in the running bank</h2>
      <p>In the signed-in demo, any underlined amount opens the exact entries behind it.</p>
      <DemoButtons />

      <h2>Questions</h2>
      <div class="faq">
        <details v-for="faq in faqs" :key="faq.q"><summary>{{ faq.q }}</summary><p>{{ faq.a }}</p></details>
      </div>
      <p>For the code behind this, read the <NuxtLink to="/guide/double-entry-bookkeeping">bookkeeping guide for programmers</NuxtLink>.</p>
    </div>
  </div>
</template>

<style scoped>
.toy { display: flex; flex-direction: column; gap: var(--space-4); overflow-x: auto; }
.accounts { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-3); }
.accounts p { display: flex; flex-direction: column; padding: var(--space-3); border-top: 2px solid var(--brass-deep); background: var(--surface-muted); }
.accounts strong { font-size: clamp(1.2rem, 5vw, 2rem); }
.send { display: flex; flex-wrap: wrap; gap: var(--space-3); align-items: flex-end; }
.send label { flex: 1; min-width: 120px; font-size: var(--text-sm); }
.total { display: flex; justify-content: flex-end; align-items: baseline; flex-wrap: wrap; gap: var(--space-3); }
.total strong { font-size: var(--text-2xl); }
.toy .table th, .toy .table td { padding: var(--space-2); }
</style>
