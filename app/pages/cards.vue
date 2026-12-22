<!-- Cards: freeze, limits, online payments, virtual cards and a demo shop to prove they work. -->
<script setup lang="ts">
useSeoMeta({ title: 'Cards | NeoBank demo', robots: 'noindex' })

interface Card {
  id: string
  last4: string
  brand: string
  type: string
  status: string
  virtual: boolean
  onlinePayments: boolean
  perPaymentLimitCents: string | null
  dailyLimitCents: string | null
  spentTodayCents: string
  expiryMonth: number
  expiryYear: number
  account: { id: string; name: string; currency: string; balanceCents: string }
}

const { money } = useFormat()
const { fullName } = useAuth()
const toast = useToast()
const ledger = useLedger()
const headers = useApiHeaders()
const [{ data, pending, error, refresh }, { data: accountData }] = await Promise.all([
  useFetch<{ cards: Card[] }>('/api/cards', { headers }),
  useFetch<{ accounts: Array<{ id: string; name: string; currency: string; status: string }> }>('/api/accounts', { headers }),
])

const cards = computed(() => data.value?.cards ?? [])
const live = computed(() => cards.value.filter((card) => card.status !== 'EXPIRED'))
const accounts = computed(() => (accountData.value?.accounts ?? []).filter((account) => account.status === 'ACTIVE'))

const selectedId = ref('')
const card = computed(() => live.value.find((item) => item.id === selectedId.value) ?? live.value[0])

const limits = reactive({ per: '', daily: '' })
const decimal = (cents: string | null) => (cents ? (Number(cents) / 100).toFixed(2) : '')
watch(card, (value) => {
  limits.per = decimal(value?.perPaymentLimitCents ?? null)
  limits.daily = decimal(value?.dailyLimitCents ?? null)
}, { immediate: true })

const controls = useFormErrors()

async function change(body: Record<string, unknown>, done: string) {
  if (!card.value) return
  const ok = await controls.submit(() => $fetch<unknown>(`/api/cards/${card.value!.id}` as string, { method: 'PATCH', body }))
  if (ok) toast.success(done)
  else toast.error('Card not changed', Object.values(controls.errors.value)[0])
  await refresh()
}

const saveLimits = () =>
  change({ perPaymentLimit: limits.per.trim() || null, dailyLimit: limits.daily.trim() || null }, 'Limits saved')

const cancelling = ref(false)
async function cancelCard() {
  await change({ cancel: true }, 'Card cancelled')
  cancelling.value = false
}

const newAccount = ref('')
const creating = useFormErrors()
async function createVirtual() {
  const accountId = newAccount.value || accounts.value[0]?.id
  const result = await creating.submit(() => $fetch<{ card: { id: string } }>('/api/cards', { method: 'POST', body: { accountId } }))
  if (!result) return toast.error('No card created', Object.values(creating.errors.value)[0])
  toast.success('Virtual card ready')
  await refresh()
  selectedId.value = result.card.id
}

const shops = ['Biedronka', 'Netflix', 'Orlen', 'Empik', 'Uber', 'Booking.com']
const payment = reactive({ merchant: 'Biedronka', amount: '23.40', online: true })
const paying = useFormErrors()
const receipt = ref<{ id: string; title: string } | null>(null)

async function pay() {
  if (!card.value) return
  receipt.value = null
  const result = await paying.submit(() =>
    $fetch<{ transfer: { id: string; title: string } }>(`/api/cards/${card.value!.id}`, { method: 'POST', body: payment }),
  )
  if (!result) return
  receipt.value = result.transfer
  toast.success('Payment approved', `${payment.merchant}, ${payment.amount}`)
  await refresh()
}

const tone = (item: Card) => (item.virtual ? 'graphite' : item.type === 'CREDIT' ? 'brass' : 'bank')
const expiry = (item: Card) => `${String(item.expiryMonth).padStart(2, '0')}/${String(item.expiryYear).slice(-2)}`
</script>

<template>
  <div class="stack">
    <div class="page-head">
      <div>
        <h1>Cards</h1>
        <p class="muted">Every control here is checked inside the payment itself, so the next payment obeys it.</p>
      </div>
      <form class="row new-card" @submit.prevent="createVirtual">
        <label class="visually-hidden" for="virtual-account">Account for the new virtual card</label>
        <select id="virtual-account" v-model="newAccount" class="select">
          <option value="">{{ accounts[0]?.name ?? 'No account' }}</option>
          <option v-for="account in accounts.slice(1)" :key="account.id" :value="account.id">{{ account.name }}</option>
        </select>
        <button class="btn" type="submit" :disabled="creating.submitting.value || !accounts.length">
          <AppIcon name="plus" :size="16" /> Virtual card
        </button>
      </form>
    </div>

    <div v-if="pending" class="card"><SkeletonBlock :rows="5" /></div>
    <div v-else-if="error" class="alert alert-error" role="alert">
      Cards could not be loaded. <button class="btn btn-sm" type="button" @click="refresh()">Try again</button>
    </div>
    <div v-else-if="!card" class="card">
      <EmptyState icon="credit-card" title="No cards yet" description="Create a virtual card to try the payment controls." />
    </div>

    <template v-else>
      <ul class="wallet" aria-label="Your cards">
        <li v-for="item in live" :key="item.id">
          <button type="button" class="pick" :aria-pressed="item.id === card.id" :aria-label="`Manage card ending ${item.last4}`" @click="selectedId = item.id">
            <PayCard
              :last4="item.last4"
              :holder="fullName"
              :brand="item.brand"
              :label="item.virtual ? 'Virtual' : item.type === 'CREDIT' ? 'Credit' : 'Debit'"
              :tone="tone(item)"
              :frozen="item.status === 'BLOCKED'"
              :expiry="expiry(item)"
            />
          </button>
        </li>
      </ul>

      <div class="grid grid-2">
        <section class="card stack-sm" aria-labelledby="controls-title">
          <h2 id="controls-title" class="card-title">Controls for •••• {{ card.last4 }}</h2>
          <p class="small muted">
            Paid from {{ card.account.name }}. Spent today:
            <span class="money">{{ money(card.spentTodayCents, card.account.currency) }}</span>
          </p>
          <label class="check">
            <input type="checkbox" :checked="card.status === 'BLOCKED'" @change="change({ frozen: card.status !== 'BLOCKED' }, card.status === 'BLOCKED' ? 'Card unfrozen' : 'Card frozen')">
            Freeze the card
          </label>
          <label class="check">
            <input type="checkbox" :checked="card.onlinePayments" @change="change({ onlinePayments: !card.onlinePayments }, 'Online payments updated')">
            Allow online payments
          </label>
          <form class="stack-sm" novalidate @submit.prevent="saveLimits">
            <FormField v-slot="{ id }" label="Limit for one payment" :error="controls.errors.value.perPaymentLimit" hint="Leave empty for no limit">
              <input :id="id" v-model="limits.per" class="input" inputmode="decimal">
            </FormField>
            <FormField v-slot="{ id }" label="Limit per day" :error="controls.errors.value.dailyLimit">
              <input :id="id" v-model="limits.daily" class="input" inputmode="decimal">
            </FormField>
            <div class="row-between">
              <button class="btn btn-sm" type="submit" :disabled="controls.submitting.value">Save limits</button>
              <button class="btn btn-ghost btn-sm" type="button" @click="cancelling = true">Cancel this card</button>
            </div>
          </form>
        </section>

        <section class="card stack-sm" aria-labelledby="shop-title">
          <h2 id="shop-title" class="card-title">Demo shop</h2>
          <p class="small muted">Books a real entry with pretend money. Try it with the card frozen.</p>
          <form class="stack-sm" novalidate @submit.prevent="pay">
            <FormField v-slot="{ id }" label="Shop">
              <select :id="id" v-model="payment.merchant" class="select">
                <option v-for="shop in shops" :key="shop">{{ shop }}</option>
              </select>
            </FormField>
            <FormField v-slot="{ id }" :label="`Amount in ${card.account.currency}`" :error="paying.errors.value.amount">
              <input :id="id" v-model="payment.amount" class="input" inputmode="decimal">
            </FormField>
            <label class="check"><input v-model="payment.online" type="checkbox"> This is an online payment</label>
            <button class="btn btn-block" type="submit" :disabled="paying.submitting.value">Pay with this card</button>
          </form>
          <div v-if="paying.errors.value.form" class="alert alert-error" role="alert">{{ paying.errors.value.form }}</div>
          <div v-else-if="receipt" class="alert alert-success" role="status">
            <span>Approved. <button type="button" class="ledger-link" @click="ledger.openTransfer(receipt.id)">Show the ledger</button></span>
          </div>
        </section>
      </div>
    </template>

    <ConfirmDialog
      :open="cancelling"
      title="Cancel this card?"
      description="The card stops working for good. Its past payments stay on your statement."
      confirm-label="Cancel card"
      cancel-label="Keep it"
      tone="danger"
      @confirm="cancelCard"
      @cancel="cancelling = false"
    />
  </div>
</template>

<style scoped>
.new-card { flex-wrap: wrap; }
.new-card .select { width: auto; max-width: 100%; }
.wallet { list-style: none; margin: 0; padding: var(--space-3) 2px var(--space-6); display: flex; gap: var(--space-5); overflow-x: auto; scroll-snap-type: x mandatory; }
.wallet li { flex: 0 0 min(300px, 84%); scroll-snap-align: start; }
.pick { display: block; width: 100%; padding: var(--space-2); border: 2px solid transparent; border-radius: var(--radius-lg); background: none; cursor: pointer; text-align: left; }
.pick[aria-pressed='true'] { border-color: var(--brass-deep); background: var(--brass-soft); }
</style>
