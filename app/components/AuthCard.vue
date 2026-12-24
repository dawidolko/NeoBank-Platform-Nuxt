<!-- Frame of the sign-in and sign-up pages: the form, and the demo entry beside it. -->
<script setup lang="ts">
defineProps<{ title: string; text: string }>()
const { t } = useI18n()
const { enter, entering } = useDemoEntry()
</script>

<template>
  <div class="wrap">
    <section class="card"><h1>{{ title }}</h1><p class="muted">{{ text }}</p><slot /></section>
    <aside class="demo">
      <h2>{{ t('auth.demo') }}</h2><p class="muted">{{ t('auth.demoText') }}</p>
      <UiButton size="xl" block variant="secondary" icon="user" :loading="entering === 'customer'" @click="enter('customer')">{{ t('auth.asCustomer') }}</UiButton>
      <UiButton size="xl" block variant="secondary" icon="shield" :loading="entering === 'admin'" @click="enter('admin')">{{ t('auth.asAdmin') }}</UiButton>
      <p class="small muted">{{ t('auth.shared') }}</p>
    </aside>
  </div>
</template>

<style scoped>
.wrap { display: grid; grid-template-columns: minmax(0, 440px) minmax(0, 340px); justify-content: center; gap: 24px; align-items: start; padding: clamp(24px, 6vw, 72px) 24px 96px; background: var(--ground); }
.card, .demo { display: grid; gap: 8px; padding: 32px; border-radius: 20px; background: var(--surface); }
.demo { gap: 10px; background: none; }
h1 { font-size: var(--t-30); letter-spacing: -0.03em; }
.card :deep(form) { margin-top: 16px; }
@media (max-width: 860px) { .wrap { grid-template-columns: minmax(0, 480px); gap: 0; } }
@media (max-width: 480px) { .wrap { padding: 16px 8px 64px; } .card { padding: 24px 16px; } .demo { padding: 24px 16px; } }
</style>
