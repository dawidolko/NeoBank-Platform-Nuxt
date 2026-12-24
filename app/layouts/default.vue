<!-- Shell of the signed-in bank: a sidebar on a computer, a top and a bottom bar on a phone. -->
<script setup lang="ts">
const { t } = useI18n()
const { groups, isActive } = useAppNav()
const { search, menu } = usePanels()
const { isAdmin, isReadOnly } = useAuth()
const narrow = useCookie<boolean>('neobank-sidebar', { default: () => false, maxAge: 31_536_000, sameSite: 'lax' })
const route = useRoute()
const main = ref<HTMLElement | null>(null)

const tabs = computed(() => [
  { to: '/dashboard', label: t('nav.home'), icon: 'home' as const },
  { to: '/cards', label: t('nav.cards'), icon: 'credit-card' as const },
  { to: '/transfer', label: t('nav.sendShort'), icon: 'send' as const },
  { to: '/transactions', label: t('nav.activity'), icon: 'receipt' as const },
])
const inTabs = computed(() => tabs.value.some((tab) => isActive(tab.to)))

watch(() => route.path, () => { menu.value = false })
useHead({ bodyAttrs: { class: 'in-app' } })
</script>

<template>
  <div class="shell" :class="{ narrow }">
    <a class="skip-link" href="#content" @click.prevent="main?.focus()">{{ t('ui.skip') }}</a>

    <aside class="side no-print">
      <div class="brand">
        <NuxtLink to="/dashboard" class="home" aria-label="NeoBank"><LogoMark :word="!narrow" on-black /></NuxtLink>
        <DemoTag v-if="!narrow" on-black />
      </div>
      <nav class="nav" :aria-label="t('nav.main')">
        <div v-for="group in groups" :key="group.label" class="group">
          <p class="group-name" :class="{ 'sr-only': narrow }">{{ group.label }}</p>
          <ul>
            <li v-for="item in group.links" :key="item.to">
              <UiTooltip :text="narrow ? item.label : ''" class="full">
                <NuxtLink :to="item.to" class="link" :class="{ on: isActive(item.to) }" :aria-current="isActive(item.to) ? 'page' : undefined" :aria-label="narrow ? item.label : undefined">
                  <AppIcon :name="item.icon" :size="20" /><span v-if="!narrow">{{ item.label }}</span>
                </NuxtLink>
              </UiTooltip>
            </li>
          </ul>
        </div>
      </nav>
      <div class="end">
        <p v-if="!narrow" class="note">{{ t('demo.note') }}</p>
        <UiTooltip :text="narrow ? t('nav.expand') : ''" class="full">
          <button type="button" class="link" :aria-label="t(narrow ? 'nav.expand' : 'nav.collapse')" @click="narrow = !narrow">
            <AppIcon name="sidebar" :size="20" /><span v-if="!narrow">{{ t('nav.collapse') }}</span>
          </button>
        </UiTooltip>
      </div>
    </aside>

    <div class="body">
      <header class="top no-print">
        <NuxtLink to="/dashboard" class="phone-brand" aria-label="NeoBank"><LogoMark :size="28" /></NuxtLink>
        <DemoTag class="phone-brand" />
        <button type="button" class="find" @click="search = true">
          <AppIcon name="search" :size="18" /><span class="find-text">{{ t('search.open') }}</span><span class="keys" />
        </button>
        <NotificationBell />
        <ProfileMenu />
      </header>
      <main id="content" ref="main" class="main" tabindex="-1"><p v-if="isReadOnly" class="look-only"><AppIcon name="lock" :size="18" />{{ t('demo.readOnly') }}</p><slot /></main>
    </div>

    <nav class="tabs no-print" :aria-label="t('nav.main')">
      <NuxtLink v-for="tab in tabs" :key="tab.to" :to="tab.to" class="tab" :class="{ on: isActive(tab.to), send: tab.to === '/transfer' }" :aria-current="isActive(tab.to) ? 'page' : undefined">
        <span class="tab-icon"><AppIcon :name="tab.icon" :size="22" /></span>{{ tab.label }}
      </NuxtLink>
      <button type="button" class="tab" :class="{ on: menu || !inTabs }" :aria-expanded="menu" @click="menu = true">
        <span class="tab-icon"><AppIcon name="more" :size="22" /></span>{{ t('nav.more') }}
      </button>
    </nav>

    <UiDialog :open="menu" :title="t('nav.more')" @close="menu = false">
      <nav class="sheet" :aria-label="t('nav.more')">
        <div v-for="group in groups" :key="group.label">
          <p class="small muted sheet-name">{{ group.label }}</p>
          <ul>
            <li v-for="item in group.links" :key="item.to">
              <NuxtLink :to="item.to" class="tile" :aria-current="isActive(item.to) ? 'page' : undefined"><AppIcon :name="item.icon" :size="22" /><span>{{ item.label }}</span></NuxtLink>
            </li>
          </ul>
        </div>
      </nav>
      <div class="sheet-end">
        <UiButton variant="secondary" size="xl" block icon="accessibility" @click="menu = false; openAccessibility()">{{ t('nav.accessibility') }}</UiButton>
        <p class="small muted">{{ t('demo.note') }}</p>
      </div>
    </UiDialog>

    <EntryPanel v-if="!isAdmin || !route.path.startsWith('/admin')" />
    <CommandPalette />
  </div>
</template>

<style scoped>
.shell { --side: 240px; --bar: 60px; display: grid; grid-template-columns: var(--side) minmax(0, 1fr); min-height: 100dvh; }
.shell.narrow { --side: 72px; }

.side { position: sticky; top: 0; display: flex; flex-direction: column; height: 100dvh; background: var(--black); color: var(--on-black); }
:root[data-theme='dark'] .side { border-right: 1px solid var(--line-black); }
.home { display: flex; }
.home:hover { text-decoration: none; }
.look-only { display: flex; align-items: center; gap: 10px; margin-bottom: 16px; padding: 10px 14px; background: var(--fill); font-size: var(--t-14); }
.brand { display: flex; align-items: center; justify-content: space-between; gap: 8px; height: var(--bar); padding: 0 16px 0 20px; }
.nav { flex: 1; overflow-y: auto; padding-bottom: 12px; scrollbar-width: thin; scrollbar-color: var(--line-black) transparent; }
.group { padding: 10px 0; border-top: 1px solid var(--line-black); }
.group-name { padding: 2px 20px 4px; color: var(--on-black-2); font-size: var(--t-13); }
.full { display: flex; }
.link { display: flex; align-items: center; gap: 12px; width: 100%; height: 36px; padding: 0 20px; color: var(--on-black); font-size: var(--t-14); font-weight: 500; text-decoration: none; transition: background-color var(--fast); }
.link svg { color: var(--on-black-2); }
.link:hover { background: #1c2020; }
.link:focus-visible { outline-color: var(--on-black); outline-offset: -2px; }
.link.on { background: var(--on-black); color: var(--black); font-weight: 600; }
.link.on svg { color: inherit; }
.link.on:focus-visible { outline-color: var(--green-on-black); }
.narrow .brand { justify-content: center; padding: 0; }
.narrow .link { justify-content: center; padding: 0; }
.end { padding: 10px 0 8px; border-top: 1px solid var(--line-black); }
.note { padding: 2px 20px 8px; color: var(--on-black-2); font-size: var(--t-13); line-height: 1.4; }

.body { min-width: 0; }
.top { position: sticky; top: 0; z-index: var(--z-bar); display: flex; align-items: center; gap: 8px; height: var(--bar); padding: 0 32px; background: var(--surface); border-bottom: 1px solid var(--line); }
.find { display: flex; align-items: center; gap: 10px; width: min(420px, 100%); height: var(--h-lg); margin-right: auto; padding: 0; color: var(--ink-2); font-size: var(--t-15); }
.find:hover { color: var(--ink); }
.keys::before { content: 'Ctrl K' / ''; }
.keys { margin-left: 6px; padding: 1px 7px; border: 1px solid var(--line); color: var(--ink-2); font-size: var(--t-12); }
.main { max-width: 1264px; margin: 0 auto; padding: 24px 32px 56px; }
.phone-brand, .tabs { display: none; }

@media (max-width: 1080px) and (min-width: 901px) { .main, .top { padding-inline: 24px; } }

@media (max-width: 900px) {
  .shell, .shell.narrow { --bar: 56px; display: block; }
  .side { display: none; }
  .phone-brand { display: inline-flex; }
  a.phone-brand { align-items: center; min-width: 44px; min-height: 44px; margin-right: -12px; }
  .top { padding: 0 8px 0 16px; gap: 4px; }
  .find { justify-content: center; width: 44px; margin-left: auto; margin-right: 0; }
  .keys { display: none; }
  .find-text { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .main { padding: 16px 16px calc(88px + env(safe-area-inset-bottom)); }

  .tabs { position: fixed; inset: auto 0 0; z-index: var(--z-bar); display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); padding-bottom: env(safe-area-inset-bottom); background: var(--black); }
  .tab { display: grid; align-content: center; justify-items: center; gap: 3px; min-height: 60px; color: var(--on-black-2); font-size: var(--t-12); font-weight: 500; text-align: center; text-decoration: none; }
  .tab:focus-visible { outline-color: var(--on-black); outline-offset: -3px; }
  .tab.on { background: var(--on-black); color: var(--black); font-weight: 600; }
  .tab.send { background: var(--green-on-black); color: var(--on-black); font-weight: 600; }
}

.sheet { display: grid; gap: 16px; }
.sheet-name { padding-bottom: 6px; }
.sheet ul { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1px; background: var(--line); border: 1px solid var(--line); }
.sheet li:last-child:nth-child(odd) { grid-column: 1 / -1; }
.tile { display: flex; align-items: center; gap: 10px; height: 100%; min-height: 52px; padding: 6px 12px; background: var(--raised); color: var(--ink); font-size: var(--t-14); font-weight: 500; line-height: 1.25; text-decoration: none; }
.tile svg { color: var(--ink-2); }
.tile[aria-current] { background: var(--ink); color: var(--ground); }
.tile[aria-current] svg { color: inherit; }
.sheet-end { display: grid; gap: 10px; margin-top: 20px; }
@media print { .shell { display: block; } .main { padding: 0; } }
</style>
