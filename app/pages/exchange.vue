<!-- Currency exchange between your own accounts at demonstration rates. -->
<script setup lang="ts">
useSeoMeta({ title: 'Exchange | NeoBank demo', robots: 'noindex' })

const { money } = useFormat()
const toast = useToast()
const ledger = useLedger()
const headers = useApiHeaders()
const [{ data: accountData, pending, refresh }, { data: rateData }] = await Promise.all([
  useFetch<{ accounts: Array<{ id: string; name: string; currency: string; status: string; balanceCents: string }> }>('/api/accounts', { headers }),
  useFetch<{ rates: Record<string, string> }>('/api/exchange', { headers }),
])

const accounts = computed(() => (accountData.value?.accounts ?? []).filter((account) => account.status === 'ACTIVE'))
const rates = computed(() => rateData.value?.rates ?? {})
const form = reactive({ fromAccountId: '', toAccountId: '', amount: '100' })

const from = computed(() => accounts.value.find((a) => a.id === form.fromAccountId))
const to = computed(() => accounts.value.find((a) => a.id === form.toAccountId))

watchEffect(() => {
  form.fromAccountId ||= accounts.value[0]?.id ?? ''
  if (!to.value || to.value.currency === from.value?.currency) {
    form.toAccountId = accounts.value.find((a) => a.currency !== from.value?.currency)?.id ?? ''
  }
})

const preview = computed(() => {
  const match = form.amount.trim().replace(',', '.').match(/^(\d+)(?:\.(\d{1,2}))?$/)
  if (!match || !from.value || !to.value) return null
  const cents = BigInt(match[1]!) * 100n + BigInt((match[2] ?? '').padEnd(2, '0') || '0')

  return (cents * BigInt(rates.value[from.value.currency] ?? 0)) / BigInt(rates.value[to.value.currency] ?? 1)
})

const { errors, submitting, submit } = useFormErrors()

async function exchange() {
  const result = await submit(() => $fetch<{ transferId: string; convertedCents: string }>('/api/exchange', { method: 'POST', body: form }))
  if (!result) return
  toast.success('Exchanged', `${money(result.convertedCents, to.value?.currency)} received`)
  await refresh()
  ledger.openTransfer(result.transferId)
}

const pln = (rate: string) => (Number(rate) / 1_000_000).toFixed(2)
</script>

<template>
  <div class="stack">
    <div class="page-head">
      <div>
        <h1>Currency exchange</h1>
        <p class="muted">Move money between your own accounts. It is booked as four ledger entries, two in each currency.</p>
      </div>
    </div>

    <div v-if="pending" class="card"><SkeletonBlock :rows="5" /></div>
    <div v-else class="grid grid-2">
      <section class="card">
        <div v-if="errors.form" class="alert alert-error" role="alert">{{ errors.form }}</div>
        <EmptyState
          v-if="!accounts.some((a) => a.currency !== accounts[0]?.currency)"
          icon="globe"
          title="You need two currencies"
          description="Open an account in a second currency first."
        >
          <template #action><NuxtLink to="/accounts" class="btn btn-sm">Open an account</NuxtLink></template>
        </EmptyState>
        <form v-else class="stack-sm" novalidate @submit.prevent="exchange">
          <FormField v-slot="{ id }" label="From" :error="errors.fromAccountId">
            <select :id="id" v-model="form.fromAccountId" class="select">
              <option v-for="a in accounts" :key="a.id" :value="a.id">{{ a.name }}, {{ money(a.balanceCents, a.currency) }}</option>
            </select>
          </FormField>
          <FormField v-slot="{ id }" :label="`Amount in ${from?.currency ?? ''}`" :error="errors.amount">
            <input :id="id" v-model="form.amount" class="input" inputmode="decimal">
          </FormField>
          <FormField v-slot="{ id }" label="To" :error="errors.toAccountId">
            <select :id="id" v-model="form.toAccountId" class="select">
              <option v-for="a in accounts.filter((item) => item.currency !== from?.currency)" :key="a.id" :value="a.id">{{ a.name }}, {{ money(a.balanceCents, a.currency) }}</option>
            </select>
          </FormField>
          <p class="result" aria-live="polite">
            You receive
            <strong class="money total-rule">{{ preview === null ? 'Enter an amount' : money(preview, to?.currency) }}</strong>
          </p>
          <button class="btn btn-block" type="submit" :disabled="submitting || !preview">Exchange</button>
        </form>
      </section>

      <section class="card" aria-labelledby="rates-title">
        <h2 id="rates-title" class="card-title">Demonstration rates</h2>
        <p class="small muted">Fixed numbers invented for this demo. They are not market rates.</p>
        <table class="table">
          <caption class="visually-hidden">Value of one unit of each currency in złoty</caption>
          <thead><tr><th scope="col">Currency</th><th scope="col" class="align-right">Worth in PLN</th></tr></thead>
          <tbody>
            <tr v-for="(rate, code) in rates" :key="code"><th scope="row">1 {{ code }}</th><td class="align-right money">{{ pln(rate) }}</td></tr>
          </tbody>
        </table>
      </section>
    </div>
  </div>
</template>

<style scoped>
.result { display: flex; justify-content: space-between; align-items: baseline; gap: var(--space-3); flex-wrap: wrap; margin: var(--space-2) 0; }
.result strong { font-size: var(--text-2xl); }
</style>
