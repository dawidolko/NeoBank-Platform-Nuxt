<!-- Footer of the public site, with support links and installing the app. -->
<script setup lang="ts">
const { t, link } = useI18n()
const groups = useSiteNav()
</script>

<template>
  <footer class="foot">
    <div class="wrap">
      <div class="about">
        <LogoMark word />
        <p>{{ t('site.notBank') }}</p>
        <InstallButton />
      </div>
      <nav v-for="group in groups" :key="group.id" :aria-label="group.label">
        <h2>{{ group.label }}</h2>
        <ul><li v-for="item in group.links" :key="item.key"><NuxtLink :to="item.to">{{ item.label }}</NuxtLink></li></ul>
      </nav>
      <div>
        <h2>{{ t('site.project') }}</h2>
        <ul>
          <li><a href="https://github.com/dawidolko/NeoBank-Platform-Nuxt" target="_blank" rel="noopener">{{ t('site.source') }}<span class="sr-only"> ({{ t('ui.newTab') }})</span></a></li>
          <li><a href="https://dawidolko.pl" target="_blank" rel="noopener">Dawid Olko<span class="sr-only"> ({{ t('ui.newTab') }})</span></a></li>
          <li><NuxtLink :to="link('register')">{{ t('site.register') }}</NuxtLink></li>
          <li><button type="button" class="plain" @click="openAccessibility()">{{ t('nav.accessibility') }}</button></li>
        </ul>
        <h2 class="second">{{ t('site.support') }}</h2>
        <SupportLinks />
      </div>
    </div>
  </footer>
</template>

<style scoped>
.foot { background: var(--ground); border-top: 1px solid var(--line); }
.wrap { display: grid; grid-template-columns: 1.6fr repeat(4, 1fr); gap: 32px; max-width: 1200px; margin: 0 auto; padding: 56px 24px 96px; font-size: var(--t-14); }
.about { display: grid; gap: 14px; justify-items: start; align-content: start; }
.about p { max-width: 34ch; color: var(--ink-2); }
h2 { margin-bottom: 8px; font-size: var(--t-14); letter-spacing: 0; }
.second { margin-top: 20px; }
.foot a, .plain { display: inline-flex; align-items: center; gap: 8px; min-height: 32px; color: var(--ink-2); }
.foot a:hover, .plain:hover { color: var(--ink); }
@media (max-width: 900px) { .wrap { grid-template-columns: repeat(2, minmax(0, 1fr)); padding: 40px 24px 104px; } .about { grid-column: 1 / -1; } }
@media (max-width: 480px) { .wrap { padding-inline: 16px; gap: 28px 16px; } }
@media (pointer: coarse) { .foot :deep(a), .plain { min-height: 44px; } }
</style>
