<!-- Monthly limits per category and how much of each is left. -->
<script setup lang="ts">
interface Budget { id: string; category: string; currency: string; limitCents: string; spentCents: string; state: 'ok' | 'warning' | 'over' }

const { t } = useI18n()
const { money, toInput, percent, dayKey } = useFormat()
const { category } = useLabels()
const toast = useToast()
useAppTitle(() => t('nav.budgets'))

const { data, error, refresh } = await useFetch<{ budgets: Budget[] }>('/api/budgets' as string, { headers: useApiHeaders() })
const budgets = computed(() => data.value?.budgets ?? [])
const share = (budget: Budget) => Number((BigInt(budget.spentCents) * 100n) / BigInt(budget.limitCents))
const left = (budget: Budget) => {
  const cents = BigInt(budget.limitCents) - BigInt(budget.spentCents)

  return cents < 0n ? t('budgets.over', { amount: money(-cents, budget.currency) }) : t('budgets.left', { amount: money(cents, budget.currency) })
}
/** Share of the month that has passed: spending ahead of this line runs out early. */
const [year, monthNumber, day] = dayKey(new Date()).split('-').map(Number) as [number, number, number]
const passed = Math.round((day / new Date(Date.UTC(year, monthNumber, 0)).getUTCDate()) * 100)

const editing = ref(false)
const form = reactive({ category: 'GROCERIES', currency: 'PLN', limit: '' })
const { errors, submitting, formError, submit, clear } = useFormErrors()
function open(budget?: Budget) {
  clear()
  Object.assign(form, budget ? { category: budget.category, currency: budget.currency, limit: toInput(budget.limitCents) } : { category: SPENDING_CATEGORIES.find((name) => !budgets.value.some((item) => item.category === name)) ?? 'GROCERIES', currency: 'PLN', limit: '' })
  editing.value = true
}
async function save() {
  const ok = await submit(() => $fetch<unknown>('/api/budgets' as string, { method: 'POST', body: form }))
  if (!ok) return
  toast.success(t('budgets.saved'))
  editing.value = false
  await refresh()
}
const removing = ref<Budget | null>(null)
async function remove() {
  await $fetch<unknown>(`/api/budgets/${removing.value!.id}` as string, { method: 'DELETE' }).then(
    () => toast.success(t('budgets.removed')),
    (failure) => toast.error(t('error.generic'), extractApiError(failure).message),
  )
  removing.value = null
  await refresh()
}
</script>

<template>
  <div class="page">
    <header class="page-head"><h1>{{ t('nav.budgets') }}</h1><UiButton icon="plus" @click="open()">{{ t('budgets.new') }}</UiButton></header>
    <FormAlert v-if="error" :text="t('error.generic')" />
    <section class="panel">
      <template v-if="budgets.length">
        <p class="small muted note"><span class="key" aria-hidden="true" />{{ t('budgets.passed', { share: percent(passed) }) }}</p>
        <ul class="list">
          <li v-for="budget in budgets" :key="budget.id">
            <span class="disc"><AppIcon :name="CATEGORY_ICONS[budget.category] ?? 'tag'" :size="20" /></span>
            <div class="main">
              <p class="line"><span class="strong">{{ category(budget.category) }}</span><span class="num strong" :class="{ bad: budget.state === 'over' }"><AppIcon v-if="budget.state !== 'ok'" name="alert-circle" :size="16" />{{ left(budget) }}</span></p>
              <UiMeter :value="share(budget)" :label="category(budget.category)" :tone="budget.state === 'over' ? 'alert' : 'brand'" :mark="passed" />
              <p class="small muted num">{{ t('budgets.of', { spent: money(budget.spentCents, budget.currency), limit: money(budget.limitCents, budget.currency) }) }}</p>
            </div>
            <UiIconButton icon="pencil" size="md" :label="t('budgets.change', { name: category(budget.category) })" @click="open(budget)" />
            <UiIconButton icon="trash" size="md" :label="t('budgets.remove', { name: category(budget.category) })" @click="removing = budget" />
          </li>
        </ul>
      </template>
      <EmptyState v-else icon="scale" :title="t('budgets.empty')" :text="t('budgets.emptyText')"><UiButton variant="secondary" @click="open()">{{ t('budgets.new') }}</UiButton></EmptyState>
    </section>

    <UiDialog :open="editing" :title="t('budgets.set')" @close="editing = false">
      <form id="budget" class="form" @submit.prevent="save">
        <FormAlert v-if="formError" :text="formError" />
        <UiField :label="t('entry.category')" :error="errors.category"><UiSelect v-model="form.category" :options="SPENDING_CATEGORIES.map((value) => ({ value, label: category(value), icon: CATEGORY_ICONS[value] }))" /></UiField>
        <UiField :label="t('budgets.limit')" :error="errors.limit"><UiInput v-model="form.limit" data-autofocus numeric inputmode="decimal" :suffix="form.currency" /></UiField>
        <UiSegmented v-model="form.currency" block :label="t('accounts.currency')" :options="['PLN', 'EUR', 'USD', 'GBP'].map((value) => ({ value, label: value }))" />
      </form>
      <template #footer><UiButton variant="secondary" size="xl" @click="editing = false">{{ t('ui.cancel') }}</UiButton><UiButton type="submit" form="budget" size="xl" :loading="submitting">{{ t('ui.save') }}</UiButton></template>
    </UiDialog>
    <ConfirmDialog :open="Boolean(removing)" :title="t('budgets.removeAsk')" :description="removing ? category(removing.category) : ''" :confirm-label="t('ui.remove')" danger @confirm="remove" @cancel="removing = null" />
  </div>
</template>

<style scoped>
.note { display: flex; align-items: center; gap: 8px; }
.key { width: 2px; height: 14px; border-radius: 1px; background: var(--ink-3); }
.list li { display: flex; align-items: center; gap: 14px; padding: 18px 0; }
.list li + li { border-top: 1px solid var(--line); }
.list li:last-child { padding-bottom: 6px; }
.disc { display: grid; place-items: center; flex-shrink: 0; width: 44px; height: 44px; border-radius: 50%; background: var(--fill); color: var(--ink-2); }
.main { display: grid; flex: 1; gap: 7px; min-width: 0; }
.line { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0 12px; }
.line .num { display: inline-flex; align-items: center; gap: 6px; }
.bad { color: var(--alert); }
@media (max-width: 480px) { .disc { display: none; } .list li { gap: 4px; } .main { margin-right: 8px; } }
</style>
