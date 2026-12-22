<!-- Shell of the indexable pages: one-row header, demo notice and footer. -->
<script setup lang="ts">
const { isAuthenticated } = useAuth()
const route = useRoute()
const open = ref(false)

const links = [
  { to: '/how-the-ledger-works', label: 'How the ledger works' },
  { to: '/features', label: 'Features' },
  { to: '/security', label: 'Security' },
  { to: '/iban-checker', label: 'IBAN checker' },
  { to: '/guide/double-entry-bookkeeping', label: 'Bookkeeping guide' },
]

watch(() => route.fullPath, () => { open.value = false })
</script>

<template>
  <div class="public">
    <a href="#main" class="skip-link">Skip to content</a>

    <header class="head vault" @keydown.esc="open = false">
      <div class="container head-row">
        <NuxtLink to="/" class="brand">
          <img src="/favicon.svg" alt="" width="32" height="32">
          <span>NeoBank</span>
          <span class="demo-tag">demo</span>
        </NuxtLink>

        <nav id="site-nav" class="links" :class="{ open }" aria-label="Site">
          <NuxtLink v-for="link in links" :key="link.to" :to="link.to">{{ link.label }}</NuxtLink>
        </nav>

        <div class="actions">
          <span class="support"><NavSupport /></span>
          <ThemeToggle />
          <NuxtLink :to="isAuthenticated ? '/dashboard' : '/login'" class="btn btn-sm">
            {{ isAuthenticated ? 'Dashboard' : 'Sign in' }}
          </NuxtLink>
          <button
            class="btn btn-ghost btn-icon toggle"
            type="button"
            :aria-expanded="open"
            aria-controls="site-nav"
            aria-label="Menu"
            @click="open = !open"
          >
            <AppIcon :name="open ? 'x' : 'menu'" :size="20" />
          </button>
        </div>
      </div>
    </header>

    <main id="main" tabindex="-1">
      <slot />
    </main>

    <footer class="foot vault">
      <div class="container">
        <nav class="foot-links" aria-label="Footer">
          <NuxtLink v-for="link in links" :key="link.to" :to="link.to">{{ link.label }}</NuxtLink>
          <NuxtLink to="/register">Open a demo account</NuxtLink>
        </nav>
        <SupportLinks />
        <p class="small muted">
          NeoBank is a demonstration project, not a real bank. No real money is held, moved or lent.
        </p>
        <p class="small muted">© 2026 Dawid Olko</p>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.public { min-height: 100dvh; display: flex; flex-direction: column; }
main { flex: 1; }
.head { position: sticky; top: 0; z-index: var(--z-sticky); border-bottom: 1px solid var(--vault-line); }
.head-row { display: flex; align-items: center; gap: var(--space-4); min-height: 64px; }
.brand { display: flex; align-items: center; gap: var(--space-2); min-height: 44px; color: var(--vault-text); font-size: var(--text-lg); font-weight: var(--weight-display); font-stretch: var(--stretch-display); }
.brand:hover { color: var(--vault-text); }
.demo-tag { padding: 1px var(--space-2); border: 1px solid var(--brass-deep); border-radius: var(--radius-full); color: var(--brass); font-size: var(--text-xs); font-weight: var(--weight-semibold); font-stretch: 100%; }
.links { display: flex; gap: var(--space-1); margin-left: var(--space-3); }
.links a { display: flex; align-items: center; min-height: 40px; padding: 0 var(--space-3); border-radius: var(--radius-full); color: var(--vault-muted); font-size: var(--text-sm); font-weight: var(--weight-medium); white-space: nowrap; }
.links a:hover, .links a.router-link-active { color: var(--vault-text); background: var(--surface-muted); }
.actions { display: flex; align-items: center; gap: var(--space-2); margin-left: auto; }
.toggle { display: none; }

.foot { padding: var(--space-10) 0 140px; border-top: 4px double var(--brass-deep); }
.foot .container { display: flex; flex-direction: column; gap: var(--space-5); }
.foot-links { display: flex; flex-wrap: wrap; gap: 0 var(--space-6); }
.foot-links a { display: inline-flex; align-items: center; min-height: 44px; color: var(--vault-text); font-size: var(--text-sm); }

@media (max-width: 1399px) {
  .support { display: none; }
}

@media (max-width: 1099px) {
  .toggle { display: inline-flex; }
  .links { display: none; position: absolute; inset: 100% 0 auto; margin: 0; padding: var(--space-3) var(--space-4) var(--space-4); flex-direction: column; background: var(--vault); border-bottom: 1px solid var(--vault-line); box-shadow: var(--shadow-lg); }
  .links.open { display: flex; }
  .links a { min-height: 48px; font-size: var(--text-md); }
}

@media (max-width: 460px) {
  .demo-tag { display: none; }
  .head-row { gap: var(--space-2); }
  .actions { gap: var(--space-1); }
  .brand { font-size: var(--text-md); }
  .brand img { width: 28px; height: 28px; }
  .head-row .btn-sm { padding-inline: var(--space-3); }
}

@media (max-width: 340px) {
  .brand img { display: none; }
}
</style>
