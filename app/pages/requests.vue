<!-- Asking people for money, splitting a bill, and answering requests from others. -->
<script setup lang="ts">
interface Ask { id: string; payerEmail: string; amountCents: string; currency: string; title: string; status: string; createdAt: string; requester?: { firstName: string; lastName: string } }

const { t, ts } = useI18n()
const { money, date, parseAmount } = useFormat()
const toast = useToast()
useAppTitle(() => t('nav.requests'))

const [{ data, error, refresh }, { active, options, toOptions }] = await Promise.all([
  useFetch<{ incoming: Ask[]; outgoing: Ask[] }>('/api/requests' as string, { headers: useApiHeaders() }),
  useAccounts(),
])
const waiting = computed(() => (data.value?.incoming ?? []).filter((ask) => ask.status === 'PENDING'))
const answered = computed(() => (data.value?.incoming ?? []).filter((ask) => ask.status !== 'PENDING'))
const outgoing = computed(() => data.value?.outgoing ?? [])

const creating = ref(false)
const form = reactive({ accountId: '', amount: '', title: '', emails: '', mode: 'one' as 'one' | 'split' })
const { errors, submitting, formError, submit, clear } = useFormErrors()
const emails = computed(() => form.emails.split(/[\s,;]+/).filter(Boolean))
const currency = computed(() => active.value.find((account) => account.id === form.accountId)?.currency ?? 'PLN')
/** The server splits to the grosz; this shows the larger share. */
const share = computed(() => {
  const cents = parseAmount(form.amount)
  if (form.mode !== 'split' || !cents || !emails.value.length) return ''
  const people = BigInt(emails.value.length + 1)

  return t('requests.share', { amount: money((cents + people - 1n) / people, currency.value), n: emails.value.length + 1 })
})

function start(mode: 'one' | 'split') {
  clear()
  Object.assign(form, { accountId: active.value[0]?.id ?? '', amount: '', title: '', emails: '', mode })
  creating.value = true
}
async function create() {
  const ok = await submit(() => $fetch<unknown>('/api/requests' as string, { method: 'POST', body: { ...form, split: form.mode === 'split', emails: emails.value } }))
  if (!ok) return
  toast.success(t('requests.sent'))
  creating.value = false
  await refresh()
}

const paying = ref<Ask | null>(null)
const from = ref('')
const busy = ref('')
const payable = (ask: Ask) => active.value.filter((account) => account.currency === ask.currency)
function openPay(ask: Ask) {
  from.value = payable(ask)[0]?.id ?? ''
  paying.value = ask
}
async function act(ask: Ask, action: 'pay' | 'decline' | 'cancel') {
  busy.value = ask.id
  await $fetch<unknown>(`/api/requests/${ask.id}` as string, { method: 'POST', body: { action, ...(action === 'pay' ? { accountId: from.value } : {}) } }).then(
    () => {
      toast.success(t(`requests.${action}Done`))
      paying.value = null
    },
    (failure) => toast.error(t('requests.failed'), extractApiError(failure).message),
  )
  busy.value = ''
  await refresh()
}
const who = (ask: Ask) => (ask.requester ? `${ask.requester.firstName} ${ask.requester.lastName}` : ask.payerEmail)
</script>

<template>
  <div class="page">
    <header class="page-head">
      <h1>{{ t('nav.requests') }}</h1>
      <div class="actions"><UiButton icon="plus" @click="start('one')">{{ t('requests.new') }}</UiButton><UiButton variant="secondary" icon="users" @click="start('split')">{{ t('requests.split') }}</UiButton></div>
    </header>
    <FormAlert v-if="error" :text="t('error.generic')" />

    <section class="panel">
      <h2>{{ t('requests.waiting') }}</h2>
      <ul v-if="waiting.length" class="list">
        <li v-for="ask in waiting" :key="ask.id">
          <MerchantMark :name="who(ask)" person :size="44" />
          <span class="text"><span class="strong clip">{{ who(ask) }}</span><span class="small muted clip">{{ ts(ask.title) }}, {{ date(ask.createdAt) }}</span></span>
          <span class="num amount">{{ money(ask.amountCents, ask.currency) }}</span>
          <span class="buttons"><UiButton size="lg" @click="openPay(ask)">{{ t('requests.pay') }}</UiButton><UiButton size="lg" variant="secondary" :loading="busy === ask.id" @click="act(ask, 'decline')">{{ t('requests.decline') }}</UiButton></span>
        </li>
      </ul>
      <EmptyState v-else icon="check" :title="t('requests.none')" :text="t('requests.noneText')" compact />
    </section>

    <section class="panel">
      <h2>{{ t('requests.yours') }}</h2>
      <ul v-if="outgoing.length" class="list">
        <li v-for="ask in outgoing" :key="ask.id">
          <MerchantMark :name="ask.payerEmail" person :size="44" />
          <span class="text"><span class="strong clip">{{ ask.payerEmail }}</span><span class="small muted clip">{{ ts(ask.title) }}, {{ date(ask.createdAt) }}</span></span>
          <StatusBadge :status="ask.status" /><span class="num amount">{{ money(ask.amountCents, ask.currency) }}</span>
          <span v-if="ask.status === 'PENDING'" class="buttons"><UiButton size="md" variant="quiet" :loading="busy === ask.id" @click="act(ask, 'cancel')">{{ t('requests.withdraw') }}</UiButton></span>
        </li>
      </ul>
      <EmptyState v-else icon="receipt" :title="t('requests.noneYours')" :text="t('requests.noneYoursText')" compact />
    </section>

    <section v-if="answered.length" class="panel">
      <h2>{{ t('requests.answered') }}</h2>
      <ul class="list">
        <li v-for="ask in answered" :key="ask.id"><MerchantMark :name="who(ask)" person :size="44" /><span class="text"><span class="strong clip">{{ who(ask) }}</span><span class="small muted clip">{{ ts(ask.title) }}, {{ date(ask.createdAt) }}</span></span><StatusBadge :status="ask.status" /><span class="num amount">{{ money(ask.amountCents, ask.currency) }}</span></li>
      </ul>
    </section>

    <UiDialog :open="creating" :title="t(form.mode === 'split' ? 'requests.split' : 'requests.new')" @close="creating = false">
      <form id="request" class="form" @submit.prevent="create">
        <FormAlert v-if="formError" :text="formError" />
        <UiSegmented v-model="form.mode" block :label="t('entry.type')" :options="[{ value: 'one', label: t('requests.one') }, { value: 'split', label: t('requests.splitShort') }]" />
        <UiField :label="t(form.mode === 'split' ? 'requests.bill' : 'send.amount')" :error="errors.amount"><UiInput v-model="form.amount" data-autofocus numeric inputmode="decimal" :suffix="currency" /></UiField>
        <UiField :label="t('requests.for')" :error="errors.title"><UiInput v-model="form.title" maxlength="140" :placeholder="t('requests.forPlaceholder')" /></UiField>
        <UiField :label="t(form.mode === 'split' ? 'requests.people' : 'requests.person')" :error="errors.emails || errors['emails.0']" :hint="share || t('requests.peopleHint')"><UiInput v-model="form.emails" inputmode="email" autocapitalize="none" autocomplete="off" placeholder="piotr.nowak@example.com" /></UiField>
        <UiField :label="t('requests.into')" :error="errors.accountId"><UiSelect v-model="form.accountId" :options="options" /></UiField>
      </form>
      <template #footer><UiButton variant="secondary" size="xl" @click="creating = false">{{ t('ui.cancel') }}</UiButton><UiButton type="submit" form="request" size="xl" :loading="submitting">{{ t('requests.send') }}</UiButton></template>
    </UiDialog>

    <UiDialog :open="Boolean(paying)" :title="t('requests.payTitle')" @close="paying = null">
      <div v-if="paying" class="form">
        <dl class="facts"><div><dt>{{ t('send.to') }}</dt><dd class="strong">{{ who(paying) }}</dd></div><div><dt>{{ t('entry.title') }}</dt><dd>{{ ts(paying.title) }}</dd></div><div><dt>{{ t('send.amount') }}</dt><dd class="num strong">{{ money(paying.amountCents, paying.currency) }}</dd></div></dl>
        <UiField v-if="payable(paying).length" :label="t('send.from')"><UiSelect v-model="from" :options="toOptions(payable(paying))" /></UiField>
        <FormAlert v-else :text="t('requests.noAccount', { currency: paying.currency })" />
      </div>
      <template #footer><UiButton variant="secondary" size="xl" @click="paying = null">{{ t('ui.cancel') }}</UiButton><UiButton size="xl" :disabled="!from" :loading="Boolean(busy)" @click="paying && act(paying, 'pay')">{{ t('requests.pay') }}</UiButton></template>
    </UiDialog>
  </div>
</template>

<style scoped>
.list { margin-top: 6px; }
.list li { display: flex; align-items: center; gap: 12px; min-height: 72px; padding: 8px 0; }
.list li + li { border-top: 1px solid var(--line); }
.text { display: grid; flex: 1; min-width: 0; }
.amount { font-weight: 600; }
.buttons { display: flex; gap: 8px; margin-left: 12px; }
@media (max-width: 640px) { .list li { flex-wrap: wrap; } .buttons { width: 100%; margin: 4px 0 8px 56px; } }
</style>
