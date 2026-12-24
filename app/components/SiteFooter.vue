<!-- Footer of the public site: what this is, the way in, all pages, support links, photo credits and installing the app. -->
<script setup lang="ts">
const { t, link } = useI18n()
const groups = useSiteNav()
const { user } = useAuth()
const { enter, entering } = useDemoEntry()
</script>

<template>
  <footer class="foot">
    <div class="frame close">
      <p class="display">{{ t('site.pretend') }}</p>
      <div class="way">
        <p>{{ t('site.notBank') }}</p>
        <div class="ways">
          <UiButton v-if="user" to="/dashboard" size="xl" class="go">{{ t('page.bank') }}</UiButton>
          <UiButton v-else size="xl" class="go" :loading="entering === 'customer'" @click="enter('customer')">{{ t('site.open') }}</UiButton>
          <InstallButton class="install" />
        </div>
      </div>
    </div>
    <div class="frame wrap">
      <nav v-for="group in groups" :key="group.id" :aria-label="group.label">
        <h2>{{ group.label }}</h2>
        <ul><li v-for="item in group.links" :key="item.key"><NuxtLink :to="item.to">{{ item.label }}</NuxtLink></li></ul>
      </nav>
      <div class="project">
        <h2>{{ t('site.project') }}</h2>
        <ul>
          <li><a href="https://github.com/dawidolko/NeoBank-Platform-Nuxt" target="_blank" rel="noopener">{{ t('site.source') }}<span class="sr-only"> ({{ t('ui.newTab') }})</span></a></li>
          <li><a href="https://dawidolko.pl" target="_blank" rel="noopener">Dawid Olko<span class="sr-only"> ({{ t('ui.newTab') }})</span></a></li>
          <li><NuxtLink :to="link('register')">{{ t('site.register') }}</NuxtLink></li>
          <li><a href="https://github.com/dawidolko/NeoBank-Platform-Nuxt/blob/main/CREDITS.md" target="_blank" rel="noopener">{{ t('site.photos') }}<span class="sr-only"> ({{ t('ui.newTab') }})</span></a></li>
          <li><button type="button" class="plain" @click="openAccessibility()">{{ t('nav.accessibility') }}</button></li>
        </ul>
      </div>
      <div>
        <h2>{{ t('site.support') }}</h2>
        <SupportLinks />
      </div>
    </div>
  </footer>
</template>

<style scoped>
.foot { background: var(--black); color: var(--on-black); }
:root[data-theme='dark'] .foot { border-top: 1px solid var(--line-black); }
.frame { max-width: var(--page); margin: 0 auto; padding-inline: 24px; }
.close { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); gap: 20px 32px; align-items: end; padding-block: 52px 36px; }
.close .display { font-size: clamp(1.75rem, 1.1rem + 2.6vw, 3.25rem); }
.way { display: grid; gap: 18px; color: var(--on-black-2); line-height: 1.5; }
.ways { display: flex; flex-wrap: wrap; gap: 8px; }
.go { background: var(--green-on-black); color: var(--on-black); }
.go:hover { background: #007557; }
.install { box-shadow: inset 0 0 0 1px var(--on-black); color: var(--on-black); }
.install:hover { background: var(--on-black); color: var(--black); }
.wrap { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 32px; padding-block: 0 44px; font-size: var(--t-14); }
.wrap::before { grid-column: 1 / -1; height: 1px; background: var(--line-black); content: ''; }
h2 { margin-bottom: 8px; font-size: var(--t-14); letter-spacing: 0; }
.wrap :deep(a), .plain { display: inline-flex; align-items: center; gap: 8px; min-height: 32px; color: var(--on-black-2); }
.wrap :deep(a:hover), .plain:hover { color: var(--on-black); }
.foot :deep(:focus-visible) { outline-color: var(--on-black); }
@media (max-width: 900px) { .close { grid-template-columns: minmax(0, 1fr); } .wrap { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 480px) { .frame { padding-inline: 16px; } .wrap { gap: 28px 16px; } }
@media (pointer: coarse) { .wrap :deep(a), .plain { min-height: 44px; } }
</style>
