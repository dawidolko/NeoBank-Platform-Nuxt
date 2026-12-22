<!-- A practical guide to double-entry bookkeeping for programmers. -->
<script setup lang="ts">
definePageMeta({ layout: 'public' })

const faqs = [
  { q: 'Do I need debit and credit columns?', a: 'No. One signed integer per entry is enough, as long as the entries of one transfer must sum to zero.' },
  { q: 'Should I store the balance?', a: 'Storing it is fine if it is written in the same transaction as the entry and regularly reconciled against the sum of entries.' },
  { q: 'Which isolation level should a ledger use?', a: 'Row locks on the accounts are the minimum. NeoBank adds PostgreSQL SERIALIZABLE and retries the transactions the database aborts.' },
]

usePublicSeo({
  path: '/guide/double-entry-bookkeeping',
  title: 'Double-entry bookkeeping for programmers',
  description: 'Build a money ledger that cannot drift: schema, integer amounts, locking order, serialization retries, currency exchange and reconciliation in SQL.',
  image: 'guide',
  crumb: 'Bookkeeping guide',
  faqs,
})
</script>

<template>
  <div>
    <header class="page-hero vault">
      <div class="container">
        <nav class="crumbs" aria-label="Breadcrumb"><NuxtLink to="/">NeoBank</NuxtLink><span aria-hidden="true">/</span><span>Bookkeeping guide</span></nav>
        <h1>Double-entry bookkeeping for programmers</h1>
        <p>An UPDATE that adds to a balance is not a ledger. Here is what to build instead.</p>
      </div>
    </header>
    <article class="container prose">
      <h2>The model: transfers and entries</h2>
      <p>A transfer is the intention: who, how much, why. Entries are what happened to each account. Entries are never edited; a mistake is corrected by a new transfer.</p>
      <pre tabindex="0"><code>CREATE TABLE entries (
  id            uuid PRIMARY KEY,
  account_id    uuid NOT NULL,
  transfer_id   uuid NOT NULL,
  amount        bigint NOT NULL,   -- minor units, signed
  balance_after bigint NOT NULL,
  booked_at     timestamptz NOT NULL
);</code></pre>

      <h2>Use integers for money</h2>
      <p>In binary floating point, 0.1 + 0.2 is not 0.3. Store the smallest unit of the currency as an integer (grosze, cents), parse user input once at the edge, and format only for display. In JavaScript use BigInt and send it over JSON as a string.</p>

      <h2>Lock in one order</h2>
      <p>Two opposite transfers that lock their accounts in different orders deadlock. Sort the account ids before locking, then read the balances again.</p>
      <pre tabindex="0"><code>BEGIN ISOLATION LEVEL SERIALIZABLE;
SELECT id FROM accounts WHERE id = ANY($1) ORDER BY id FOR UPDATE;
-- read the balance now, not before
-- insert the transfer, update balances, insert entries
COMMIT;</code></pre>

      <h2>Retry what the database aborts</h2>
      <p>Under SERIALIZABLE, PostgreSQL may abort a correct transaction with SQLSTATE 40001, or 40P01 for a deadlock. Replay it with a random backoff. Check how your ORM reports the code: Prisma puts it inside the message of a failed raw query, not on the error code.</p>

      <h2>Money that leaves your system</h2>
      <p>A payment to another institution writes only your side. Many systems add a clearing account so that even these balance to zero inside the books.</p>

      <h2>Exchange is two transfers</h2>
      <p>A sum across currencies has no meaning. Book the customer against your own position account in each currency, and tie both transfers together with a group id.</p>

      <h2>Reconcile from outside</h2>
      <p>Write checks in plain SQL that do not share code with the writer, and run them in CI:</p>
      <pre tabindex="0"><code>SELECT a.id
FROM accounts a LEFT JOIN entries e ON e.account_id = a.id
GROUP BY a.id, a.balance
HAVING COALESCE(SUM(e.amount), 0) &lt;&gt; a.balance;</code></pre>

      <h2>Questions</h2>
      <div class="faq">
        <details v-for="faq in faqs" :key="faq.q"><summary>{{ faq.q }}</summary><p>{{ faq.a }}</p></details>
      </div>
      <p>Watch it run: <NuxtLink to="/how-the-ledger-works">the interactive ledger</NuxtLink>. Related tool: <NuxtLink to="/iban-checker">IBAN checker</NuxtLink>.</p>
    </article>
  </div>
</template>
