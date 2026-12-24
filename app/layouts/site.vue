<!-- Shell of the public pages. -->
<script setup lang="ts">
const { t } = useI18n()
const main = ref<HTMLElement | null>(null)
</script>

<template>
  <div class="site">
    <a class="skip-link" href="#content" @click.prevent="main?.focus()">{{ t('ui.skip') }}</a>
    <SiteHeader />
    <main id="content" ref="main" tabindex="-1"><slot /></main>
    <SiteFooter />
  </div>
</template>

<style scoped>
.site { background: var(--surface); }
</style>
