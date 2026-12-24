<!-- Overview: what I have, what moved lately, and the blocks the customer chose, in their own order. -->
<script setup lang="ts">
import type { EntryLike } from '~/components/EntryRow.vue'
import type { BankAccount } from '~/composables/useAccounts'
import type { OverviewBlock, OverviewLayout } from '~~/shared/overview'

interface Dashboard {
  accounts: BankAccount[]
  recentEntries: EntryLike[]
  layout: OverviewLayout
  summary: {
    balancesByCurrency: Record<string, string>
    flowByCurrency: Record<string, { inflowCents: string; outflowCents: string }>
    primaryCurrency: string
    balanceTrend: Array<{ date: string; balanceCents: string }>
  }
}
interface Budget { id: string; category: string; currency: string; limitCents: string; spentCents: string; state: string }
interface Goal { id: string; name: string; targetCents: string; account: { currency: string; balanceCents: string } }
interface Order { id: string; recipientName: string; title: string; amountCents: string; status: string; nextRunAt: string; sourceAccount: { currency: string } }

const { t, ts } = useI18n()
const { user } = useAuth()
const { money, moneyShort, signedMoney, date, toMajorUnits, maskIban } = useFormat()
const { category } = useLabels()
const toast = useToast()
useAppTitle(() => t('nav.overview'))

const headers = useApiHeaders()
const [{ data, error }, { data: spending }, { data: budgetData }, { data: goalData }, { data: orderData }, { data: requestData }] = await Promise.all([
  useFetch<Dashboard>('/api/dashboard' as string, { headers }),
  useFetch<{ currency: string; totalCents: string; categories: Array<{ category: string; amountCents: string; previousCents: string }> }>('/api/analytics/spending' as string, { headers, query: { days: 30 } }),
  useFetch<{ budgets: Budget[] }>('/api/budgets' as string, { headers }),
  useFetch<{ goals: Goal[] }>('/api/goals' as string, { headers }),
  useFetch<{ orders: Order[] }>('/api/standing-orders' as string, { headers }),
  useFetch<{ incoming: Array<{ status: string }> }>('/api/requests' as string, { headers }),
])

const summary = computed(() => data.value?.summary)
const currency = computed(() => summary.value?.primaryCurrency ?? 'PLN')
const others = computed(() => Object.entries(summary.value?.balancesByCurrency ?? {}).filter(([code]) => code !== currency.value))
const flow = computed(() => summary.value?.flowByCurrency[currency.value])
const trend = computed(() => (summary.value?.balanceTrend ?? []).map((point) => ({ label: date(point.date), value: toMajorUnits(point.balanceCents), text: money(point.balanceCents, currency.value) })))
/** A new customer has nothing to draw yet, only a first step to take. */
const untouched = computed(() => Boolean(accounts.value.length) && !data.value?.recentEntries.length)
const change = computed(() => {
  const points = summary.value?.balanceTrend ?? []

  return points.length ? BigInt(points.at(-1)!.balanceCents) - BigInt(points[0]!.balanceCents) : 0n
})
const waiting = computed(() => (requestData.value?.incoming ?? []).filter((request) => request.status === 'PENDING').length)

const accounts = computed(() => (data.value?.accounts ?? []).filter((account) => account.status !== 'CLOSED'))
const topCategories = computed(() => (spending.value?.categories ?? []).slice(0, 5).map((row) => ({
  key: row.category, label: category(row.category), icon: CATEGORY_ICONS[row.category], value: Number(row.amountCents), previous: Number(row.previousCents),
  text: money(row.amountCents, spending.value!.currency), to: `/transactions?category=${row.category}`,
})))
const budgets = computed(() => (budgetData.value?.budgets ?? []).slice(0, 4))
const goals = computed(() => (goalData.value?.goals ?? []).slice(0, 4))
const upcoming = computed(() => (orderData.value?.orders ?? []).filter((order) => order.status === 'ACTIVE').slice(0, 4))
const share = (part: string, whole: string) => (BigInt(whole) > 0n ? Number((BigInt(part) * 100n) / BigInt(whole)) : 0)

const labels = computed<Record<OverviewBlock, string>>(() => ({
  accounts: t('nav.accounts'), activity: t('overview.activity'), spending: t('overview.spending'),
  budgets: t('nav.budgets'), goals: t('nav.goals'), upcoming: t('overview.upcoming'),
}))
const layout = ref<OverviewLayout>(data.value?.layout ?? { order: [], hidden: [] })
const blocks = computed(() => layout.value.order.filter((block) => !layout.value.hidden.includes(block)))
const links: Record<OverviewBlock, string> = { accounts: '/accounts', activity: '/transactions', spending: '/insights', budgets: '/budgets', goals: '/goals', upcoming: '/standing-orders' }

const editing = ref(false)
const saving = ref(false)
const draft = ref<OverviewLayout>({ order: [], hidden: [] })
function edit() {
  draft.value = { order: [...layout.value.order], hidden: [...layout.value.hidden] }
  editing.value = true
}
function toggle(block: OverviewBlock) {
  const { hidden } = draft.value
  draft.value.hidden = hidden.includes(block) ? hidden.filter((other) => other !== block) : [...hidden, block]
}
async function save() {
  saving.value = true
  await $fetch<{ layout: OverviewLayout }>('/api/profile/overview' as string, { method: 'PATCH', body: draft.value }).then(
    (answer) => {
      layout.value = answer.layout
      editing.value = false
    },
    (failure) => toast.error(t('error.generic'), extractApiError(failure).message),
  )
  saving.value = false
}
</script>

<template>
  <div class="page">
    <header class="page-head">
      <h1>{{ t('overview.hello', { name: user?.firstName ?? '' }) }}</h1>
      <UiButton variant="quiet" size="md" icon="sliders" @click="edit">{{ t('overview.edit') }}</UiButton>
    </header>

    <FormAlert v-if="error" :text="t('error.generic')" />

    <NuxtLink v-if="waiting" to="/requests" class="waiting"><AppIcon name="arrow-down-left" :size="20" /><span>{{ t('overview.waiting', { n: waiting }) }}</span><AppIcon name="chevron-right" :size="18" /></NuxtLink>

    <section class="panel total" :aria-label="t('overview.total')">
      <div class="figures">
        <p class="muted">{{ t('overview.totalIn', { currency }) }}</p>
        <p class="amount num">{{ money(summary?.balancesByCurrency[currency] ?? 0, currency) }}</p>
        <p class="small muted num">{{ t('overview.change', { amount: signedMoney(change, currency) }) }}</p>
        <ul v-if="others.length" class="others"><li v-for="[code, cents] in others" :key="code" class="num">{{ money(cents, code) }}</li></ul>
        <dl v-if="flow" class="flow">
          <div><dt>{{ t('overview.in') }}</dt><dd class="num">{{ money(flow.inflowCents, currency) }}</dd></div>
          <div><dt>{{ t('overview.out') }}</dt><dd class="num">{{ money(flow.outflowCents, currency) }}</dd></div>
        </dl>
        <div class="quick">
          <UiButton to="/transfer" icon="send" size="xl">{{ t('nav.send') }}</UiButton>
          <UiButton to="/requests" variant="secondary" size="xl">{{ t('overview.request') }}</UiButton>
          <UiButton to="/exchange" variant="secondary" size="xl">{{ t('overview.exchange') }}</UiButton>
        </div>
      </div>
      <EmptyState v-if="untouched" icon="wallet" :title="t('overview.start')" :text="t('overview.startText')"><UiButton :to="`/accounts/${accounts[0]!.id}?top=1`" variant="secondary" size="xl" icon="plus">{{ t('account.top') }}</UiButton></EmptyState>
      <ChartLineChart v-else-if="trend.length > 1" :points="trend" :label="t('overview.chart')" :axis="(value) => moneyShort(Math.round(value * 100), currency)" :height="248" class="trend" />
    </section>

    <div class="blocks">
      <section v-for="block in blocks" :key="block" class="panel block">
        <header class="panel-head"><h2>{{ labels[block] }}</h2><UiButton :to="links[block]" variant="quiet" size="sm">{{ t('ui.seeAll') }}<span class="sr-only">: {{ labels[block] }}</span></UiButton></header>

        <ul v-if="block === 'accounts'" class="rows">
          <li v-for="account in accounts" :key="account.id">
            <NuxtLink :to="`/accounts/${account.id}`" class="row">
              <MerchantMark :name="account.name" :icon="account.type === 'SAVINGS' ? 'piggy-bank' : 'wallet'" />
              <span class="text"><span class="strong clip">{{ ts(account.name) }}</span><span class="small muted num">{{ maskIban(account.iban) }}</span></span>
              <span class="num strong">{{ money(account.balanceCents, account.currency) }}</span>
            </NuxtLink>
          </li>
        </ul>

        <template v-else-if="block === 'activity'">
          <ul v-if="data?.recentEntries.length" class="rows"><li v-for="entry in data.recentEntries" :key="entry.id"><EntryRow :entry="entry" when /></li></ul>
          <EmptyState v-else compact icon="receipt" :title="t('activity.empty')" :text="t('activity.emptyText')" />
        </template>

        <template v-else-if="block === 'spending'">
          <template v-if="topCategories.length">
            <p class="small muted note">{{ t('overview.spendingNote', { amount: money(spending!.totalCents, spending!.currency) }) }}</p>
            <ChartBarList :rows="topCategories" />
          </template>
          <EmptyState v-else compact icon="chart-bar" :title="t('insights.empty')" :text="t('insights.emptyText')" />
        </template>

        <template v-else-if="block === 'budgets'">
          <ul v-if="budgets.length" class="meters">
            <li v-for="budget in budgets" :key="budget.id">
              <p><span class="strong">{{ category(budget.category) }}</span><span class="num small muted">{{ t('budgets.of', { spent: money(budget.spentCents, budget.currency), limit: money(budget.limitCents, budget.currency) }) }}</span></p>
              <UiMeter :value="share(budget.spentCents, budget.limitCents)" :label="category(budget.category)" :tone="budget.state === 'over' ? 'alert' : 'brand'" />
            </li>
          </ul>
          <EmptyState v-else compact icon="scale" :title="t('budgets.empty')" :text="t('budgets.emptyText')"><UiButton to="/budgets" variant="secondary">{{ t('budgets.new') }}</UiButton></EmptyState>
        </template>

        <template v-else-if="block === 'goals'">
          <ul v-if="goals.length" class="meters">
            <li v-for="goal in goals" :key="goal.id">
              <p><span class="strong">{{ ts(goal.name) }}</span><span class="num small muted">{{ t('budgets.of', { spent: money(goal.account.balanceCents, goal.account.currency), limit: money(goal.targetCents, goal.account.currency) }) }}</span></p>
              <UiMeter :value="share(goal.account.balanceCents, goal.targetCents)" :label="ts(goal.name)" />
            </li>
          </ul>
          <EmptyState v-else compact icon="piggy-bank" :title="t('goals.empty')" :text="t('goals.emptyText')"><UiButton to="/goals" variant="secondary">{{ t('goals.new') }}</UiButton></EmptyState>
        </template>

        <template v-else>
          <ul v-if="upcoming.length" class="rows">
            <li v-for="order in upcoming" :key="order.id" class="row flat">
              <MerchantMark :name="order.recipientName" />
              <span class="text"><span class="strong clip">{{ ts(order.recipientName) }}</span><span class="small muted clip">{{ ts(order.title) }}, {{ date(order.nextRunAt) }}</span></span>
              <span class="num strong">{{ money(order.amountCents, order.sourceAccount.currency) }}</span>
            </li>
          </ul>
          <EmptyState v-else compact icon="calendar-clock" :title="t('standing.empty')" :text="t('standing.emptyText')"><UiButton to="/standing-orders" variant="secondary">{{ t('standing.new') }}</UiButton></EmptyState>
        </template>
      </section>
    </div>

    <UiDialog :open="editing" :title="t('overview.edit')" :description="t('overview.editText')" @close="editing = false">
      <ReorderList v-model="draft.order" :labels="labels" :hidden="draft.hidden" @toggle="toggle" />
      <template #footer>
        <UiButton variant="secondary" size="xl" @click="editing = false">{{ t('ui.cancel') }}</UiButton>
        <UiButton size="xl" :loading="saving" @click="save">{{ t('ui.save') }}</UiButton>
      </template>
    </UiDialog>
  </div>
</template>

<style scoped>
.waiting { display: flex; align-items: center; gap: 12px; min-height: 48px; padding: 8px 16px; border-radius: var(--r-tile); background: var(--brand-tint); color: var(--brand-ink); font-weight: 600; }
.waiting span { flex: 1; }
.waiting:hover { background: var(--brand-tint-hover); text-decoration: none; }
.total { display: grid; grid-template-columns: minmax(0, 380px) minmax(0, 1fr); gap: 36px; align-items: center; padding: 28px; }
.amount { font-size: var(--t-40); font-weight: 600; letter-spacing: -0.035em; line-height: 1.15; }
.others { display: flex; flex-wrap: wrap; gap: 4px 20px; margin-top: 10px; font-weight: 500; }
.flow { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; margin: 18px 0; padding: 14px 0 0; border-top: 1px solid var(--line); }
.flow dt { color: var(--ink-2); font-size: var(--t-13); }
.flow dd { font-weight: 600; }
.quick { display: flex; flex-wrap: wrap; gap: 8px; }
.quick > * { flex: 1 1 auto; padding-inline: 14px; }
.blocks { columns: 2; column-gap: 24px; margin-bottom: -24px; }
.block { margin-bottom: 24px; break-inside: avoid; }
.rows { margin-inline: -10px; }
.row { display: flex; align-items: center; gap: 12px; min-height: 60px; padding: 8px 10px; border-radius: var(--r-tile); color: var(--ink); text-decoration: none; }
a.row:hover { background: var(--ground); }
.text { display: grid; flex: 1; min-width: 0; }
.note { margin: -6px 0 6px; }
.meters { display: grid; gap: 18px; padding-block: 6px; }
.meters p { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 2px 12px; margin-bottom: 7px; }
@media (max-width: 1080px) { .total { grid-template-columns: minmax(0, 1fr); gap: 20px; } }
@media (max-width: 760px) {
  .blocks { columns: 1; }
  .block { margin-bottom: 20px; }
  .total { padding: 18px 16px; }
  .amount { font-size: 2.125rem; }
  .quick { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .quick > :first-child { grid-column: 1 / -1; }
}
</style>
