<!-- Page shown for 404 and other fatal errors. -->
<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const { t, locale, link } = useI18n()
const kind = computed(() => (props.error.statusCode === 404 ? 'missing' : props.error.statusCode === 403 ? 'denied' : 'broken'))

useHead({ htmlAttrs: { lang: locale } })
useSeoMeta({ title: () => `${t(`page.${kind.value}`)} | NeoBank`, robots: 'noindex' })
</script>

<template>
  <main class="wrap">
    <LogoMark word />
    <div class="panel">
      <p class="code num">{{ error.statusCode }}</p>
      <h1>{{ t(`page.${kind}`) }}</h1>
      <p class="muted">{{ t(`page.${kind}Text`) }}</p>
      <div class="actions">
        <UiButton size="xl" @click="clearError({ redirect: link('home') })">{{ t('page.home') }}</UiButton>
        <UiButton variant="secondary" size="xl" @click="clearError({ redirect: '/dashboard' })">{{ t('page.bank') }}</UiButton>
      </div>
    </div>
  </main>
</template>

<style scoped>
.wrap { display: grid; align-content: center; justify-items: center; gap: 24px; min-height: 100dvh; padding: 24px; }
.panel { display: grid; justify-items: center; gap: 10px; width: min(460px, 100%); padding: 36px 28px; text-align: center; }
.code { color: var(--ink-3); font-size: var(--t-20); font-weight: 600; }
.actions { justify-content: center; margin-top: 12px; }
</style>
