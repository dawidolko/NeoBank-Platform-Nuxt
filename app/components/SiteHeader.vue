<!-- Header of the public site: three wide menus, language, theme and one main button. -->
<script setup lang="ts">
const { t, link, locale, switchLocale } = useI18n()
const { user } = useAuth()
const { enter, entering } = useDemoEntry()
const { dark, set } = useTheme()
const groups = useSiteNav()
const route = useRoute()

const open = ref('')
const phone = ref(false)
const scrolled = ref(false)
const root = ref<HTMLElement | null>(null)
const current = computed(() => groups.value.find((group) => group.links.some((item) => item.to === route.path))?.id)

const close = () => { open.value = '' }
function outside(event: Event) {
  if (!root.value?.contains(event.target as Node)) close()
}
function escape() {
  const id = open.value
  close()
  root.value?.querySelector<HTMLElement>(`[aria-controls="menu-${id}"]`)?.focus()
}
const onScroll = () => { scrolled.value = window.scrollY > 4 }
const nextTheme = computed(() => (dark.value ? 'light' : 'dark'))

watch(() => route.fullPath, () => {
  close()
  phone.value = false
})
onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  document.addEventListener('pointerdown', outside)
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  document.removeEventListener('pointerdown', outside)
})
</script>

<template>
  <header ref="root" class="head" :class="{ edge: scrolled || open }" @keydown.esc="open && escape()">
    <div class="row">
      <NuxtLink :to="link('home')" class="brand" :aria-label="t('site.homeLink')"><LogoMark word /></NuxtLink>
      <DemoTag class="tag" />

      <nav class="links" :aria-label="t('nav.main')">
        <div v-for="group in groups" :key="group.id">
          <button type="button" class="link" :class="{ on: current === group.id }" :aria-expanded="open === group.id" :aria-controls="`menu-${group.id}`" @click="open = open === group.id ? '' : group.id">
            {{ group.label }}<AppIcon name="chevron-down" :size="16" class="chevron" />
          </button>
          <Transition name="drop">
            <div v-if="open === group.id" :id="`menu-${group.id}`" class="wide">
              <ul :class="`n${group.links.length}`">
                <li v-for="item in group.links" :key="item.key">
                  <NuxtLink :to="item.to" class="card" :aria-current="item.to === route.path ? 'page' : undefined">
                    <img :src="`/screens/menu-${item.key}-${locale}.webp`" alt="" width="288" height="162" loading="lazy">
                    <span class="strong">{{ item.label }}</span><span class="small muted">{{ item.text }}</span>
                  </NuxtLink>
                </li>
              </ul>
            </div>
          </Transition>
        </div>
        <a href="https://github.com/dawidolko/NeoBank-Platform-Nuxt" class="link" target="_blank" rel="noopener">{{ t('site.source') }}<span class="sr-only"> ({{ t('ui.newTab') }})</span></a>
      </nav>

      <div class="tools">
        <button type="button" class="link lang" :lang="locale === 'pl' ? 'en' : 'pl'" @click="switchLocale(locale === 'pl' ? 'en' : 'pl')">{{ locale === 'pl' ? 'English' : 'Polski' }}</button>
        <UiIconButton class="theme" :icon="nextTheme === 'dark' ? 'moon' : 'sun'" :label="t(nextTheme === 'dark' ? 'site.toDark' : 'site.toLight')" @click="set(nextTheme)" />
        <UiButton v-if="user" to="/dashboard" size="lg">{{ t('page.bank') }}</UiButton>
        <template v-else>
          <NuxtLink :to="link('login')" class="link sign">{{ t('site.login') }}</NuxtLink>
          <UiButton size="lg" :loading="entering === 'customer'" @click="enter('customer')">{{ t('site.open') }}</UiButton>
        </template>
        <button type="button" class="burger" :aria-label="t('site.menu')" :aria-expanded="phone" @click="phone = true"><AppIcon name="menu" :size="24" /></button>
      </div>
    </div>

    <UiDialog :open="phone" :title="t('site.menu')" kind="full" @close="phone = false">
      <nav :aria-label="t('site.menu')" class="sheet">
        <section v-for="group in groups" :key="group.id">
          <h3>{{ group.label }}</h3>
          <NuxtLink v-for="item in group.links" :key="item.key" :to="item.to" class="big" :aria-current="item.to === route.path ? 'page' : undefined">{{ item.label }}<AppIcon name="chevron-right" :size="18" /></NuxtLink>
        </section>
        <section>
          <h3>{{ t('site.project') }}</h3>
          <a href="https://github.com/dawidolko/NeoBank-Platform-Nuxt" class="big" target="_blank" rel="noopener">{{ t('site.source') }}<AppIcon name="external" :size="18" /></a>
          <a href="https://github.com/sponsors/dawidolko" class="big" target="_blank" rel="noopener">GitHub Sponsors<AppIcon name="external" :size="18" /></a>
          <a href="https://buycoffee.to/dawidolko" class="big" target="_blank" rel="noopener">Buy Coffee<AppIcon name="external" :size="18" /></a>
        </section>
        <div class="pick"><LanguagePicker /><ThemePicker /><UiButton variant="secondary" size="xl" block icon="accessibility" @click="phone = false; openAccessibility()">{{ t('nav.accessibility') }}</UiButton></div>
      </nav>
      <template #footer>
        <UiButton v-if="user" to="/dashboard" size="xl">{{ t('page.bank') }}</UiButton>
        <template v-else><UiButton variant="secondary" size="xl" :to="link('login')">{{ t('site.login') }}</UiButton><UiButton size="xl" :loading="entering === 'customer'" @click="enter('customer')">{{ t('site.open') }}</UiButton></template>
      </template>
    </UiDialog>
  </header>
</template>

<style scoped>
.head { position: sticky; top: 0; z-index: var(--z-bar); background: var(--surface); border-bottom: 1px solid var(--line); transition: border-color var(--normal); }
.edge { border-color: var(--ink); }
.row { display: flex; align-items: center; max-width: var(--page); height: 64px; margin: 0 auto; padding: 0 24px; }
.brand { display: flex; align-items: center; min-height: 44px; }
.brand:hover { text-decoration: none; }
.tag { margin-left: 10px; }
.links { display: flex; gap: 2px; margin-left: 24px; }
.link { display: inline-flex; align-items: center; gap: 5px; min-height: 40px; padding: 0 12px; color: var(--ink); font-size: var(--t-15); font-weight: 500; white-space: nowrap; text-decoration: none; }
.link:hover, .link[aria-expanded='true'] { background: var(--fill); }
.link.on { font-weight: 600; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 6px; }
.chevron { color: var(--ink-2); transition: transform var(--fast); }
[aria-expanded='true'] .chevron { transform: rotate(180deg); }
.wide { position: absolute; top: 100%; right: 0; left: 0; padding: 20px 24px 28px; background: var(--surface); border-bottom: 2px solid var(--ink); }
.wide ul { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; max-width: calc(var(--page) - 48px); margin: 0 auto; }
.wide .n2 { grid-template-columns: repeat(2, minmax(0, 288px)); }
.wide .n3 { grid-template-columns: repeat(3, minmax(0, 288px)); }
.card { display: grid; gap: 2px; padding: 10px; color: var(--ink); text-decoration: none; }
.card:hover, .card[aria-current] { background: var(--ground); }
.card img { width: 100%; height: auto; margin-bottom: 8px; border: 1px solid var(--line); }
.tools { display: flex; align-items: center; gap: 4px; margin-left: auto; }
.sign { margin-right: 4px; }
.burger { display: none; place-items: center; width: 44px; height: 44px; }
.sheet { display: grid; gap: 20px; }
.sheet h3 { padding-bottom: 4px; color: var(--ink-2); font-size: var(--t-14); font-weight: 500; }
.big { display: flex; align-items: center; justify-content: space-between; min-height: 52px; border-bottom: 1px solid var(--line); color: var(--ink); font-size: var(--t-17); font-weight: 600; text-decoration: none; }
.big svg { color: var(--ink-3); }
.big[aria-current] { color: var(--brand-ink); }
.pick { display: grid; gap: 10px; }
.drop-enter-active, .drop-leave-active { transition: opacity var(--fast), transform var(--fast); }
.drop-enter-from, .drop-leave-to { opacity: 0; transform: translateY(-6px); }
@media (max-width: 1080px) { .links, .lang, .theme, .sign { display: none; } .burger { display: grid; } }
@media (max-width: 480px) { .row { height: 60px; padding: 0 8px 0 16px; } .tag { display: none; } .tools { gap: 2px; } }
@media (max-width: 360px) { .row { padding-left: 12px; } .tools :deep(.btn) { padding-inline: 10px; font-size: var(--t-14); } }
</style>
