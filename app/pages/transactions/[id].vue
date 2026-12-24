<!-- Printable confirmation of one booking. -->
<script setup lang="ts">
import type { FullEntry } from '~/components/EntryDetails.vue'

const route = useRoute()
const { t } = useI18n()
const { dateTime } = useFormat()
const { fullName } = useAuth()
useAppTitle(() => t('entry.confirmation'))

const { data, error } = await useFetch<{ entry: FullEntry }>(`/api/transactions/${route.params.id}` as string, { headers: useApiHeaders() })
if (error.value) throw createError({ statusCode: 404, fatal: true })
const entry = computed(() => data.value!.entry)
const print = () => window.print()
</script>

<template>
  <div class="page sheet-page">
    <header class="page-head no-print">
      <div><NuxtLink to="/transactions" class="back"><AppIcon name="arrow-left" :size="16" />{{ t('nav.activity') }}</NuxtLink><h1>{{ t('entry.confirmation') }}</h1></div>
      <UiButton icon="download" @click="print">{{ t('entry.print') }}</UiButton>
    </header>
    <article class="panel paper">
      <header class="paper-head"><LogoMark word :size="28" /><p class="small muted">{{ t('entry.paper', { name: fullName, date: dateTime(new Date()) }) }}</p></header>
      <EntryDetails :entry="entry" />
      <p class="small muted foot">{{ t('entry.paperNote') }}</p>
    </article>
  </div>
</template>

<style scoped>
.sheet-page { max-width: 640px; margin-inline: auto; }
.back { display: inline-flex; align-items: center; gap: 6px; min-height: 28px; color: var(--ink-2); font-size: var(--t-14); font-weight: 500; }
.paper { padding: 32px; }
.paper-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 16px; padding-bottom: 20px; margin-bottom: 24px; border-bottom: 1px solid var(--line); }
.foot { margin-top: 20px; }
@media (max-width: 640px) { .paper { padding: 20px 16px; } }
@media print { .paper { padding: 0; } }
</style>
