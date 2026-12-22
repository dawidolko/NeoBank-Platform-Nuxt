<!-- Monthly category budgets with warnings at 80% and 100%. -->
<script setup lang="ts">
useSeoMeta({ title: 'Budgets | NeoBank demo', robots: 'noindex' })

interface Budget { id: string; category: string; currency: string; limitCents: string; spentCents: string; state: 'ok' | 'warning' | 'over' }

const { money, titleCase } = useFormat()
const toast = useToast()
const { data, pending, error, refresh } = await useFetch<{ budgets: Budget[] }>('/api/budgets', { headers: useApiHeaders() })
const budgets = computed(() => data.value?.budgets ?? [])

const categories = ['GROCERIES', 'TRANSPORT', 'ENTERTAINMENT', 'SHOPPING', 'BILLS', 'HEALTH', 'TRAVEL', 'OTHER']
const form = reactive({ category: 'GROCERIES', currency: 'PLN', limit: '' })
const { errors, submitting, submit } = useFormErrors()

async function save() {
  const ok = await submit(() => $fetch<unknown>('/api/budgets' as string, { method: 'POST', body: form }))
  if (!ok) return
  toast.success('Budget saved')
  form.limit = ''
  await refresh()
}

const removing = ref<Budget | null>(null)
async function remove() {
  if (!removing.value) return
  await $fetch<unknown>(`/api/budgets/${removing.value.id}` as string, { method: 'DELETE' }).then(
    () => toast.success('Budget removed'),
    (failure) => toast.error('Could not remove the budget', extractApiError(failure).message),
  )
  removing.value = null
  await refresh()
}

const share = (budget: Budget) => Math.min(100, Number((BigInt(budget.spentCents) * 100n) / BigInt(budget.limitCents)))
function verdict(budget: Budget) {
  const left = BigInt(budget.limitCents) - BigInt(budget.spentCents)
  if (budget.state === 'over') return `Over by ${money(-left, budget.currency)}`
  return `${budget.state === 'warning' ? 'Nearly there: ' : ''}${money(left, budget.currency)} left`
}
</script>

<template>
  <div class="stack">
    <div class="page-head">
      <div>
        <h1>Budgets</h1>
        <p class="muted">Card and outgoing payments this month, by category. You are warned at 80% and when you pass the limit.</p>
      </div>
    </div>

    <div v-if="pending" class="card"><SkeletonBlock :rows="5" /></div>
    <div v-else-if="error" class="alert alert-error" role="alert">
      Budgets could not be loaded. <button class="btn btn-sm" type="button" @click="refresh()">Try again</button>
    </div>
    <div v-else class="grid grid-2">
      <section class="card stack-sm" aria-label="Your budgets">
        <EmptyState v-if="!budgets.length" icon="chart-bar" title="No budgets yet" description="Set a limit and we will keep count." />
        <article v-for="budget in budgets" :key="budget.id" class="budget">
          <div class="row-between">
            <h2 class="card-title">{{ titleCase(budget.category) }}</h2>
            <button class="btn btn-ghost btn-icon" type="button" :aria-label="`Remove the ${titleCase(budget.category)} budget`" @click="removing = budget">
              <AppIcon name="trash" :size="16" />
            </button>
          </div>
          <p class="small"><strong class="money">{{ money(budget.spentCents, budget.currency) }}</strong> of <span class="money">{{ money(budget.limitCents, budget.currency) }}</span></p>
          <div class="meter" :class="{ 'is-warning': budget.state === 'warning', 'is-danger': budget.state === 'over' }" role="progressbar" :aria-label="`${titleCase(budget.category)} budget used`" :aria-valuenow="share(budget)" aria-valuemin="0" aria-valuemax="100">
            <span :style="{ width: `${share(budget)}%` }" />
          </div>
          <p class="small" :class="`is-${budget.state}`">
            <AppIcon v-if="budget.state !== 'ok'" name="alert-circle" :size="14" />
            {{ verdict(budget) }}
          </p>
        </article>
      </section>

      <section class="card">
        <h2 class="card-title">Set a budget</h2>
        <form class="stack-sm" novalidate @submit.prevent="save">
          <FormField v-slot="{ id }" label="Category">
            <select :id="id" v-model="form.category" class="select">
              <option v-for="c in categories" :key="c" :value="c">{{ titleCase(c) }}</option>
            </select>
          </FormField>
          <FormField v-slot="{ id }" label="Currency">
            <select :id="id" v-model="form.currency" class="select">
              <option v-for="code in ['PLN', 'EUR', 'USD', 'GBP']" :key="code">{{ code }}</option>
            </select>
          </FormField>
          <FormField v-slot="{ id }" label="Monthly limit" :error="errors.limit" hint="Saving a category again replaces its limit">
            <input :id="id" v-model="form.limit" class="input" inputmode="decimal" placeholder="800">
          </FormField>
          <button class="btn btn-block" type="submit" :disabled="submitting">Save budget</button>
        </form>
      </section>
    </div>

    <ConfirmDialog
      :open="removing !== null"
      title="Remove this budget?"
      description="You will stop getting warnings for this category. Past payments are not affected."
      confirm-label="Remove budget"
      tone="danger"
      @confirm="remove"
      @cancel="removing = null"
    />
  </div>
</template>

<style scoped>
.budget { display: flex; flex-direction: column; gap: var(--space-2); }
.budget + .budget { border-top: 1px solid var(--border); padding-top: var(--space-4); }
.is-warning { color: var(--warning); font-weight: var(--weight-semibold); }
.is-over { color: var(--danger); font-weight: var(--weight-semibold); }
.card-title { margin-bottom: var(--space-1); }
</style>
