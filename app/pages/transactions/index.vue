<!-- The whole history: grouped by day, narrowed with search and chips, details at the side.
     chosen: Only what is set; the same object goes to the list, the address and the CSV file. -->
<script setup lang="ts">
import type { EntryLike } from '~/components/EntryRow.vue'
import { originalOfDemoText } from '~~/shared/serverText'

const { t, ts, locale } = useI18n()
const { dayKey } = useFormat()
const { category } = useLabels()
const route = useRoute()
const router = useRouter()
useAppTitle(() => t('nav.activity'))

const read = (name: string) => (typeof route.query[name] === 'string' ? (route.query[name] as string) : '')
const filters = reactive({ search: read('search'), accountId: read('accountId'), direction: read('direction'), category: read('category'), from: read('from'), to: read('to') })
const page = ref(Number(read('page')) || 1)
const search = ref(filters.search)

let timer: ReturnType<typeof setTimeout> | undefined
watch(search, (value) => {
  clearTimeout(timer)
  timer = setTimeout(() => { filters.search = value.trim() }, 250)
})
watch(filters, () => { page.value = 1 })

const chosen = computed(() => Object.fromEntries(Object.entries(filters).filter(([, value]) => value)))
const wanted = computed(() => {
  const alt = locale.value === 'pl' && filters.search ? originalOfDemoText(filters.search) : undefined

  return { ...chosen.value, ...(alt ? { searchAlt: alt } : {}) }
})
const query = computed(() => ({ ...wanted.value, page: page.value, perPage: 30 }))

const [{ accounts }, { data, pending, error }] = await Promise.all([
  useAccounts(),
  useFetch<{ transactions: EntryLike[]; pagination: { page: number; pages: number; total: number } }>('/api/transactions' as string, { query, headers: useApiHeaders() }),
])
const entries = computed(() => data.value?.transactions ?? [])

watch([chosen, page], () => {
  router.replace({ query: { ...chosen.value, ...(page.value > 1 ? { page: String(page.value) } : {}) } })
})
function turn(next: number) {
  page.value = next
  window.scrollTo({ top: 0 })
}

function reset() {
  search.value = ''
  Object.assign(filters, { search: '', accountId: '', direction: '', category: '', from: '', to: '' })
}

const period = computed({
  get: () => {
    if (!filters.from && !filters.to) return ''
    if (filters.to) return 'own'

    return [7, 30, 90].find((days) => filters.from === back(days))?.toString() ?? 'own'
  },
  set: (value) => {
    filters.to = ''
    filters.from = value && value !== 'own' ? back(Number(value)) : value === 'own' ? filters.from || back(30) : ''
    if (value === 'own') filters.to = dayKey(new Date())
  },
})
const back = (days: number) => dayKey(new Date(Date.now() - (days - 1) * 86_400_000))

const csv = computed(() => `/api/transactions/export?${new URLSearchParams(wanted.value)}`)
const pdf = computed(() => `/statement?${new URLSearchParams({ ...(filters.accountId ? { account: filters.accountId } : {}), ...(filters.from ? { from: filters.from } : {}), ...(filters.to ? { to: filters.to } : {}) })}`)
const filtered = computed(() => Object.keys(chosen.value).length > 0)
</script>

<template>
  <div class="page">
    <header class="page-head">
      <h1>{{ t('nav.activity') }}</h1>
      <div class="actions">
        <UiButton variant="secondary" icon="download" :href="csv">{{ t('activity.csv') }}</UiButton>
        <UiButton variant="secondary" icon="file" :to="pdf">{{ t('activity.pdf') }}</UiButton>
      </div>
    </header>

    <section class="panel">
      <div class="filters">
        <div class="search"><UiInput v-model="search" type="search" icon="search" size="lg" clearable :placeholder="t('activity.search')" :aria-label="t('activity.search')" /></div>
        <div class="chips" role="group" :aria-label="t('activity.filters')">
          <UiSelect v-model="filters.accountId" :chip="t('entry.account')" :options="[{ value: '', label: t('activity.allAccounts') }, ...accounts.map((account) => ({ value: account.id, label: ts(account.name) }))]" />
          <UiSelect v-model="filters.category" :chip="t('entry.category')" :options="[{ value: '', label: t('activity.allCategories') }, ...[...SPENDING_CATEGORIES, 'INCOME', 'TRANSFER'].map((value) => ({ value, label: category(value), icon: CATEGORY_ICONS[value] }))]" />
          <UiSelect v-model="filters.direction" :chip="t('activity.direction')" :options="[{ value: '', label: t('activity.both') }, { value: 'IN', label: t('activity.in'), icon: 'arrow-down-left' }, { value: 'OUT', label: t('activity.out'), icon: 'arrow-up-right' }]" />
          <UiSelect v-model="period" :chip="t('activity.period')" :options="[{ value: '', label: t('activity.anyTime') }, { value: '7', label: t('activity.days', { n: 7 }) }, { value: '30', label: t('activity.days', { n: 30 }) }, { value: '90', label: t('activity.days', { n: 90 }) }, { value: 'own', label: t('activity.ownPeriod') }]" />
          <template v-if="period === 'own'"><UiDateField v-model="filters.from" :chip="t('activity.from')" :max="filters.to || undefined" /><UiDateField v-model="filters.to" :chip="t('activity.to')" :min="filters.from || undefined" /></template>
          <UiButton v-if="filtered" variant="quiet" size="md" @click="reset">{{ t('activity.reset') }}</UiButton>
        </div>
      </div>

      <FormAlert v-if="error" :text="t('error.generic')" />
      <SkeletonRows v-else-if="pending && !entries.length" :rows="8" />
      <EntryDays v-else-if="entries.length" :entries="entries" account class="flush" :class="{ waiting: pending }" />
      <EmptyState v-else-if="filtered" icon="search" :title="t('activity.none')" :text="t('activity.noneText')"><UiButton variant="secondary" @click="reset">{{ t('activity.reset') }}</UiButton></EmptyState>
      <EmptyState v-else icon="receipt" :title="t('activity.empty')" :text="t('activity.emptyText')" />

      <PageNumbers v-if="data" :page="page" :pages="data.pagination.pages" :total="data.pagination.total" @change="turn" />
    </section>
  </div>
</template>

<style scoped>
.filters { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; margin-bottom: 16px; }
.search { max-width: 480px; }
.chips { display: flex; flex-wrap: wrap; gap: 8px; }
.flush { margin-inline: -10px; }
.waiting { opacity: 0.6; }
@media (max-width: 640px) {
  .page-head .actions { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); width: 100%; }
  .chips { flex-wrap: nowrap; margin-inline: -16px; padding: 2px 16px; overflow-x: auto; scrollbar-width: none; }
  .chips > :deep(*) { flex-shrink: 0; }
}
</style>
