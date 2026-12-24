<!-- Household budget: the reader fills in a month and sees what is left and how it splits. -->
<script setup lang="ts">
import { BUDGET_ROWS, planBudget, type BudgetGroup, type BudgetKey } from '~~/shared/householdBudget'

const { t, locale } = useI18n()
const { moneyShort, percent } = useFormat()
const KEY = 'neobank-household-budget'
const EXAMPLE = { income: '8000', home: '2400', food: '1500', transport: '450', health: '150', loans: '0', fun: '500', shopping: '600', travel: '400', savings: '1200' }
const form = reactive<Record<'income' | BudgetKey, string>>({ ...EXAMPLE })
const number = (value: string) => Number(String(value).replace(/\s/g, '').replace(',', '.'))
const plan = computed(() => planBudget(number(form.income), Object.fromEntries(BUDGET_ROWS.map((row) => [row.key, number(form[row.key])]))))
const groups: BudgetGroup[] = ['needs', 'wants', 'savings']
const show = (value: number) => moneyShort(value * 100)

onMounted(() => {
  try { Object.assign(form, JSON.parse(localStorage.getItem(KEY) ?? '{}')) } catch { /* A damaged note is simply ignored. */ }
  watch(form, (value) => localStorage.setItem(KEY, JSON.stringify(value)))
})
const clear = (example: boolean) => { for (const key of Object.keys(form) as Array<keyof typeof form>) form[key] = example ? EXAMPLE[key] : '' }

const csv = computed(() => {
  const rows = [[t('budget.income'), form.income], ...BUDGET_ROWS.map((row) => [t(`budget.row.${row.key}`), form[row.key] || '0']), [t('budget.left'), String(plan.value.left)]]

  return `data:text/csv;charset=utf-8,${encodeURIComponent(`\uFEFF${rows.map((row) => row.map((cell) => `"${cell!.replace(/"/g, '""')}"`).join(locale.value === 'pl' ? ';' : ',')).join('\r\n')}`)}`
})
</script>

<template>
  <ToolBox>
    <div class="grid">
      <form class="form" @submit.prevent>
        <UiField :label="t('budget.income')"><UiInput v-model="form.income" numeric inputmode="decimal" suffix="PLN" /></UiField>
        <fieldset v-for="group in groups" :key="group">
          <legend>{{ t(`budget.${group}`) }}</legend>
          <div class="fields"><UiField v-for="row in BUDGET_ROWS.filter((item) => item.group === group)" :key="row.key" :label="t(`budget.row.${row.key}`)"><UiInput v-model="form[row.key]" numeric inputmode="decimal" suffix="PLN" size="lg" /></UiField></div>
        </fieldset>
      </form>
      <div class="result">
        <p class="muted">{{ t(plan.left < 0 ? 'budget.short' : 'budget.left') }}</p>
        <p class="left num" :class="{ bad: plan.left < 0 }" role="status">{{ show(Math.abs(plan.left)) }}</p>
        <p class="small muted">{{ t('budget.year', { amount: show(Math.max(0, plan.groups.savings.amount + plan.left) * 12) }) }}</p>
        <ul>
          <li v-for="group in groups" :key="group">
            <p><span class="strong">{{ t(`budget.${group}`) }}</span><span class="num">{{ show(plan.groups[group].amount) }}, {{ percent(plan.groups[group].share) }}</span></p>
            <UiMeter :value="plan.groups[group].share" :label="t(`budget.${group}`)" :mark="{ needs: 50, wants: 30, savings: 20 }[group]" />
            <p class="small muted">{{ t('budget.target', { amount: show(plan.groups[group].target), share: percent({ needs: 50, wants: 30, savings: 20 }[group]) }) }}</p>
          </li>
        </ul>
        <div class="actions"><UiButton variant="secondary" icon="download" :href="csv" :download="t('budget.file')">CSV</UiButton><UiButton variant="quiet" @click="clear(!form.income)">{{ t(form.income ? 'budget.clear' : 'budget.example') }}</UiButton></div>
        <p class="small muted">{{ t('budget.private') }}</p>
      </div>
    </div>
  </ToolBox>
</template>

<style scoped>
.grid { display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); gap: 40px; }
fieldset { min-width: 0; margin: 0; padding: 0; border: 0; }
legend { padding: 8px 0; font-weight: 600; }
.fields { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.result { align-self: start; display: grid; gap: 4px; }
.left { font-size: var(--t-40); font-weight: 600; letter-spacing: -0.035em; line-height: 1.15; }
.bad { color: var(--alert); }
.result ul { display: grid; gap: 20px; margin: 20px 0; }
.result li { display: grid; gap: 7px; }
.result li p:first-child { display: flex; justify-content: space-between; gap: 12px; }
@media (max-width: 860px) { .grid { grid-template-columns: minmax(0, 1fr); gap: 24px; } }
@media (max-width: 380px) { .fields { grid-template-columns: minmax(0, 1fr); } }
</style>
