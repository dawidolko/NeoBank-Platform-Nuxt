<!-- Landing page: what NeoBank is, the living ledger, real screens and the way in. -->
<script setup lang="ts">
definePageMeta({ layout: 'public' })

const faqs = [
  { q: 'Is NeoBank a real bank?', a: 'No. NeoBank is a demonstration project. No real money is held, moved or lent, the exchange rates are invented for the demo and the IBANs it issues belong to no real bank.' },
  { q: 'What does double-entry mean here?', a: 'Every movement of money is written as entries: a debit on one side and an equal credit on the other. Between two NeoBank accounts the two entries sum to exactly zero.' },
  { q: 'Do I need to register to try it?', a: 'No. One button signs you in as a demo customer and another as a demo administrator. You can also open your own demo account.' },
  { q: 'Why is money never stored as a decimal number?', a: 'Binary floating point cannot represent 0.10 exactly. NeoBank stores every amount as a whole number of grosze or cents, so sums are always exact.' },
]

usePublicSeo({
  path: '/',
  title: 'NeoBank: double-entry ledger demo bank',
  description: 'Try a demo bank with a real double-entry ledger: multi-currency accounts, savings goals, card controls and the entries behind every amount.',
  faqs,
  app: true,
})

const features = [
  { icon: 'receipt', title: 'Show the ledger', text: 'Tap any amount in the app and see the exact entries behind it, their sum of zero and the running balance.' },
  { icon: 'piggy-bank', title: 'Savings goals', text: 'Round up card payments or set aside a share of every deposit. Each rule books a real transfer.' },
  { icon: 'chart-pie', title: 'Budgets', text: 'Set a monthly limit per category and get a warning at 80% and again when you pass it.' },
  { icon: 'credit-card', title: 'Card controls', text: 'Freeze a card, cap a payment or a day, switch online payments off. The next payment obeys.' },
  { icon: 'arrow-left-right', title: 'Currency exchange', text: 'Move between your PLN, EUR, USD and GBP accounts at clearly labelled demonstration rates.' },
  { icon: 'users', title: 'Requests and bill splits', text: 'Ask another demo customer for money or split a bill to the last grosz.' },
] as const

const screens = [
  { src: '/screens/dashboard.jpg', alt: 'NeoBank customer dashboard with balance, 30 day chart and accounts', w: 1280, h: 800 },
  { src: '/screens/ledger.jpg', alt: 'The ledger drawer showing two entries of one transfer that sum to zero', w: 1280, h: 800 },
  { src: '/screens/cards.jpg', alt: 'Card controls: freeze switch, spending limits and online payments', w: 1280, h: 800 },
]
</script>

<template>
  <div>
    <section class="hero vault">
      <div class="container hero-grid">
        <div class="hero-copy">
          <h1 class="hero-title">
            <span>A demo bank</span>
            <span>where every złoty</span>
            <span>has two sides</span>
          </h1>
          <p class="hero-text">
            NeoBank runs a real double-entry ledger on pretend money. Send, save, split and exchange,
            then open the books behind any amount and watch them balance to zero.
          </p>
          <DemoButtons />
          <p class="small muted">
            No typing and no sign-up. Demo customer: <span class="mono">anna.kowalska@example.com</span> /
            <span class="mono">Customer12345!</span>
          </p>
        </div>

        <div class="scene">
          <div class="scene-card">
            <PayCard last4="4291" holder="Anna Kowalska" />
          </div>
          <LivingLedger />
        </div>
      </div>
    </section>

    <section class="container block" aria-labelledby="screens-title">
      <h2 id="screens-title">The bank behind the buttons</h2>
      <p class="muted lead">These are screenshots of the running demo, not drawings of it.</p>
      <div class="screens">
        <img
          v-for="(screen, index) in screens"
          :key="screen.src"
          :class="`screen screen-${index}`"
          :src="screen.src"
          :alt="screen.alt"
          :width="screen.w"
          :height="screen.h"
          loading="lazy"
          decoding="async"
        >
      </div>
    </section>

    <section class="container block" aria-labelledby="features-title">
      <h2 id="features-title">What you can do with pretend money</h2>
      <ul class="features">
        <li v-for="feature in features" :key="feature.title">
          <AppIcon :name="feature.icon" :size="26" />
          <h3>{{ feature.title }}</h3>
          <p class="muted">{{ feature.text }}</p>
        </li>
      </ul>
      <p class="more">
        <NuxtLink to="/features" class="btn btn-secondary">All features</NuxtLink>
        <NuxtLink to="/how-the-ledger-works" class="btn btn-secondary">How the ledger works</NuxtLink>
      </p>
    </section>

    <section class="container block two" aria-labelledby="tools-title">
      <div>
        <h2 id="tools-title">For people who build with money</h2>
        <p class="muted">The source is open and the ledger rules are written down.</p>
      </div>
      <ul class="tools">
        <li><NuxtLink to="/iban-checker">Free IBAN checker and formatter</NuxtLink><span class="muted">Runs in your browser, explains mod-97.</span></li>
        <li><NuxtLink to="/guide/double-entry-bookkeeping">Double-entry bookkeeping for programmers</NuxtLink><span class="muted">Schema, locking and the mistakes to avoid.</span></li>
        <li><NuxtLink to="/security">How the demo is secured</NuxtLink><span class="muted">Argon2id, hashed sessions, rate limits, audit log.</span></li>
      </ul>
    </section>

    <section class="container block faq" aria-labelledby="faq-title">
      <h2 id="faq-title">Questions</h2>
      <details v-for="faq in faqs" :key="faq.q">
        <summary>{{ faq.q }}</summary>
        <p>{{ faq.a }}</p>
      </details>
    </section>
  </div>
</template>

<style scoped>
.hero {
  overflow: hidden;
  padding: clamp(var(--space-8), 6vw, 80px) 0 var(--space-16);
  background-image:
    radial-gradient(55% 60% at 82% 38%, rgb(237 181 75 / 24%), transparent 70%),
    radial-gradient(40% 50% at 0% 100%, rgb(111 224 174 / 12%), transparent 70%),
    repeating-linear-gradient(180deg, transparent 0 39px, rgb(111 224 174 / 7%) 39px 40px);
}

.hero-grid { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr); gap: clamp(var(--space-8), 5vw, 72px); align-items: center; }
.hero-copy { display: flex; flex-direction: column; align-items: flex-start; gap: var(--space-5); }

.hero-title { font-size: clamp(2.05rem, 5.1vw, 4.1rem); line-height: 1.02; font-weight: var(--weight-display); font-stretch: var(--stretch-display); letter-spacing: -0.02em; }
.hero-title span { display: block; animation: widen 900ms var(--ease-out) both; }
.hero-title span:nth-child(2) { animation-delay: 110ms; }
.hero-title span:nth-child(3) { animation-delay: 220ms; }

@keyframes widen {
  from { font-stretch: 62%; font-weight: 300; transform: translateY(0.3em); }
}

.hero-text { max-width: 48ch; font-size: var(--text-lg); color: var(--vault-muted); }
.hero-copy .small { overflow-wrap: anywhere; }

.scene { position: relative; display: flex; flex-direction: column; align-items: center; min-width: 0; }
.scene-card { width: min(300px, 78%); margin-bottom: -40px; align-self: flex-end; position: relative; z-index: 1; animation: float 7s ease-in-out infinite alternate; }

@keyframes float { to { transform: translateY(-12px); } }

.block { padding-top: clamp(var(--space-12), 7vw, 88px); }
.block:last-child { padding-bottom: var(--space-16); }
.block h2 { font-size: clamp(1.6rem, 3.6vw, 2.5rem); }
.lead { margin-top: var(--space-2); }

.screens { display: grid; grid-template-columns: repeat(12, 1fr); margin-top: var(--space-8); perspective: 1600px; }
.screen { width: 100%; height: auto; border: 1px solid var(--border-strong); border-radius: var(--radius); box-shadow: var(--shadow-xl); transition: transform var(--duration-slow) var(--ease-out); }
.screen-0 { grid-column: 1 / 9; grid-row: 1; transform: rotateY(9deg) rotateX(3deg); }
.screen-1 { grid-column: 6 / -1; grid-row: 1; margin-top: 22%; z-index: 1; transform: rotateY(-10deg) rotateX(3deg); }
.screen-2 { grid-column: 2 / 8; grid-row: 2; margin-top: -8%; z-index: 2; transform: rotateY(7deg); }
.screen:hover { transform: none; z-index: 3; }

.features { list-style: none; margin: var(--space-8) 0 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr)); column-gap: var(--space-10); }
.features li { padding: var(--space-6) 0; border-top: 2px solid var(--border-strong); }
.features svg { color: var(--brass-ink); }
.features h3 { margin: var(--space-3) 0 var(--space-2); font-size: var(--text-xl); }
.more { display: flex; flex-wrap: wrap; gap: var(--space-3); margin-top: var(--space-4); }

.two { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); gap: var(--space-8); }
.tools { list-style: none; margin: 0; padding: 0; }
.tools li { display: flex; flex-direction: column; padding: var(--space-3) 0; border-bottom: 1px solid var(--border); }
.tools a { display: inline-flex; align-items: center; min-height: 44px; font-size: var(--text-lg); font-weight: var(--weight-semibold); text-decoration: underline; text-underline-offset: 4px; }

@media (max-width: 980px) {
  .hero-grid { grid-template-columns: minmax(0, 1fr); }
  .scene { max-width: 520px; width: 100%; margin: 0 auto; }
}

@media (max-width: 700px) {
  .screens { display: flex; flex-direction: column; gap: var(--space-4); }
  .screen { transform: none; margin: 0; }
  .two { grid-template-columns: minmax(0, 1fr); }
}
</style>
