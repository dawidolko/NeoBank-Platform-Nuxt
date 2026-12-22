<!-- Everything the demo bank can do, with a way to try each. -->
<script setup lang="ts">
definePageMeta({ layout: 'public' })

usePublicSeo({
  path: '/features',
  title: 'Demo banking app features | NeoBank',
  description: 'Accounts in four currencies, savings goals, budgets, card controls, exchange, bill splitting, statements and a ledger you can open. All pretend money.',
  image: 'features',
  crumb: 'Features',
  app: true,
})

const sections = [
  { title: 'Accounts and payments', items: ['Accounts in PLN, EUR, USD and GBP, each with a checksum-valid IBAN', 'Instant transfers between demo customers', 'Standing orders paid on schedule', 'Saved recipients and a low balance warning'] },
  { title: 'Show the ledger', items: ['Tap an underlined amount to see the entries behind it', 'Their sum, zero, and the running balance of your accounts', 'An account balance proved against every entry ever booked on it'] },
  { title: 'Saving and budgets', items: ['Goals kept in their own savings account', 'Round up each card payment, or save a share of every deposit', 'Monthly budgets per category with warnings at 80% and 100%'] },
  { title: 'Cards', items: ['Freeze and unfreeze', 'Limits for one payment and per day, online payments on or off', 'Virtual cards, and a demo shop to test the controls'] },
  { title: 'Exchange and people', items: ['Exchange between your own accounts at demonstration rates', 'Ask another customer for money', 'Split a bill to the last grosz'] },
  { title: 'Records', items: ['Search and filter the history, export CSV', 'Print-ready statements and transfer confirmations, saved as PDF from your browser', 'Command palette on Ctrl or Command and K'] },
  { title: 'Administration', items: ['Customers, every transfer and an append-only audit log', 'Suspend a user, which signs them out'] },
]
</script>

<template>
  <div>
    <header class="page-hero vault">
      <div class="container">
        <nav class="crumbs" aria-label="Breadcrumb"><NuxtLink to="/">NeoBank</NuxtLink><span aria-hidden="true">/</span><span>Features</span></nav>
        <h1>What the demo banking app can do</h1>
        <p>Each of these works end to end against a real database, with money that does not exist.</p>
      </div>
    </header>
    <div class="container prose">
      <section v-for="section in sections" :key="section.title">
        <h2>{{ section.title }}</h2>
        <ul><li v-for="item in section.items" :key="item">{{ item }}</li></ul>
      </section>
      <h2>Try it now</h2>
      <DemoButtons />
      <p>Read <NuxtLink to="/how-the-ledger-works">how the ledger works</NuxtLink> or <NuxtLink to="/security">how the demo is secured</NuxtLink>.</p>
    </div>
  </div>
</template>
