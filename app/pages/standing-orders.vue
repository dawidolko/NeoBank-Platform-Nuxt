<!-- Payments that go out by themselves: when, how much, pause and stop.
     monthly: A month has four weekly payments or a little more; four keeps the figure honest and simple. -->
<script setup lang="ts">
import { toIban } from '~~/shared/polishAccount'

interface Order { id: string; recipientName: string; destinationIban: string; title: string; amountCents: string; interval: 'WEEKLY' | 'MONTHLY'; status: string; nextRunAt: string; lastError: string | null; sourceAccount: { name: string; currency: string } }

const { t, ts } = useI18n()
const { money, date, dayKey } = useFormat()
const toast = useToast()
useAppTitle(() => t('nav.standing'))

const headers = useApiHeaders()
const [{ data, error, refresh }, { active, options }, { data: saved }] = await Promise.all([
  useFetch<{ orders: Order[] }>('/api/standing-orders' as string, { headers }),
  useAccounts(),
  useFetch<{ beneficiaries: Array<{ id: string; name: string; iban: string }> }>('/api/beneficiaries' as string, { headers }),
])
const orders = computed(() => data.value?.orders ?? [])
const monthly = computed(() => {
  const sums = new Map<string, bigint>()
  for (const order of orders.value.filter((item) => item.status === 'ACTIVE')) {
    const { currency } = order.sourceAccount
    sums.set(currency, (sums.get(currency) ?? 0n) + BigInt(order.amountCents) * (order.interval === 'WEEKLY' ? 4n : 1n))
  }

  return [...sums].map(([currency, cents]) => money(cents, currency)).join(', ')
})

const creating = ref(false)
const today = dayKey(new Date())
const form = reactive({ sourceAccountId: '', destinationIban: '', recipientName: '', title: '', amount: '', interval: 'MONTHLY', startsOn: today })
const { errors, submitting, formError, submit, clear } = useFormErrors()
const currency = computed(() => active.value.find((account) => account.id === form.sourceAccountId)?.currency)
const people = computed(() => (saved.value?.beneficiaries ?? []).map((person) => ({ value: ts(person.name), label: ts(person.name), hint: `•••• ${person.iban.slice(-4)}` })))
function fill(option: { value: string }) {
  form.destinationIban = saved.value?.beneficiaries.find((person) => ts(person.name) === option.value)?.iban ?? form.destinationIban
}
function start() {
  clear()
  Object.assign(form, { sourceAccountId: active.value[0]?.id ?? '', destinationIban: '', recipientName: '', title: '', amount: '', interval: 'MONTHLY', startsOn: today })
  creating.value = true
}
async function create() {
  const ok = await submit(() => $fetch<unknown>('/api/standing-orders' as string, { method: 'POST', body: { ...form, destinationIban: toIban(form.destinationIban) } }))
  if (!ok) return
  toast.success(t('standing.created'))
  creating.value = false
  await refresh()
}

const busy = ref('')
const stopping = ref<Order | null>(null)
async function set(order: Order, status: 'ACTIVE' | 'PAUSED' | 'CANCELLED') {
  busy.value = order.id
  await $fetch<unknown>(`/api/standing-orders/${order.id}` as string, { method: 'PATCH', body: { status } }).then(
    () => toast.success(t(`standing.${status}`)),
    (failure) => toast.error(t('error.generic'), extractApiError(failure).message),
  )
  busy.value = ''
  stopping.value = null
  await refresh()
}
</script>

<template>
  <div class="page">
    <header class="page-head"><div><h1>{{ t('nav.standing') }}</h1><p v-if="monthly">{{ t('standing.monthly', { amount: monthly }) }}</p></div><UiButton icon="plus" @click="start">{{ t('standing.new') }}</UiButton></header>
    <FormAlert v-if="error" :text="t('error.generic')" />
    <section class="panel">
      <ul v-if="orders.length" class="list">
        <li v-for="order in orders" :key="order.id">
          <MerchantMark :name="order.recipientName" :size="44" />
          <div class="text">
            <p class="strong clip">{{ ts(order.recipientName) }}</p>
            <p class="small muted">{{ ts(order.title) }}, {{ ts(order.sourceAccount.name) }}</p>
            <p class="small muted">{{ t(order.interval === 'WEEKLY' ? 'standing.weekly' : 'standing.eachMonth') }}, {{ order.status === 'ACTIVE' ? t('standing.next', { date: date(order.nextRunAt) }) : t('status.PAUSED').toLocaleLowerCase() }}</p>
            <p v-if="order.lastError" class="small failed">{{ t('standing.failed', { reason: ts(order.lastError) }) }}</p>
          </div>
          <span class="num amount">{{ money(order.amountCents, order.sourceAccount.currency) }}</span>
          <span class="buttons">
            <UiButton size="md" variant="secondary" :icon="order.status === 'ACTIVE' ? 'pause' : 'play'" :loading="busy === order.id" @click="set(order, order.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE')">{{ t(order.status === 'ACTIVE' ? 'standing.pause' : 'standing.resume') }}</UiButton>
            <UiIconButton icon="trash" size="md" :label="t('standing.stop', { name: ts(order.recipientName) })" @click="stopping = order" />
          </span>
        </li>
      </ul>
      <EmptyState v-else icon="calendar-clock" :title="t('standing.empty')" :text="t('standing.emptyText')"><UiButton variant="secondary" @click="start">{{ t('standing.new') }}</UiButton></EmptyState>
    </section>

    <UiDialog :open="creating" :title="t('standing.new')" wide @close="creating = false">
      <form id="order" class="form" @submit.prevent="create">
        <FormAlert v-if="formError" :text="formError" />
        <div class="form-2">
          <UiField :label="t('send.name')" :error="errors.recipientName"><UiCombobox v-model="form.recipientName" data-autofocus :options="people" @pick="fill" /></UiField>
          <UiField :label="t('send.number')" :error="errors.destinationIban"><UiInput v-model="form.destinationIban" numeric autocomplete="off" spellcheck="false" /></UiField>
          <UiField :label="t('send.amount')" :error="errors.amount"><UiInput v-model="form.amount" numeric inputmode="decimal" :suffix="currency" /></UiField>
          <UiField :label="t('entry.title')" :error="errors.title"><UiInput v-model="form.title" maxlength="140" /></UiField>
          <UiField :label="t('send.from')" :error="errors.sourceAccountId"><UiSelect v-model="form.sourceAccountId" :options="options" /></UiField>
          <UiField :label="t('standing.first')" :error="errors.startsOn"><UiDateField v-model="form.startsOn" :min="today" /></UiField>
        </div>
        <UiRadioCards v-model="form.interval" :legend="t('standing.howOften')" :options="[{ value: 'MONTHLY', label: t('standing.eachMonth') }, { value: 'WEEKLY', label: t('standing.weekly') }]" />
      </form>
      <template #footer><UiButton variant="secondary" size="xl" @click="creating = false">{{ t('ui.cancel') }}</UiButton><UiButton type="submit" form="order" size="xl" :loading="submitting">{{ t('standing.create') }}</UiButton></template>
    </UiDialog>
    <ConfirmDialog :open="Boolean(stopping)" :title="t('standing.stopAsk')" :description="t('standing.stopText')" :confirm-label="t('standing.stopShort')" danger @confirm="stopping && set(stopping, 'CANCELLED')" @cancel="stopping = null" />
  </div>
</template>

<style scoped>
.list li { display: flex; align-items: center; gap: 14px; padding: 14px 0; }
.list li:first-child { padding-top: 4px; }
.list li:last-child { padding-bottom: 4px; }
.list li + li { border-top: 1px solid var(--line); }
.text { flex: 1; min-width: 0; }
.amount { font-weight: 600; }
.failed { color: var(--alert); }
.buttons { display: flex; gap: 4px; min-width: 156px; justify-content: flex-end; }
@media (max-width: 640px) {
  .list li { display: grid; grid-template-columns: 44px minmax(0, 1fr) auto; gap: 0 14px; align-items: start; }
  .list .mark { grid-row: 1 / 5; }
  .text { display: contents; }
  .text > :first-child, .amount { grid-row: 1; }
  .amount { grid-column: 3; }
  .text > .small, .buttons { grid-column: 2 / -1; }
  .buttons { justify-content: flex-start; margin-top: 10px; }
}
</style>
