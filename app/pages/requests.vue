<!-- Payment requests and bill splitting between demo customers. -->
<script setup lang="ts">
useSeoMeta({ title: 'Requests and splits | NeoBank demo', robots: 'noindex' })

interface Request {
  id: string
  payerEmail: string
  amountCents: string
  currency: string
  title: string
  status: string
  createdAt: string
  transferId: string | null
  requester?: { firstName: string; lastName: string }
}

const { money, date, titleCase } = useFormat()
const toast = useToast()
const ledger = useLedger()
const headers = useApiHeaders()
const [{ data, pending, refresh }, { data: accountData }] = await Promise.all([
  useFetch<{ incoming: Request[]; outgoing: Request[] }>('/api/requests', { headers }),
  useFetch<{ accounts: Array<{ id: string; name: string; currency: string; status: string }> }>('/api/accounts', { headers }),
])

const accounts = computed(() => (accountData.value?.accounts ?? []).filter((a) => a.status === 'ACTIVE'))
const form = reactive({ accountId: '', amount: '', title: '', emails: '', split: false })
watchEffect(() => { form.accountId ||= accounts.value[0]?.id ?? '' })

const emails = computed(() => form.emails.split(/[\s,;]+/).filter(Boolean))
const currency = computed(() => accounts.value.find((a) => a.id === form.accountId)?.currency ?? 'PLN')
const share = computed(() => {
  const value = Number(form.amount.replace(',', '.'))
  if (!form.split || !value || !emails.value.length) return ''
  // The server does the exact split; this preview shows the larger share.
  return money(BigInt(Math.ceil(Math.round(value * 100) / (emails.value.length + 1))), currency.value)
})

const create = useFormErrors()
async function send() {
  const ok = await create.submit(() => $fetch<unknown>('/api/requests' as string, { method: 'POST', body: { ...form, emails: emails.value } }))
  if (!ok) return
  toast.success(form.split ? 'Bill split sent' : 'Request sent')
  form.amount = form.title = form.emails = ''
  await refresh()
}

const paying = reactive<Record<string, string>>({})
const busy = ref('')
const payable = (request: Request) => accounts.value.filter((a) => a.currency === request.currency)

async function act(request: Request, action: 'pay' | 'decline' | 'cancel') {
  busy.value = request.id
  const accountId = action === 'pay' ? paying[request.id] || payable(request)[0]?.id : undefined
  await $fetch<unknown>(`/api/requests/${request.id}` as string, { method: 'POST', body: { action, accountId } }).then(
    () => toast.success(action === 'pay' ? 'Paid' : action === 'decline' ? 'Declined' : 'Cancelled'),
    (failure) => toast.error('Not done', extractApiError(failure).message),
  )
  busy.value = ''
  await refresh()
}

const badge = (status: string) => (status === 'PAID' ? 'badge-success' : status === 'PENDING' ? 'badge-warning' : '')
</script>

<template>
  <div class="stack">
    <div class="page-head">
      <div>
        <h1>Requests and splits</h1>
        <p class="muted">Ask another demo customer for money, or split a bill to the last grosz.</p>
      </div>
    </div>

    <div v-if="pending" class="card"><SkeletonBlock :rows="5" /></div>
    <div v-else class="grid grid-2">
      <div class="stack">
        <section class="card" aria-labelledby="in-title">
          <h2 id="in-title" class="card-title">Asked of you</h2>
          <EmptyState v-if="!data?.incoming.length" icon="inbox" title="Nothing to pay" />
          <article v-for="request in data?.incoming" :key="request.id" class="item">
            <div class="row-between">
              <strong>{{ request.title }}</strong>
              <span class="money">{{ money(request.amountCents, request.currency) }}</span>
            </div>
            <p class="small muted">{{ request.requester?.firstName }} {{ request.requester?.lastName }} · {{ date(request.createdAt) }}</p>
            <div v-if="request.status === 'PENDING'" class="row controls">
              <label class="visually-hidden" :for="`pay-${request.id}`">Account to pay from</label>
              <select :id="`pay-${request.id}`" v-model="paying[request.id]" class="select">
                <option :value="undefined">{{ payable(request)[0]?.name ?? `No ${request.currency} account` }}</option>
                <option v-for="a in payable(request).slice(1)" :key="a.id" :value="a.id">{{ a.name }}</option>
              </select>
              <button class="btn btn-sm" type="button" :disabled="busy === request.id || !payable(request).length" @click="act(request, 'pay')">Pay</button>
              <button class="btn btn-ghost btn-sm" type="button" :disabled="busy === request.id" @click="act(request, 'decline')">Decline</button>
            </div>
            <p v-else class="row">
              <span class="badge" :class="badge(request.status)">{{ titleCase(request.status) }}</span>
              <button v-if="request.transferId" type="button" class="ledger-link small" @click="ledger.openTransfer(request.transferId)">Show the ledger</button>
            </p>
          </article>
        </section>

        <section class="card" aria-labelledby="out-title">
          <h2 id="out-title" class="card-title">You asked</h2>
          <EmptyState v-if="!data?.outgoing.length" icon="send" title="No requests sent" />
          <article v-for="request in data?.outgoing" :key="request.id" class="item">
            <div class="row-between">
              <strong>{{ request.title }}</strong>
              <span class="money">{{ money(request.amountCents, request.currency) }}</span>
            </div>
            <p class="small muted truncate">{{ request.payerEmail }} · {{ date(request.createdAt) }}</p>
            <p class="row">
              <span class="badge" :class="badge(request.status)">{{ titleCase(request.status) }}</span>
              <button v-if="request.status === 'PENDING'" class="btn btn-ghost btn-sm" type="button" :disabled="busy === request.id" @click="act(request, 'cancel')">Cancel request</button>
              <button v-if="request.transferId" type="button" class="ledger-link small" @click="ledger.openTransfer(request.transferId)">Show the ledger</button>
            </p>
          </article>
        </section>
      </div>

      <section class="card new">
        <h2 class="card-title">New request</h2>
        <form class="stack-sm" novalidate @submit.prevent="send">
          <p v-if="create.errors.value.form" class="alert alert-error" role="alert">{{ create.errors.value.form }}</p>
          <FormField v-slot="{ id }" label="What is it for?" :error="create.errors.value.title">
            <input :id="id" v-model="form.title" class="input" placeholder="Dinner on Friday">
          </FormField>
          <FormField v-slot="{ id }" :label="form.split ? 'Total bill' : 'Amount'" :error="create.errors.value.amount">
            <input :id="id" v-model="form.amount" class="input" inputmode="decimal">
          </FormField>
          <FormField v-slot="{ id }" label="Email addresses" :error="create.errors.value.emails ?? create.errors.value['emails.0']" hint="Try piotr.zielinski@example.com">
            <textarea :id="id" v-model="form.emails" class="textarea" rows="2" />
          </FormField>
          <label class="check"><input v-model="form.split" type="checkbox"> Split the bill, including my share</label>
          <p v-if="share" class="small" aria-live="polite">Each person pays about <strong class="money">{{ share }}</strong>.</p>
          <FormField v-slot="{ id }" label="Pay into">
            <select :id="id" v-model="form.accountId" class="select">
              <option v-for="a in accounts" :key="a.id" :value="a.id">{{ a.name }} ({{ a.currency }})</option>
            </select>
          </FormField>
          <button class="btn btn-block" type="submit" :disabled="create.submitting.value">{{ form.split ? 'Split the bill' : 'Send request' }}</button>
        </form>
      </section>
    </div>
  </div>
</template>

<style scoped>
.item { padding: var(--space-3) 0; border-top: 1px solid var(--border); display: flex; flex-direction: column; gap: var(--space-1); }
.controls { flex-wrap: wrap; }
.controls .select { width: auto; flex: 1; min-width: 140px; }
.new { align-self: start; }
.card-title { margin-bottom: var(--space-3); }
</style>
