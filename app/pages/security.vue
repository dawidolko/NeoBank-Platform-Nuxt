<!-- What protects the demo, and what a real bank would add. -->
<script setup lang="ts">
definePageMeta({ layout: 'public' })

usePublicSeo({
  path: '/security',
  title: 'Security of the demo bank | NeoBank',
  description: 'Argon2id passwords, hashed sessions, rate limits, owner-scoped queries, a strict content security policy and an audit log. What is missing, too.',
  image: 'security',
  crumb: 'Security',
})
</script>

<template>
  <div>
    <header class="page-hero vault">
      <div class="container">
        <nav class="crumbs" aria-label="Breadcrumb"><NuxtLink to="/">NeoBank</NuxtLink><span aria-hidden="true">/</span><span>Security</span></nav>
        <h1>How the demo bank is secured</h1>
        <p>NeoBank holds no real money, and is still built as if the data mattered.</p>
      </div>
    </header>
    <div class="container prose">
      <h2>Signing in</h2>
      <ul>
        <li>Passwords are hashed with Argon2id.</li>
        <li>The session cookie is HttpOnly and SameSite; only a SHA-256 digest of the token is stored.</li>
        <li>Sign-in attempts are limited per address and per email.</li>
        <li>You can sign out every device from your profile.</li>
      </ul>
      <h2>Your data</h2>
      <ul>
        <li>Every query is scoped to the signed-in customer. Somebody else's identifier reads as "not found".</li>
        <li>A failed transfer never says whether an IBAN belongs to a NeoBank customer.</li>
        <li>In the ledger view, other people's balances stay private.</li>
        <li>No trackers and no third-party requests. Fonts are served from this site.</li>
      </ul>
      <h2>Money</h2>
      <ul>
        <li>Only one module may change a balance, always together with its ledger entry.</li>
        <li>Transfers run in serializable transactions with row locks.</li>
        <li>Card limits are checked inside the payment, so they cannot be raced.</li>
      </ul>
      <h2>What a real bank would add</h2>
      <p>This is a demonstration. It has no two-factor sign-in, no verified email addresses, no fraud monitoring and no payment network, and its rate limits live in one process. The demo passwords are public on purpose: never type a password you use elsewhere.</p>
      <p>Read <NuxtLink to="/how-the-ledger-works">how the ledger works</NuxtLink> or see <NuxtLink to="/features">all features</NuxtLink>.</p>
    </div>
  </div>
</template>
