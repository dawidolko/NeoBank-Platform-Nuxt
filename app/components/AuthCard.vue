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
.wrap { display: grid; grid-template-columns: minmax(0, 480px) minmax(0, 400px); justify-content: center; align-items: stretch; padding: clamp(24px, 5vw, 64px) 24px 80px; background: var(--ground); }
.card, .demo { display: grid; gap: 8px; align-content: start; padding: 32px; }
.card { background: var(--surface); border: 2px solid var(--ink); }
.demo { gap: 10px; background: var(--black); color: var(--on-black); }
.demo .muted { color: var(--on-black-2); }
.demo h2 { font-family: var(--display); font-size: 1.25rem; font-weight: 700; letter-spacing: -0.05em; word-spacing: 0.08em; line-height: 1.1; }
.demo :deep(.btn) { box-shadow: inset 0 0 0 1px var(--on-black); color: var(--on-black); }
.demo :deep(.btn:hover) { background: var(--on-black); color: var(--black); }
.demo :deep(.btn:focus-visible) { outline-color: var(--on-black); }
.card :deep(form) { margin-top: 16px; }
@media (max-width: 860px) { .wrap { grid-template-columns: minmax(0, 480px); } }
@media (max-width: 480px) { .wrap { padding: 16px 16px 56px; } .card, .demo { padding: 24px 16px; } }
</style>
