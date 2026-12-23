<!-- Signed-in shell: sidebar on wide screens, bottom bar and "More" sheet on phones. -->
<script setup lang="ts">
const { user, isAdmin, fullName, initials, logout } = useAuth()
const route = useRoute()
const moreOpen = ref(false)
const palette = useState('palette:open', () => false)

const groups = computed(() => {
  const list = [
    {
      name: 'Money',
      links: [
        { to: '/dashboard', label: 'Overview', icon: 'home' },
        { to: '/accounts', label: 'Accounts', icon: 'wallet' },
        { to: '/transfer', label: 'Send money', icon: 'send' },
        { to: '/transactions', label: 'Transactions', icon: 'receipt' },
        { to: '/cards', label: 'Cards', icon: 'credit-card' },
        { to: '/exchange', label: 'Exchange', icon: 'arrow-left-right' },
      ],
    },
    {
      name: 'Plan',
      links: [
        { to: '/goals', label: 'Savings goals', icon: 'piggy-bank' },
        { to: '/budgets', label: 'Budgets', icon: 'chart-bar' },
        { to: '/insights', label: 'Insights', icon: 'chart-pie' },
        { to: '/standing-orders', label: 'Scheduled', icon: 'calendar-clock' },
      ],
    },
    {
      name: 'People',
      links: [
        { to: '/requests', label: 'Requests and splits', icon: 'users' },
        { to: '/beneficiaries', label: 'Recipients', icon: 'landmark' },
        { to: '/profile', label: 'Profile and security', icon: 'lock' },
      ],
    },
  ]

  if (isAdmin.value) {
    list.push({ name: 'Bank', links: [{ to: '/admin', label: 'Admin', icon: 'shield' }] })
  }

  return list
})

const tabs = [
  { to: '/dashboard', label: 'Home', icon: 'home' },
  { to: '/cards', label: 'Cards', icon: 'credit-card' },
  { to: '/transfer', label: 'Send', icon: 'send' },
  { to: '/transactions', label: 'Activity', icon: 'receipt' },
] as const

function isActive(path: string) {
  return route.path === path || route.path.startsWith(`${path}/`)
}

watch(() => route.fullPath, () => { moreOpen.value = false })
</script>

<template>
  <div class="shell">
    <a href="#main" class="skip-link">Skip to content</a>

    <aside class="side vault no-print">
      <NuxtLink to="/dashboard" class="brand">
        <img src="/favicon.svg" alt="" width="32" height="32">
        <span>NeoBank</span>
        <span class="demo-tag">demo</span>
      </NuxtLink>
      <nav aria-label="Primary" class="side-nav">
        <div v-for="group in groups" :key="group.name" class="group">
          <p class="group-name">{{ group.name }}</p>
          <NuxtLink v-for="link in group.links" :key="link.to" :to="link.to" class="side-link" :class="{ active: isActive(link.to) }">
            <AppIcon :name="link.icon as never" :size="18" />
            {{ link.label }}
          </NuxtLink>
        </div>
      </nav>
    </aside>

    <div class="column">
      <header class="topbar no-print">
        <NuxtLink to="/dashboard" class="brand mobile-brand">
          <img src="/favicon.svg" alt="" width="30" height="30">
          <span>NeoBank</span>
        </NuxtLink>

        <button class="search" type="button" @click="palette = true">
          <AppIcon name="search" :size="17" />
          <span class="search-text">Search or jump to</span>
          <kbd aria-hidden="true">⌘K</kbd>
        </button>

        <div class="actions">
          <NotificationBell />
          <ThemeToggle />
          <NuxtLink v-if="user" to="/profile" class="user" :aria-label="`Profile and security for ${fullName}`">
            <span class="avatar" aria-hidden="true">{{ initials }}</span>
            <span class="user-meta">
              <span class="truncate">{{ fullName }}</span>
              <span class="tiny muted">{{ isAdmin ? 'Administrator' : 'Customer' }}</span>
            </span>
          </NuxtLink>
          <button class="btn btn-ghost btn-icon signout" type="button" aria-label="Sign out" title="Sign out" @click="logout()">
            <AppIcon name="log-out" :size="18" />
          </button>
        </div>
      </header>

      <main id="main" class="main" tabindex="-1">
        <div class="container">
          <slot />
        </div>
      </main>

      <footer class="footer no-print">
        <div class="container">
          <SupportLinks />
          <p class="tiny muted">NeoBank is a demonstration, not a real bank. No real funds are involved.</p>
        </div>
      </footer>
    </div>

    <nav class="tabs no-print" aria-label="Quick">
      <NuxtLink v-for="tab in tabs" :key="tab.to" :to="tab.to" class="tab" :class="{ active: isActive(tab.to), send: tab.to === '/transfer' }">
        <span class="tab-icon"><AppIcon :name="tab.icon" :size="20" /></span>
        {{ tab.label }}
      </NuxtLink>
      <button class="tab" type="button" :aria-expanded="moreOpen" @click="moreOpen = true">
        <span class="tab-icon"><AppIcon name="menu" :size="20" /></span>
        More
      </button>
    </nav>

    <ClientOnly>
      <AppModal :open="moreOpen" title="All sections" @close="moreOpen = false">
        <nav aria-label="All sections">
          <div v-for="group in groups" :key="group.name" class="more-group">
            <p class="label">{{ group.name }}</p>
            <div class="more-grid">
              <NuxtLink v-for="link in group.links" :key="link.to" :to="link.to" class="more-link">
                <AppIcon :name="link.icon as never" :size="20" />
                {{ link.label }}
              </NuxtLink>
            </div>
          </div>
          <button class="btn btn-secondary btn-block" type="button" @click="logout()">
            <AppIcon name="log-out" :size="17" /> Sign out
          </button>
        </nav>
      </AppModal>

      <LedgerDrawer />
      <CommandPalette :groups="groups" />
    </ClientOnly>
  </div>
</template>

<style scoped>
.shell { min-height: 100dvh; display: grid; grid-template-columns: 248px minmax(0, 1fr); }
.side { position: sticky; top: 0; height: 100dvh; padding: var(--space-3) var(--space-3) 0; display: flex; flex-direction: column; gap: var(--space-2); }
.side-nav { flex: 1; min-height: 0; overflow-y: auto; scrollbar-width: thin; }
/* The floating support and accessibility buttons live in this gap. */
.side::after { content: ''; flex: 0 0 128px; }
.brand { display: flex; align-items: center; gap: var(--space-2); min-height: 44px; padding: 0 var(--space-2); color: inherit; font-size: var(--text-lg); font-weight: var(--weight-display); font-stretch: var(--stretch-display); }
.demo-tag { padding: 1px var(--space-2); border: 1px solid var(--brass-deep); border-radius: var(--radius-full); color: var(--brass); font-size: var(--text-xs); font-weight: var(--weight-semibold); font-stretch: 100%; }
.group { display: flex; flex-direction: column; gap: 2px; margin-bottom: var(--space-2); }
.group-name { padding: 0 var(--space-3) var(--space-1); font-size: var(--text-xs); color: var(--vault-muted); border-bottom: 1px solid var(--vault-line); margin-bottom: var(--space-1); }
.side-link { display: flex; align-items: center; gap: var(--space-3); min-height: 34px; padding: 0 var(--space-3); border-radius: var(--radius-sm); color: var(--vault-muted); font-size: var(--text-sm); font-weight: var(--weight-medium); }
.side-link:hover { background: var(--surface-muted); color: var(--vault-text); }
.side-link.active { background: var(--brass); color: #1b1303; font-weight: var(--weight-semibold); }

.column { display: flex; flex-direction: column; min-width: 0; }
.topbar { position: sticky; top: 0; z-index: var(--z-sticky); display: flex; align-items: center; gap: var(--space-3); min-height: 64px; padding: 0 var(--space-5); background: var(--surface); border-bottom: 1px solid var(--border); }
.mobile-brand { display: none; padding: 0; }
.search { display: flex; align-items: center; gap: var(--space-2); flex: 0 1 340px; min-height: 44px; padding: 0 var(--space-4); border: 1px solid var(--border); border-radius: var(--radius-full); background: var(--bg); color: var(--text-muted); font: inherit; font-size: var(--text-sm); cursor: pointer; }
.search kbd { margin-left: auto; font-family: var(--mono); font-size: var(--text-xs); }
.actions { display: flex; align-items: center; gap: var(--space-2); margin-left: auto; }
.user { display: flex; align-items: center; gap: var(--space-2); min-height: 44px; color: inherit; }
.avatar { width: 36px; height: 36px; display: grid; place-items: center; border-radius: 50%; background: var(--brass-soft); color: var(--brass-ink); font-size: var(--text-xs); font-weight: var(--weight-bold); }
.user-meta { display: flex; flex-direction: column; line-height: 1.2; max-width: 150px; font-size: var(--text-sm); font-weight: var(--weight-semibold); }

.main { flex: 1; padding: var(--space-8) 0 var(--space-12); }
.footer { border-top: 4px double var(--border-strong); padding: var(--space-5) 0 140px; }
.footer .container { display: flex; flex-direction: column; gap: var(--space-3); }

.tabs { display: none; }
.more-group { margin-bottom: var(--space-4); }
.more-grid { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-2); margin-top: var(--space-2); }
.more-link { display: flex; align-items: center; gap: var(--space-2); min-height: 52px; padding: var(--space-2) var(--space-3); border: 1px solid var(--border); border-radius: var(--radius-sm); color: var(--text); font-size: var(--text-sm); font-weight: var(--weight-medium); }
.more-link.router-link-active { border-color: var(--primary); background: var(--primary-soft); }

@media (max-width: 1099px) {
  .user-meta { display: none; }
}

@media (max-width: 960px) {
  .shell { grid-template-columns: minmax(0, 1fr); }
  .side { display: none; }
  .mobile-brand { display: flex; }
  .topbar { gap: var(--space-2); padding: 0 var(--space-3); min-height: 60px; }
  .search { flex: 0 0 44px; width: 44px; justify-content: center; padding: 0; margin-left: auto; }
  .search-text, .search kbd { display: none; }
  .search-text { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .search .search-text { display: block; }
  .actions { margin-left: 0; gap: 0; }
  .signout, .user { display: none; }
  .main { padding-top: var(--space-5); }
  .footer { padding-bottom: 210px; }
  .tabs { position: fixed; inset: auto 0 0; z-index: var(--z-sticky); display: grid; grid-template-columns: repeat(5, 1fr); padding: var(--space-1) var(--space-1) calc(var(--space-1) + env(safe-area-inset-bottom)); background: var(--surface); border-top: 1px solid var(--border); }
  .tab { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; min-height: 56px; border: 0; background: none; color: var(--text-muted); font: inherit; font-size: var(--text-xs); cursor: pointer; }
  .tab.active { color: var(--primary); font-weight: var(--weight-bold); }
  .tab-icon { display: grid; place-items: center; width: 44px; height: 30px; border-radius: var(--radius-full); }
  .tab.active .tab-icon { background: var(--primary-soft); }
  .tab.send .tab-icon { width: 52px; height: 36px; background: var(--primary); color: var(--primary-contrast); }
}

@media (max-width: 379px) {
  .mobile-brand span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
}
</style>
