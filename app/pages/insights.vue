<!-- Where the money went: by month and by category, always beside the period before. -->
<script setup lang="ts">
interface Spending { currency: string; days: number; from: string; totalCents: string; previousTotalCents: string; categories: Array<{ category: string; amountCents: string; previousCents: string; count: number; share: number }>; months: Array<{ month: string; amountCents: string }> }

const { t, tn } = useI18n()
const { money, moneyShort, month, date, percent, dayKey } = useFormat()
const { category } = useLabels()
useAppTitle(() => t('nav.insights'))

const days = ref(90)
const currency = ref('')
const { accounts } = await useAccounts()
const currencies = computed(() => [...new Set(accounts.value.map((account) => account.currency))])
const { data, error, pending } = await useFetch<Spending>('/api/analytics/spending' as string, { headers: useApiHeaders(), query: computed(() => ({ days: days.value, ...(currency.value ? { currency: currency.value } : {}) })) })
const code = computed({ get: () => currency.value || data.value?.currency || 'PLN', set: (value) => { currency.value = value } })

const change = computed(() => {
  const now = Number(data.value?.totalCents ?? 0)
  const before = Number(data.value?.previousTotalCents ?? 0)
  if (!before) return ''
  const share = Math.round(((now - before) / before) * 100)

  return share === 0 ? t('insights.same') : t(share > 0 ? 'insights.more' : 'insights.less', { share: percent(Math.abs(share)) })
})
const average = computed(() => (data.value ? (BigInt(data.value.totalCents) * 30n) / BigInt(data.value.days) : 0n))
const thisMonth = dayKey(new Date()).slice(0, 7)
const columns = computed(() => (data.value?.months ?? []).map((row, index) => ({
  key: row.month, label: month(row.month), value: Number(row.amountCents), text: money(row.amountCents, data.value!.currency), short: moneyShort(row.amountCents, data.value!.currency),
  partial: row.month === thisMonth || index === 0,
})))
const rows = computed(() => (data.value?.categories ?? []).map((row) => ({
  key: row.category, label: category(row.category), icon: CATEGORY_ICONS[row.category], value: Number(row.amountCents), previous: Number(row.previousCents), text: money(row.amountCents, data.value!.currency),
  note: `${row.share && row.share < 0.005 ? '<1%' : percent(row.share)}, ${tn('insights.payments', row.count)}`, to: `/transactions?category=${row.category}&from=${data.value!.from}`,
})))
</script>

<template>
  <div class="page">
    <header class="page-head">
      <h1>{{ t('nav.insights') }}</h1>
      <div class="actions">
        <UiSegmented v-model="days" :label="t('activity.period')" :options="[{ value: 30, label: t('insights.days', { n: 30 }) }, { value: 90, label: t('insights.days', { n: 90 }) }, { value: 365, label: t('insights.year') }]" />
        <UiSelect v-if="currencies.length > 1" v-model="code" size="lg" :label="t('accounts.currency')" :options="currencies.map((value) => ({ value, label: value }))" class="currency" />
      </div>
    </header>
    <FormAlert v-if="error" :text="t('error.generic')" />

    <section v-if="data && rows.length" class="panel top" :class="{ waiting: pending }">
      <div><p class="muted">{{ t('insights.total', { date: date(data.from) }) }}</p><p class="amount display">{{ money(data.totalCents, data.currency) }}</p><p v-if="change" class="small">{{ change }}</p></div>
      <div><p class="muted">{{ t('insights.average') }}</p><p class="amount second num">{{ money(average, data.currency) }}</p></div>
    </section>

    <div v-if="data && rows.length" class="two" :class="{ waiting: pending }">
      <section class="panel">
        <ChartFrame :title="t('insights.byCategory')" :columns="[t('entry.category'), t('entry.panel'), t('ledger.amount'), t('insights.before')]" :rows="data.categories.map((row) => [category(row.category), row.count, money(row.amountCents, data!.currency), money(row.previousCents, data!.currency)])">
          <p class="small muted note"><span class="key" aria-hidden="true" />{{ t('insights.mark') }}</p>
          <ChartBarList :rows="rows" />
        </ChartFrame>
      </section>
      <section class="panel">
        <ChartFrame :title="t('insights.byMonth')" :columns="[t('insights.month'), t('ledger.amount')]" :rows="columns.map((column) => [month(column.key, 'long'), column.text])">
          <ChartColumnChart :columns="columns" :label="t('insights.byMonth')" />
          <p class="small muted">{{ t('insights.partial') }}</p>
        </ChartFrame>
      </section>
    </div>
    <section v-else-if="data" class="panel"><EmptyState icon="chart-bar" :title="t('insights.empty')" :text="t('insights.emptyText')" /></section>
  </div>
</template>

<style scoped>
.currency { width: 104px; }
.top { display: flex; flex-wrap: wrap; gap: 16px 64px; }
.amount { font-size: var(--t-30); font-weight: 600; letter-spacing: -0.03em; line-height: 1.25; }
.amount.display { font-size: 1.75rem; letter-spacing: -0.06em; }
.second { font-weight: 500; }
.two { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; align-items: start; }
.note { display: flex; align-items: center; gap: 8px; margin: -6px 0 4px; }
.key { width: 2px; height: 14px; background: var(--ink); }
.waiting { opacity: 0.6; }
@media (max-width: 960px) { .two { grid-template-columns: minmax(0, 1fr); gap: 16px; } }
@media (max-width: 480px) { .actions { width: 100%; } .actions > .seg { flex: 1; } }
</style>
