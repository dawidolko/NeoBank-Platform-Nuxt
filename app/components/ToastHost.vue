<!-- Short messages after an action, read out politely; under the header on a phone, where they cover no button. -->
<script setup lang="ts">
const { toasts, dismiss } = useToast()
const { t } = useI18n()
</script>

<template>
  <div class="host" role="status" aria-live="polite">
    <TransitionGroup name="toast">
      <div v-for="toast in toasts" :key="toast.id" class="toast" :class="toast.tone">
        <AppIcon :name="toast.tone === 'error' ? 'alert-circle' : toast.tone === 'info' ? 'info' : 'check-circle'" :size="20" class="mark" />
        <div class="text"><p class="strong">{{ toast.title }}</p><p v-if="toast.description" class="small desc">{{ toast.description }}</p></div>
        <button type="button" class="x" :aria-label="t('ui.dismiss')" @click="dismiss(toast.id)"><AppIcon name="x" :size="16" /></button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.host { position: fixed; right: 24px; bottom: 24px; z-index: var(--z-toast); display: grid; gap: 8px; width: min(380px, calc(100vw - 32px)); pointer-events: none; }
.toast { display: flex; align-items: flex-start; gap: 11px; padding: 13px 8px 13px 15px; border-radius: 14px; background: #20262e; color: #fff; box-shadow: var(--shadow-3); font-size: var(--t-14); pointer-events: auto; }
.mark { margin-top: 1px; color: #7fd6bd; }
.error .mark { color: #ff9384; }
.text { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.desc { color: #c6cdd5; }
.x { display: grid; place-items: center; width: 44px; height: 44px; margin: -12px 0; border-radius: 10px; color: #c6cdd5; }
.x:hover { color: #fff; }
.toast-enter-active, .toast-leave-active { transition: opacity var(--normal), transform var(--normal) var(--ease); }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateY(12px); }
@media (max-width: 900px) { .host { right: 16px; left: 16px; top: calc(64px + env(safe-area-inset-top)); bottom: auto; width: auto; } .toast-enter-from, .toast-leave-to { transform: translateY(-12px); } }
</style>
