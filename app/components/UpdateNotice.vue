<!-- Tells the reader that a newer version is ready and loads it when they agree. -->
<script setup lang="ts">
const { t } = useI18n()
const waiting = shallowRef<ServiceWorker | null>(null)
let accepted = false

function accept() {
  accepted = true
  waiting.value?.postMessage('update')
}

onMounted(async () => {
  if (!('serviceWorker' in navigator) || import.meta.dev) return

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (accepted) window.location.reload()
  })
  const registration = await navigator.serviceWorker.register('/sw.js').catch(() => null)
  if (!registration) return

  const offer = () => {
    if (registration.waiting && navigator.serviceWorker.controller) waiting.value = registration.waiting
  }
  offer()
  registration.addEventListener('updatefound', () => registration.installing?.addEventListener('statechange', offer))
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) registration.update().catch(() => undefined)
  })
})
</script>

<template>
  <div v-if="waiting" class="notice" role="status">
    <span>{{ t('pwa.update') }}</span>
    <UiButton size="sm" @click="accept">{{ t('pwa.reload') }}</UiButton>
    <UiIconButton icon="x" size="sm" plain :label="t('ui.dismiss')" @click="waiting = null" />
  </div>
</template>

<style scoped>
.notice { position: fixed; left: 50%; bottom: 24px; z-index: var(--z-toast); display: flex; align-items: center; gap: 12px; width: max-content; max-width: calc(100vw - 32px); padding: 10px 10px 10px 16px; border-radius: 14px; background: var(--raised); box-shadow: var(--shadow-3), 0 0 0 1px var(--line); font-size: var(--t-14); font-weight: 500; transform: translateX(-50%); }
@media (max-width: 900px) { .notice { bottom: calc(84px + env(safe-area-inset-bottom)); } }
</style>
