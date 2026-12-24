<!-- Statement of one account for a period, on the screen and as a PDF file. -->
<script setup lang="ts">
interface Statement { account: { name: string; iban: string; currency: string }; holder: string; from: string; to: string; openingCents: string; closingCents: string; inCents: string; outCents: string; truncated: boolean; lines: Array<{ id: string; bookedAt: string; amountCents: string; balanceAfterCents: string; transfer: { title: string; reference: string } }> }

const route = useRoute()
const { t, ts, locale } = useI18n()
const { money, signedMoney, date, iban, dayKey } = useFormat()
useAppTitle(() => t('nav.statement'))

const { accounts, options } = await useAccounts()
const back = (days: number) => dayKey(new Date(Date.now() - days * 86_400_000))
const given = (name: string, fallback: string) => (typeof route.query[name] === 'string' && route.query[name] ? (route.query[name] as string) : fallback)
const today = back(0)
const filter = reactive({ accountId: given('account', accounts.value[0]?.id ?? ''), from: given('from', back(30)), to: given('to', today) })
const { data, error, pending } = await useFetch<Statement>('/api/statement' as string, { headers: useApiHeaders(), query: filter })
const pdf = computed(() => `/api/statement/pdf?${new URLSearchParams({ ...filter, lang: locale.value })}`)
const csv = computed(() => `/api/transactions/export?${new URLSearchParams(filter)}`)

function whole(offset: number) {
  const [year, month] = today.split('-').map(Number) as [number, number]
  const first = new Date(Date.UTC(year, month - 1 + offset, 1))
  const last = new Date(Date.UTC(year, month + offset, 0)).toISOString().slice(0, 10)
  filter.from = first.toISOString().slice(0, 10)
  filter.to = last > today ? today : last
}
</script>

<template>
  <div class="page">
    <header class="page-head"><h1>{{ t('nav.statement') }}</h1><div class="actions"><UiButton icon="download" :href="pdf">{{ t('statement.pdf') }}</UiButton><UiButton variant="secondary" :href="csv">CSV</UiButton></div></header>
    <div class="cols">
      <article class="panel paper" :class="{ waiting: pending }">
        <FormAlert v-if="error" :text="ts(extractApiError(error, t('error.generic')).message)" />
        <template v-else-if="data">
          <header class="paper-head"><div><h2>{{ ts(data.account.name) }}</h2><p class="muted small">{{ data.holder }}</p><p class="muted small number">{{ iban(data.account.iban) }}</p></div><LogoMark :size="28" word /></header>
          <dl class="sums">
            <div><dt>{{ t('statement.opening', { date: date(data.from) }) }}</dt><dd class="num">{{ money(data.openingCents, data.account.currency) }}</dd></div>
            <div><dt>{{ t('activity.in') }}</dt><dd class="num">{{ signedMoney(data.inCents, data.account.currency) }}</dd></div>
            <div><dt>{{ t('activity.out') }}</dt><dd class="num">{{ signedMoney(data.outCents, data.account.currency) }}</dd></div>
            <div><dt>{{ t('statement.closing', { date: date(data.to) }) }}</dt><dd class="num">{{ money(data.closingCents, data.account.currency) }}</dd></div>
          </dl>
          <div v-if="data.lines.length" class="table-scroll">
            <table class="table">
              <thead><tr><th scope="col" class="day">{{ t('statement.date') }}</th><th scope="col">{{ t('entry.title') }}</th><th scope="col" class="right">{{ t('ledger.amount') }}</th><th scope="col" class="right last">{{ t('account.balance') }}</th></tr></thead>
              <tbody><tr v-for="line in data.lines" :key="line.id"><td class="num day">{{ date(line.bookedAt) }}</td><th scope="row">{{ ts(line.transfer.title) }}<span class="ref">{{ line.transfer.reference }}</span></th><td class="right num" :class="{ in: BigInt(line.amountCents) > 0n }">{{ signedMoney(line.amountCents, data.account.currency) }}</td><td class="right num last">{{ money(line.balanceAfterCents, data.account.currency) }}</td></tr></tbody>
            </table>
          </div>
          <EmptyState v-else icon="receipt" :title="t('statement.empty')" compact />
          <FormAlert v-if="data.truncated" tone="info" :text="t('statement.cut')" />
        </template>
      </article>
      <section class="panel form side no-print">
        <UiField :label="t('entry.account')"><UiSelect v-model="filter.accountId" :options="options" /></UiField>
        <div class="dates">
          <UiField :label="t('statement.from')"><UiDateField v-model="filter.from" :max="filter.to" /></UiField>
          <UiField :label="t('statement.to')"><UiDateField v-model="filter.to" :min="filter.from" :max="today" /></UiField>
        </div>
        <div class="actions"><UiButton variant="secondary" size="md" @click="whole(0)">{{ t('statement.thisMonth') }}</UiButton><UiButton variant="secondary" size="md" @click="whole(-1)">{{ t('statement.lastMonth') }}</UiButton></div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.cols { grid-template-columns: minmax(0, 1fr) 320px; }
.dates { display: grid; gap: var(--s-4); }
.paper { padding: 28px; }
.paper-head { display: flex; justify-content: space-between; gap: 16px; }
.number { font-variant-numeric: tabular-nums; }
.sums { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; margin: 20px 0 12px; padding: 16px; border-radius: var(--r-tile); background: var(--ground); }
.sums dt { color: var(--ink-2); font-size: var(--t-12); }
.sums dd { font-weight: 600; }
.ref { display: block; color: var(--ink-2); font-size: var(--t-12); font-weight: 400; }
.waiting { opacity: 0.6; }
@media (max-width: 1080px) { .cols { grid-template-columns: minmax(0, 1fr); } .side { order: -1; } .dates { grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); } }
@media (max-width: 760px) { .sums { grid-template-columns: repeat(2, minmax(0, 1fr)); } .paper { padding: 16px; } .last { display: none; } .table th:nth-child(3), .table td:nth-child(3) { padding-right: 0; } }
@media (max-width: 420px) { .paper-head .logo { display: none; } }
@media print { .last { display: table-cell; } .cols { display: block; } }
</style>
