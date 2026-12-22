<!-- Sign-in and registration: the form beside the living ledger. -->
<template>
  <div class="auth-shell">
    <a href="#main" class="skip-link">Skip to content</a>
    <main id="main" class="auth-panel">
      <NuxtLink to="/" class="brand">
        <img src="/favicon.svg" alt="" width="36" height="36">
        <span>NeoBank</span>
      </NuxtLink>
      <slot />
      <p class="tiny muted">Demonstration only. NeoBank is not a real bank and holds no real money.</p>
    </main>

    <aside class="auth-aside vault" aria-label="How the ledger works">
      <div class="aside-content">
        <p class="aside-title">Every złoty has two sides</p>
        <LivingLedger />
      </div>
    </aside>
  </div>
</template>

<style scoped>
.auth-shell { min-height: 100dvh; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
.auth-panel { display: flex; flex-direction: column; justify-content: center; align-items: flex-start; gap: var(--space-6); padding: var(--space-10) clamp(20px, 6vw, 76px) 140px; background: var(--surface); }
.brand { display: flex; align-items: center; gap: var(--space-2); min-height: 44px; color: var(--text); font-size: var(--text-lg); font-weight: var(--weight-display); font-stretch: var(--stretch-display); }
.auth-aside { display: flex; align-items: center; justify-content: center; padding: var(--space-10); background-image: radial-gradient(60% 55% at 50% 50%, rgb(237 181 75 / 22%), transparent 70%); }
.aside-content { width: 100%; max-width: 460px; display: flex; flex-direction: column; gap: var(--space-5); }
.aside-title { font-size: var(--text-2xl); font-weight: var(--weight-display); font-stretch: var(--stretch-display); line-height: 1.1; }

@media (max-width: 900px) {
  .auth-shell { grid-template-columns: minmax(0, 1fr); }
  .auth-aside { display: none; }
}
</style>
