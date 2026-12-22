<!-- Savings goals with round-ups and share-of-deposit rules. -->
<script setup lang="ts">
useSeoMeta({ title: 'Savings goals | NeoBank demo', robots: 'noindex' })

interface Goal {
  id: string
  name: string
  targetCents: string
  account: { id: string; iban: string; currency: string; balanceCents: string; status: string }
  rules: Array<{ id: string; kind: string; percent: number | null; roundToCents: string | null; sourceAccount: { name: string } }>
}
interface Account { id: string; name: string; currency: string; status: string }

const { money } = useFormat()
const toast = useToast()
const ledger = useLedger()
const headers = useApiHeaders()
const [{ data, pending, error, refresh }, { data: accountData, refresh: refreshAccounts }] = await Promise.all([
  useFetch<{ goals: Goal[] }>('/api/goals' as string, { headers }),
  useFetch<{ accounts: Account[] }>('/api/accounts', { headers }),
])

const goals = computed(() => data.value?.goals ?? [])
const sources = (goal: Goal) =>
  (accountData.value?.accounts ?? []).filter((a) => a.status === 'ACTIVE' && a.currency === goal.account.currency && a.id !== goal.account.id)

const progress = (goal: Goal) => {
  const value = Number((BigInt(goal.account.balanceCents) * 100n) / BigInt(goal.targetCents))
  return Math.min(100, Math.max(0, value))
}

const form = reactive({ name: '', target: '', currency: 'PLN' })
const create = useFormErrors()
async function createGoal() {
  const ok = await create.submit(() => $fetch<unknown>('/api/goals' as string, { method: 'POST', body: form }))
  if (!ok) return
  toast.success('Goal created', form.name)
  form.name = form.target = ''
  await Promise.all([refresh(), refreshAccounts()])
}

const active = ref<{ goal: Goal; mode: 'add' | 'rule' } | null>(null)
const money_ = reactive({ sourceAccountId: '', amount: '' })
const rule = reactive({ kind: 'ROUND_UP', sourceAccountId: '', roundTo: '5', percent: 10 })
const dialog = useFormErrors()

function openDialog(goal: Goal, mode: 'add' | 'rule') {
  dialog.clear()
  money_.sourceAccountId = rule.sourceAccountId = sources(goal)[0]?.id ?? ''
  money_.amount = ''
  active.value = { goal, mode }
}

async function saveDialog() {
  const current = active.value
  if (!current) return
  const ok = await dialog.submit(() =>
    current.mode === 'add'
      ? $fetch<unknown>('/api/transfers' as string, {
          method: 'POST',
          body: { ...money_, destinationIban: current.goal.account.iban, title: `Savings: ${current.goal.name}` },
        })
      : $fetch<unknown>(`/api/goals/${current.goal.id}` as string, { method: 'POST', body: rule }),
  )
  if (!ok) return
  toast.success(current.mode === 'add' ? 'Money saved' : 'Rule is on')
  active.value = null
  await refresh()
}

async function removeRule(id: string) {
  await $fetch<unknown>(`/api/goals/rules/${id}` as string, { method: 'DELETE' }).then(
    () => toast.success('Rule switched off'),
    (failure) => toast.error('Could not remove the rule', extractApiError(failure).message),
  )
  await refresh()
}

const removing = ref<Goal | null>(null)
async function removeGoal() {
  if (!removing.value) return
  await $fetch<unknown>(`/api/goals/${removing.value.id}` as string, { method: 'DELETE' }).then(
    () => toast.success('Goal removed'),
    (failure) => toast.error('Could not remove the goal', extractApiError(failure).message),
  )
  removing.value = null
  await refresh()
}
</script>

<template>
  <div class="stack">
    <div class="page-head">
      <div>
        <h1>Savings goals</h1>
        <p class="muted">Each goal is a real savings account. Rules book real transfers into it, and never overdraw.</p>
      </div>
    </div>

    <div v-if="pending" class="card"><SkeletonBlock :rows="5" /></div>
    <div v-else-if="error" class="alert alert-error" role="alert">
      Goals could not be loaded. <button class="btn btn-sm" type="button" @click="refresh()">Try again</button>
    </div>

    <div v-else class="grid grid-2">
      <article v-for="goal in goals" :key="goal.id" class="card stack-sm">
        <div class="row-between">
          <h2 class="card-title">{{ goal.name }}</h2>
          <span class="badge badge-primary">{{ progress(goal) }}%</span>
        </div>
        <p class="big">
          <button type="button" class="ledger-link money" @click="ledger.openAccount(goal.account.id)">{{ money(goal.account.balanceCents, goal.account.currency) }}</button>
          <span class="muted small">of {{ money(goal.targetCents, goal.account.currency) }}</span>
        </p>
        <div class="meter" role="progressbar" :aria-label="`${goal.name} progress`" :aria-valuenow="progress(goal)" aria-valuemin="0" aria-valuemax="100">
          <span :style="{ width: `${progress(goal)}%` }" />
        </div>
        <ul v-if="goal.rules.length" class="rules">
          <li v-for="item in goal.rules" :key="item.id">
            <span class="small">
              {{ item.kind === 'ROUND_UP'
                ? `Round card payments from ${item.sourceAccount.name} up to the next ${money(item.roundToCents ?? '0', goal.account.currency)}`
                : `Save ${item.percent}% of every deposit into ${item.sourceAccount.name}` }}
            </span>
            <button class="btn btn-ghost btn-icon" type="button" :aria-label="`Switch off this rule of ${goal.name}`" @click="removeRule(item.id)">
              <AppIcon name="x" :size="16" />
            </button>
          </li>
        </ul>
        <div class="row actions">
          <button class="btn btn-sm" type="button" @click="openDialog(goal, 'add')">Add money</button>
          <button class="btn btn-secondary btn-sm" type="button" @click="openDialog(goal, 'rule')">Add a rule</button>
          <button class="btn btn-ghost btn-sm" type="button" @click="removing = goal">Remove goal</button>
        </div>
      </article>

      <section class="card">
        <h2 class="card-title">{{ goals.length ? 'Another goal' : 'Your first goal' }}</h2>
        <form class="stack-sm" novalidate @submit.prevent="createGoal">
          <p v-if="create.errors.value.form" class="alert alert-error" role="alert">{{ create.errors.value.form }}</p>
          <FormField v-slot="{ id }" label="What are you saving for?" :error="create.errors.value.name">
            <input :id="id" v-model="form.name" class="input" placeholder="Holiday in Lisbon">
          </FormField>
          <FormField v-slot="{ id }" label="Target amount" :error="create.errors.value.target">
            <input :id="id" v-model="form.target" class="input" inputmode="decimal" placeholder="5000">
          </FormField>
          <FormField v-slot="{ id }" label="Currency">
            <select :id="id" v-model="form.currency" class="select">
              <option v-for="code in ['PLN', 'EUR', 'USD', 'GBP']" :key="code">{{ code }}</option>
            </select>
          </FormField>
          <button class="btn btn-block" type="submit" :disabled="create.submitting.value">Create goal</button>
        </form>
      </section>
    </div>

    <AppModal :open="active !== null" :title="active?.mode === 'rule' ? 'Add a rule' : 'Add money'" @close="active = null">
      <form v-if="active" class="stack-sm" novalidate @submit.prevent="saveDialog">
        <p v-if="dialog.errors.value.form" class="alert alert-error" role="alert">{{ dialog.errors.value.form }}</p>
        <p v-if="!sources(active.goal).length" class="alert alert-info">
          Open a second {{ active.goal.account.currency }} account to save from.
        </p>
        <template v-if="active.mode === 'add'">
          <FormField v-slot="{ id }" label="From" :error="dialog.errors.value.sourceAccountId">
            <select :id="id" v-model="money_.sourceAccountId" class="select">
              <option v-for="a in sources(active.goal)" :key="a.id" :value="a.id">{{ a.name }}</option>
            </select>
          </FormField>
          <FormField v-slot="{ id }" label="Amount" :error="dialog.errors.value.amount">
            <input :id="id" v-model="money_.amount" class="input" inputmode="decimal">
          </FormField>
        </template>
        <template v-else>
          <FormField v-slot="{ id }" label="Rule">
            <select :id="id" v-model="rule.kind" class="select">
              <option value="ROUND_UP">Round up card payments</option>
              <option value="DEPOSIT_SHARE">Save part of every deposit</option>
            </select>
          </FormField>
          <FormField v-slot="{ id }" label="Watch this account" :error="dialog.errors.value.sourceAccountId">
            <select :id="id" v-model="rule.sourceAccountId" class="select">
              <option v-for="a in sources(active.goal)" :key="a.id" :value="a.id">{{ a.name }}</option>
            </select>
          </FormField>
          <FormField v-if="rule.kind === 'ROUND_UP'" v-slot="{ id }" label="Round up to the next">
            <select :id="id" v-model="rule.roundTo" class="select">
              <option value="1">1</option>
              <option value="5">5</option>
              <option value="10">10</option>
            </select>
          </FormField>
          <FormField v-else v-slot="{ id }" label="Percent of each deposit" :error="dialog.errors.value.percent">
            <input :id="id" v-model.number="rule.percent" class="input" type="number" min="1" max="50">
          </FormField>
        </template>
        <button class="btn btn-block" type="submit" :disabled="dialog.submitting.value || !sources(active.goal).length">
          {{ active.mode === 'add' ? 'Save the money' : 'Turn the rule on' }}
        </button>
      </form>
    </AppModal>

    <ConfirmDialog
      :open="removing !== null"
      title="Remove this goal?"
      description="Its rules stop. The savings account and the money in it stay where they are."
      confirm-label="Remove goal"
      tone="danger"
      @confirm="removeGoal"
      @cancel="removing = null"
    />
  </div>
</template>

<style scoped>
.big { display: flex; align-items: baseline; gap: var(--space-2); flex-wrap: wrap; font-size: var(--text-2xl); font-weight: var(--weight-bold); }
.rules { list-style: none; margin: 0; padding: 0; }
.rules li { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); border-top: 1px solid var(--border); padding: var(--space-1) 0; }
.actions { flex-wrap: wrap; }
.card-title { margin-bottom: var(--space-2); }
</style>
