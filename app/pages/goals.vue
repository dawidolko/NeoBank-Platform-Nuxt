<!-- Savings goals with their own accounts, and the rules that fill them. -->
<script setup lang="ts">
interface Goal { id: string; name: string; targetCents: string; account: { id: string; iban: string; currency: string; balanceCents: string; status: string }; rules: Array<{ id: string; kind: string; percent: number | null; roundToCents: string | null; sourceAccount: { name: string } }> }

const { t, ts } = useI18n()
const { money, percent } = useFormat()
const toast = useToast()
useAppTitle(() => t('nav.goals'))

const [{ data, error, refresh }, { active: accounts, toOptions, refresh: refreshAccounts }] = await Promise.all([useFetch<{ goals: Goal[] }>('/api/goals' as string, { headers: useApiHeaders() }), useAccounts()])
const goals = computed(() => data.value?.goals ?? [])
const sources = (goal: Goal) => accounts.value.filter((account) => account.currency === goal.account.currency && account.id !== goal.account.id)
const progress = (goal: Goal) => Math.max(0, Number((BigInt(goal.account.balanceCents) * 100n) / BigInt(goal.targetCents)))
const missing = (goal: Goal) => BigInt(goal.targetCents) - BigInt(goal.account.balanceCents)
const reload = () => Promise.all([refresh(), refreshAccounts()])

const dialog = ref<{ kind: 'new' | 'add' | 'rule' | 'remove'; goal?: Goal } | null>(null)
const fresh = reactive({ name: '', target: '', currency: 'PLN' })
const adding = reactive({ sourceAccountId: '', amount: '' })
const rule = reactive({ kind: 'ROUND_UP', sourceAccountId: '', roundTo: '5', percent: 10 })
const { errors, submitting, formError, submit, clear } = useFormErrors()

function open(kind: NonNullable<typeof dialog.value>['kind'], goal?: Goal) {
  clear()
  Object.assign(fresh, { name: '', target: '', currency: 'PLN' })
  adding.amount = ''
  if (goal) adding.sourceAccountId = rule.sourceAccountId = sources(goal)[0]?.id ?? ''
  dialog.value = { kind, goal }
}
async function run(done: string, action: () => Promise<unknown>) {
  if (!(await submit(async () => { await action(); return true }))) return
  toast.success(done)
  dialog.value = null
  await reload()
}
const create = () => run(t('goals.created'), () => $fetch<unknown>('/api/goals' as string, { method: 'POST', body: fresh }))
const add = () => run(t('goals.added'), () => $fetch<unknown>('/api/transfers' as string, { method: 'POST', body: { ...adding, destinationIban: dialog.value!.goal!.account.iban, title: dialog.value!.goal!.name } }))
const addRule = () => run(t('goals.ruleOn'), () => $fetch<unknown>(`/api/goals/${dialog.value!.goal!.id}` as string, { method: 'POST', body: rule }))
const remove = async () => {
  await run(t('goals.removed'), () => $fetch<unknown>(`/api/goals/${dialog.value!.goal!.id}` as string, { method: 'DELETE' }))
  if (formError.value) toast.error(t('goals.notRemoved'), formError.value)
  dialog.value = null
}
const dropRule = (id: string) => $fetch<unknown>(`/api/goals/rules/${id}` as string, { method: 'DELETE' }).then(
  () => { toast.success(t('goals.ruleOff')); return refresh() },
  (failure) => { toast.error(t('error.generic'), extractApiError(failure).message) },
)
const ruleText = (item: Goal['rules'][number], goal: Goal) =>
  item.kind === 'ROUND_UP'
    ? t('goals.roundUp', { amount: money(item.roundToCents ?? 0, goal.account.currency), account: ts(item.sourceAccount.name) })
    : t('goals.share', { share: percent(item.percent ?? 0), account: ts(item.sourceAccount.name) })
const RING = 2 * Math.PI * 42
</script>

<template>
  <div class="page">
    <header class="page-head"><h1>{{ t('nav.goals') }}</h1><UiButton icon="plus" @click="open('new')">{{ t('goals.new') }}</UiButton></header>
    <FormAlert v-if="error" :text="t('error.generic')" />

    <div v-if="goals.length" class="goals">
      <article v-for="goal in goals" :key="goal.id" class="panel goal">
        <div class="ring" role="img" :aria-label="t('goals.reached', { share: percent(progress(goal)) })">
          <svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" class="track" /><circle cx="50" cy="50" r="42" class="value" :stroke-dasharray="`${(Math.min(100, progress(goal)) / 100) * RING} ${RING}`" /></svg>
          <span class="num">{{ percent(progress(goal)) }}</span>
        </div>
        <div class="main">
          <h2>{{ ts(goal.name) }}</h2>
          <p class="saved num">{{ money(goal.account.balanceCents, goal.account.currency) }}</p>
          <p class="small muted">{{ missing(goal) > 0n ? t('goals.missing', { target: money(goal.targetCents, goal.account.currency), left: money(missing(goal), goal.account.currency) }) : t('goals.done', { target: money(goal.targetCents, goal.account.currency) }) }}</p>
        </div>
        <ul v-if="goal.rules.length" class="rules">
          <li v-for="item in goal.rules" :key="item.id"><AppIcon name="repeat" :size="16" /><span>{{ ruleText(item, goal) }}</span><UiIconButton icon="x" size="sm" :label="t('goals.dropRule')" @click="dropRule(item.id)" /></li>
        </ul>
        <div class="buttons">
          <UiButton size="lg" icon="plus" @click="open('add', goal)">{{ t('goals.add') }}</UiButton>
          <UiButton size="lg" variant="secondary" @click="open('rule', goal)">{{ t('goals.rule') }}</UiButton>
          <UiIconButton icon="trash" size="lg" :label="t('goals.remove', { name: ts(goal.name) })" @click="open('remove', goal)" />
        </div>
      </article>
    </div>
    <section v-else class="panel"><EmptyState icon="piggy-bank" :title="t('goals.empty')" :text="t('goals.emptyText')"><UiButton variant="secondary" @click="open('new')">{{ t('goals.new') }}</UiButton></EmptyState></section>

    <UiDialog :open="dialog?.kind === 'new'" :title="t('goals.new')" :description="t('goals.newText')" @close="dialog = null">
      <form id="goal" class="form" @submit.prevent="create">
        <FormAlert v-if="formError" :text="formError" />
        <UiField :label="t('goals.name')" :error="errors.name"><UiInput v-model="fresh.name" data-autofocus maxlength="60" /></UiField>
        <UiField :label="t('goals.target')" :error="errors.target"><UiInput v-model="fresh.target" numeric inputmode="decimal" :suffix="fresh.currency" /></UiField>
        <UiSegmented v-model="fresh.currency" block :label="t('accounts.currency')" :options="['PLN', 'EUR', 'USD', 'GBP'].map((value) => ({ value, label: value }))" />
      </form>
      <template #footer><UiButton variant="secondary" size="xl" @click="dialog = null">{{ t('ui.cancel') }}</UiButton><UiButton type="submit" form="goal" size="xl" :loading="submitting">{{ t('goals.create') }}</UiButton></template>
    </UiDialog>

    <UiDialog :open="dialog?.kind === 'add'" :title="t('goals.addTo', { name: ts(dialog?.goal?.name) })" @close="dialog = null">
      <form v-if="dialog?.goal" id="add" class="form" @submit.prevent="add">
        <FormAlert v-if="formError" :text="formError" />
        <UiField :label="t('send.amount')" :error="errors.amount"><UiInput v-model="adding.amount" data-autofocus numeric inputmode="decimal" :suffix="dialog.goal.account.currency" /></UiField>
        <UiField :label="t('send.from')" :error="errors.sourceAccountId"><UiSelect v-model="adding.sourceAccountId" :options="toOptions(sources(dialog.goal))" /></UiField>
      </form>
      <template #footer><UiButton variant="secondary" size="xl" @click="dialog = null">{{ t('ui.cancel') }}</UiButton><UiButton type="submit" form="add" size="xl" :loading="submitting">{{ t('goals.add') }}</UiButton></template>
    </UiDialog>

    <UiDialog :open="dialog?.kind === 'rule'" :title="t('goals.ruleTitle')" :description="t('goals.ruleText')" @close="dialog = null">
      <form v-if="dialog?.goal" id="rule" class="form" @submit.prevent="addRule">
        <FormAlert v-if="formError" :text="formError" />
        <UiRadioCards v-model="rule.kind" :legend="t('goals.ruleKind')" :columns="1" :options="[{ value: 'ROUND_UP', label: t('goals.roundUpName'), hint: t('goals.roundUpHint') }, { value: 'DEPOSIT_SHARE', label: t('goals.shareName'), hint: t('goals.shareHint') }]" />
        <UiSegmented v-if="rule.kind === 'ROUND_UP'" v-model="rule.roundTo" block :label="t('goals.roundTo')" :options="['1', '5', '10'].map((value) => ({ value, label: `${value} ${dialog!.goal!.account.currency}` }))" />
        <UiField v-else :label="t('goals.percent')" :error="errors.percent"><UiSlider v-model="rule.percent" :min="1" :max="50" suffix="%" :label="t('goals.percent')" /></UiField>
        <UiField :label="t('goals.watched')" :error="errors.sourceAccountId"><UiSelect v-model="rule.sourceAccountId" :options="toOptions(sources(dialog.goal))" /></UiField>
      </form>
      <template #footer><UiButton variant="secondary" size="xl" @click="dialog = null">{{ t('ui.cancel') }}</UiButton><UiButton type="submit" form="rule" size="xl" :loading="submitting">{{ t('goals.ruleStart') }}</UiButton></template>
    </UiDialog>
    <ConfirmDialog :open="dialog?.kind === 'remove'" :title="t('goals.removeAsk')" :description="t('goals.removeText')" :confirm-label="t('ui.remove')" danger :pending="submitting" @confirm="remove" @cancel="dialog = null" />
  </div>
</template>

<style scoped>
.goals { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 420px), 1fr)); gap: 24px; }
.goal { display: grid; grid-template-columns: 104px minmax(0, 1fr); gap: 16px 20px; align-content: start; align-items: center; }
.ring { position: relative; display: grid; place-items: center; }
.ring svg { width: 104px; transform: rotate(-90deg); }
.ring circle { fill: none; stroke-width: 9; }
.track { stroke: var(--fill); }
.value { stroke: var(--brand); stroke-linecap: round; transition: stroke-dasharray var(--slow) var(--ease); }
.ring span { position: absolute; font-weight: 600; }
.saved { font-size: var(--t-24); font-weight: 600; letter-spacing: -0.02em; }
.rules, .buttons { grid-column: 1 / -1; }
.rules { border-top: 1px solid var(--line); }
.rules li { display: flex; align-items: center; gap: 10px; min-height: 48px; font-size: var(--t-14); }
.rules li + li { border-top: 1px solid var(--line); }
.rules svg { color: var(--ink-2); }
.rules span:nth-child(2) { flex: 1; }
.buttons { display: flex; align-items: center; gap: 8px; }
@media (max-width: 480px) { .buttons { display: grid; grid-template-columns: minmax(0, 1fr) auto; } .buttons > :first-child { grid-column: 1 / -1; } }
.buttons > :last-child { margin-left: auto; }
@media (max-width: 480px) { .goal { grid-template-columns: 80px minmax(0, 1fr); } .ring svg { width: 80px; } }
</style>
