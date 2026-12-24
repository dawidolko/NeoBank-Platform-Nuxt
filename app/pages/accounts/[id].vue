<!-- One account: its number, movements, warning level, and the proof that its balance is right. -->
<script setup lang="ts">
import type { EntryLike } from '~/components/EntryRow.vue'
import type { BankAccount } from '~/composables/useAccounts'

type Full = BankAccount & { entries: Array<Omit<EntryLike, 'account'>>; cards: Array<{ id: string; last4: string; design: string; status: string; brand: string }> }

const route = useRoute()
const { t, ts } = useI18n()
const { money, iban, date, toInput } = useFormat()
const { accountType } = useLabels()
const toast = useToast()

const { data, error, refresh } = await useFetch<{ account: Full }>(`/api/accounts/${route.params.id}` as string, { headers: useApiHeaders() })
if (error.value) throw createError({ statusCode: 404, fatal: true })
const account = computed(() => data.value!.account)
const active = computed(() => account.value.status === 'ACTIVE')
const entries = computed(() => account.value.entries.map((entry) => ({ ...entry, account: { name: account.value.name, currency: account.value.currency } })))
useAppTitle(() => ts(account.value.name))

const dialog = ref<'' | 'top' | 'rename' | 'alert' | 'close' | 'proof'>('')
const value = ref('')
const { errors, submitting, formError, submit, clear } = useFormErrors()

function show(kind: typeof dialog.value) {
  clear()
  value.value = kind === 'rename' ? account.value.name : kind === 'alert' ? toInput(account.value.lowBalanceCents) : ''
  dialog.value = kind
}

// The overview of a new customer sends them straight to the first deposit.
onMounted(() => { if (route.query.top) show('top') })

async function send(done: string, action: () => Promise<unknown>) {
  if (!(await submit(action))) return
  toast.success(done)
  dialog.value = ''
  await refresh()
}

const path = computed(() => `/api/accounts/${account.value.id}` as string)
const topUp = () => send(t('account.topped'), () => $fetch<unknown>('/api/transfers/deposit' as string, { method: 'POST', body: { accountId: account.value.id, amount: value.value, title: 'Top-up' } }))
const rename = () => send(t('account.renamed'), () => $fetch<unknown>(path.value, { method: 'PATCH', body: { name: value.value } }))
const saveAlert = (amount: string | null) => send(t(amount ? 'account.alertSaved' : 'account.alertRemoved'), () => $fetch<unknown>(`${path.value}/alert`, { method: 'PATCH', body: { amount } }))

async function close() {
  const ok = await submit(() => $fetch<unknown>(path.value, { method: 'DELETE' }).then(() => true))
  if (!ok) return toast.error(t('account.notClosed'), formError.value)
  toast.success(t('account.closed'))
  await navigateTo('/accounts')
}

interface Proof { balanceCents: string; sumCents: string; entryCount: number; currency: string }
const proof = ref<Proof | null>(null)
async function prove() {
  proof.value = null
  show('proof')
  proof.value = await $fetch<{ account: Proof }>(`/api/ledger/account/${account.value.id}` as string).then((answer) => answer.account, () => null)
}

const copied = ref(false)
async function copy() {
  try {
    await navigator.clipboard.writeText(account.value.iban)
    copied.value = true
    setTimeout(() => { copied.value = false }, 2000)
  } catch {
    toast.error(t('ui.copyFailed'))
  }
}
</script>

<template>
  <div class="page">
    <header class="page-head">
      <div>
        <NuxtLink to="/accounts" class="back"><AppIcon name="arrow-left" :size="16" />{{ t('nav.accounts') }}</NuxtLink>
        <h1>{{ ts(account.name) }}</h1>
        <p>{{ accountType(account.type) }}<StatusBadge v-if="!active" :status="account.status" class="state" /></p>
      </div>
      <div v-if="active" class="actions">
        <UiButton icon="send" :to="`/transfer?from=${account.id}`">{{ t('nav.send') }}</UiButton>
        <UiButton variant="secondary" icon="plus" @click="show('top')">{{ t('account.top') }}</UiButton>
        <UiButton variant="secondary" icon="file" :to="`/statement?account=${account.id}`">{{ t('account.statement') }}</UiButton>
      </div>
    </header>

    <div class="cols">
      <section class="panel">
        <header class="panel-head"><h2>{{ t('overview.activity') }}</h2><UiButton :to="`/transactions?accountId=${account.id}`" variant="quiet" size="sm">{{ t('ui.seeAll') }}</UiButton></header>
        <EntryDays v-if="entries.length" :entries="entries" class="flush" />
        <EmptyState v-else icon="receipt" :title="t('activity.empty')" :text="t('activity.emptyText')"><UiButton v-if="active" variant="secondary" @click="show('top')">{{ t('account.top') }}</UiButton></EmptyState>
      </section>

      <div class="stack">
        <section class="panel">
          <p class="muted">{{ t('account.balance') }}</p>
          <p class="amount num">{{ money(account.balanceCents, account.currency) }}</p>
          <p v-if="BigInt(account.overdraftCents) > 0n" class="small muted">{{ t('account.overdraft', { amount: money(account.overdraftCents, account.currency) }) }}</p>
          <button type="button" class="link-button proof" @click="prove">{{ t('account.proof') }}</button>
          <dl class="facts">
            <div class="number"><dt>IBAN</dt><dd class="num">{{ iban(account.iban) }}</dd></div>
            <div><dt>{{ t('account.since') }}</dt><dd>{{ date(account.createdAt) }}</dd></div>
          </dl>
          <UiButton variant="secondary" size="lg" block :icon="copied ? 'check' : 'copy'" @click="copy">{{ t(copied ? 'ui.copied' : 'account.copy') }}</UiButton>
        </section>

        <section v-if="active" class="panel settings">
          <h2>{{ t('account.settings') }}</h2>
          <ul>
            <li><span class="text"><span class="strong">{{ t('account.alert') }}</span><span class="small muted">{{ account.lowBalanceCents ? t('account.alertOn', { amount: money(account.lowBalanceCents, account.currency) }) : t('account.alertOff') }}</span></span><UiButton variant="secondary" size="md" @click="show('alert')">{{ t('ui.edit') }}<span class="sr-only">: {{ t('account.alert') }}</span></UiButton></li>
            <li><span class="text"><span class="strong">{{ t('accounts.name') }}</span><span class="small muted clip">{{ ts(account.name) }}</span></span><UiButton variant="secondary" size="md" @click="show('rename')">{{ t('ui.edit') }}<span class="sr-only">: {{ t('accounts.name') }}</span></UiButton></li>
            <li><span class="text"><span class="strong">{{ t('account.close') }}</span><span class="small muted">{{ t(BigInt(account.balanceCents) === 0n ? 'account.closeReady' : 'account.closeNot') }}</span></span><UiButton variant="secondary" size="md" :disabled="BigInt(account.balanceCents) !== 0n" @click="show('close')">{{ t('account.closeShort') }}</UiButton></li>
          </ul>
        </section>

        <section v-if="account.cards.length" class="panel">
          <h2>{{ t('nav.cards') }}</h2>
          <ul class="cards"><li v-for="card in account.cards" :key="card.id"><BankCard mini :design="card.design" /><span class="num">•••• {{ card.last4 }}</span><StatusBadge v-if="card.status !== 'ACTIVE'" :status="card.status" /></li></ul>
        </section>
      </div>
    </div>

    <UiDialog :open="dialog === 'top'" :title="t('account.top')" :description="t('account.topText')" @close="dialog = ''">
      <form id="top" class="form" @submit.prevent="topUp">
        <UiField :label="t('send.amount')" :error="errors.amount || formError"><UiInput v-model="value" data-autofocus numeric inputmode="decimal" :suffix="account.currency" placeholder="100,00" /></UiField>
      </form>
      <template #footer><UiButton variant="secondary" size="xl" @click="dialog = ''">{{ t('ui.cancel') }}</UiButton><UiButton type="submit" form="top" size="xl" :loading="submitting">{{ t('account.topShort') }}</UiButton></template>
    </UiDialog>

    <UiDialog :open="dialog === 'rename'" :title="t('accounts.name')" @close="dialog = ''">
      <form id="rename" class="form" @submit.prevent="rename"><UiField :label="t('accounts.name')" :error="errors.name || formError"><UiInput v-model="value" data-autofocus maxlength="60" /></UiField></form>
      <template #footer><UiButton variant="secondary" size="xl" @click="dialog = ''">{{ t('ui.cancel') }}</UiButton><UiButton type="submit" form="rename" size="xl" :loading="submitting">{{ t('ui.save') }}</UiButton></template>
    </UiDialog>

    <UiDialog :open="dialog === 'alert'" :title="t('account.alert')" :description="t('account.alertText')" @close="dialog = ''">
      <form id="alert" class="form" @submit.prevent="saveAlert(value)"><UiField :label="t('account.alertLevel')" :error="errors.amount || formError"><UiInput v-model="value" data-autofocus numeric inputmode="decimal" :suffix="account.currency" /></UiField></form>
      <template #footer><UiButton v-if="account.lowBalanceCents" variant="secondary" size="xl" @click="saveAlert(null)">{{ t('account.alertRemove') }}</UiButton><UiButton type="submit" form="alert" size="xl" :loading="submitting">{{ t('ui.save') }}</UiButton></template>
    </UiDialog>

    <ConfirmDialog :open="dialog === 'close'" :title="t('account.closeAsk')" :description="t('account.closeText')" :confirm-label="t('account.close')" danger :pending="submitting" @confirm="close" @cancel="dialog = ''" />

    <UiDialog :open="dialog === 'proof'" :title="t('account.proofTitle')" :description="t('account.proofText')" @close="dialog = ''">
      <SkeletonRows v-if="!proof" :rows="2" />
      <dl v-else class="facts">
        <div><dt>{{ t('account.entries') }}</dt><dd class="num">{{ proof.entryCount }}</dd></div>
        <div><dt>{{ t('account.entrySum') }}</dt><dd class="num strong">{{ money(proof.sumCents, proof.currency) }}</dd></div>
        <div><dt>{{ t('account.stored') }}</dt><dd class="num strong">{{ money(proof.balanceCents, proof.currency) }}</dd></div>
        <div><dt>{{ t('account.difference') }}</dt><dd class="num strong in">{{ money(BigInt(proof.sumCents) - BigInt(proof.balanceCents), proof.currency) }}</dd></div>
      </dl>
    </UiDialog>
  </div>
</template>

<style scoped>
.back { display: inline-flex; align-items: center; gap: 6px; min-height: 28px; color: var(--ink-2); font-size: var(--t-14); font-weight: 500; }
.state { margin-left: 8px; }
.flush { margin-inline: -10px; }
.amount { font-size: var(--t-30); font-weight: 600; letter-spacing: -0.03em; line-height: 1.25; }
.proof { min-height: 32px; font-size: var(--t-14); }
.facts { margin: 8px 0 14px; }
.number { flex-wrap: wrap; }
.settings li { display: flex; align-items: center; gap: 12px; min-height: 64px; border-bottom: 1px solid var(--line); }
.settings li:last-child { border-bottom: 0; }
.text { display: grid; flex: 1; min-width: 0; }
.cards { display: grid; gap: 12px; margin-top: 12px; }
.cards li { display: flex; align-items: center; gap: 12px; }
@media (max-width: 1080px) { .cols > .stack { order: -1; } }
</style>
