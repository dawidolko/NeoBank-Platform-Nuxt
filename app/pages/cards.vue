<!-- Payment cards: the chosen one large, its controls, its look, and a test payment. -->
<script setup lang="ts">
import { CARD_DESIGNS, type CardDesign } from '~~/shared/cardDesigns'

interface Card {
  id: string; last4: string; brand: string; type: string; status: string; virtual: boolean; onlinePayments: boolean; design: string
  perPaymentLimitCents: string | null; dailyLimitCents: string | null; spentTodayCents: string; expiryMonth: number; expiryYear: number
  account: { id: string; name: string; currency: string; balanceCents: string }
}

const { t, ts } = useI18n()
const { money, toInput } = useFormat()
const { fullName } = useAuth()
const toast = useToast()
useAppTitle(() => t('nav.cards'))

const [{ data, error, refresh }, { active, options }] = await Promise.all([useFetch<{ cards: Card[] }>('/api/cards' as string, { headers: useApiHeaders() }), useAccounts()])
const cards = computed(() => (data.value?.cards ?? []).filter((card) => card.status !== 'EXPIRED'))
const chosen = ref('')
const card = computed(() => cards.value.find((item) => item.id === chosen.value) ?? cards.value[0])
const frozen = computed(() => card.value?.status === 'BLOCKED')
const kind = (item: Card) => t(item.virtual ? 'cards.virtual' : item.type === 'CREDIT' ? 'cards.credit' : 'cards.debit')
const expiry = (item: Card) => `${String(item.expiryMonth).padStart(2, '0')}/${String(item.expiryYear).slice(-2)}`

const controls = useFormErrors()
async function change(body: Record<string, unknown>, done: string) {
  const ok = await controls.submit(() => $fetch<unknown>(`/api/cards/${card.value!.id}` as string, { method: 'PATCH', body }))
  if (ok) toast.success(done)
  else if (!controls.errors.value.perPaymentLimit && !controls.errors.value.dailyLimit) toast.error(t('cards.notChanged'), Object.values(controls.errors.value)[0])
  await refresh()

  return Boolean(ok)
}
const freeze = computed({ get: () => frozen.value, set: (value) => change({ frozen: value }, t(value ? 'cards.frozen' : 'cards.unfrozen')) })
const online = computed({ get: () => card.value?.onlinePayments, set: (value) => change({ onlinePayments: value }, t(value ? 'cards.onlineOn' : 'cards.onlineOff')) })

const dialog = ref<'' | 'limits' | 'design' | 'new' | 'pay' | 'cancel'>('')
const limits = reactive({ per: '', daily: '' })
const draft = ref<CardDesign>('river')
const newAccount = ref('')
function open(name: typeof dialog.value) {
  controls.clear()
  creating.clear()
  paying.clear()
  limits.per = toInput(card.value?.perPaymentLimitCents)
  limits.daily = toInput(card.value?.dailyLimitCents)
  draft.value = name === 'new' ? 'mint' : ((card.value?.design as CardDesign) ?? 'river')
  newAccount.value ||= active.value[0]?.id ?? ''
  paid.value = null
  dialog.value = name
}
const finish = async (work: Promise<boolean>) => { if (await work) dialog.value = '' }
const saveLimits = () => finish(change({ perPaymentLimit: limits.per.trim() || null, dailyLimit: limits.daily.trim() || null }, t('cards.limitsSaved')))
const saveDesign = () => finish(change({ design: draft.value }, t('cards.designSaved')))
const cancel = () => finish(change({ cancel: true }, t('cards.cancelled')))

const creating = useFormErrors()
async function create() {
  const answer = await creating.submit(() => $fetch<{ card: { id: string } }>('/api/cards' as string, { method: 'POST', body: { accountId: newAccount.value, design: draft.value } }))
  if (!answer) return
  toast.success(t('cards.created'))
  await refresh()
  chosen.value = answer.card.id
  dialog.value = ''
}

const SHOPS = ['Biedronka', 'Netflix', 'Orlen', 'Empik', 'Uber', 'Booking.com']
const payment = reactive({ merchant: 'Biedronka', amount: '', online: true })
const paying = useFormErrors()
const paid = ref<{ id: string } | null>(null)
async function pay() {
  const answer = await paying.submit(() => $fetch<{ transfer: { id: string } }>(`/api/cards/${card.value!.id}` as string, { method: 'POST', body: payment }))
  if (!answer) return
  paid.value = answer.transfer
  await refresh()
}
const used = computed(() => (card.value?.dailyLimitCents ? Number((BigInt(card.value.spentTodayCents) * 100n) / BigInt(card.value.dailyLimitCents)) : 0))
</script>

<template>
  <div class="page">
    <header class="page-head"><h1>{{ t('nav.cards') }}</h1><UiButton icon="plus" @click="open('new')">{{ t('cards.new') }}</UiButton></header>
    <FormAlert v-if="error" :text="t('error.generic')" />

    <div v-if="card" class="layout">
      <div class="left">
        <BankCard :design="card.design" :last4="card.last4" :holder="fullName" :brand="card.brand" :kind="kind(card)" :expiry="expiry(card)" :frozen="frozen" />
        <UiButton variant="secondary" size="xl" block icon="sliders" @click="open('design')">{{ t('cards.design') }}</UiButton>
        <ul v-if="cards.length > 1" class="picker" :aria-label="t('cards.yours')">
          <li v-for="item in cards" :key="item.id">
            <button type="button" class="pick" :class="{ on: item.id === card.id }" :aria-pressed="item.id === card.id" @click="chosen = item.id">
              <BankCard mini :design="item.design" /><span class="text"><span class="strong clip">{{ kind(item) }} <span class="num">•••• {{ item.last4 }}</span></span><span class="small muted clip">{{ ts(item.account.name) }}</span></span>
              <StatusBadge v-if="item.status !== 'ACTIVE'" :status="item.status" /><AppIcon v-else-if="item.id === card.id" name="check" :size="18" class="in" />
            </button>
          </li>
        </ul>
      </div>

      <div class="stack">
        <section class="panel">
          <h2>{{ kind(card) }} <span class="num">•••• {{ card.last4 }}</span></h2>
          <p class="muted">{{ t('cards.linked', { account: ts(card.account.name), amount: money(card.account.balanceCents, card.account.currency) }) }}</p>
          <div class="switches">
            <UiSwitch v-model="online" :label="t('cards.online')" :description="t('cards.onlineText')" :disabled="controls.submitting.value" />
            <UiSwitch v-model="freeze" :label="t('cards.freeze')" :description="t('cards.freezeText')" :disabled="controls.submitting.value" />
          </div>
        </section>

        <section class="panel">
          <header class="panel-head"><h2>{{ t('cards.limits') }}</h2><UiButton variant="secondary" size="md" @click="open('limits')">{{ t('ui.edit') }}<span class="sr-only">: {{ t('cards.limits') }}</span></UiButton></header>
          <dl class="facts">
            <div><dt>{{ t('cards.per') }}</dt><dd class="num strong">{{ card.perPaymentLimitCents ? money(card.perPaymentLimitCents, card.account.currency) : t('cards.noLimit') }}</dd></div>
            <div><dt>{{ t('cards.daily') }}</dt><dd class="num strong">{{ card.dailyLimitCents ? money(card.dailyLimitCents, card.account.currency) : t('cards.noLimit') }}</dd></div>
            <div><dt>{{ t('cards.today') }}</dt><dd class="num strong">{{ money(card.spentTodayCents, card.account.currency) }}</dd></div>
          </dl>
          <UiMeter v-if="card.dailyLimitCents" :value="used" :label="t('cards.today')" :tone="used >= 100 ? 'alert' : 'brand'" />
        </section>

        <section class="panel try">
          <div><h2>{{ t('cards.try') }}</h2><p class="muted small">{{ t('cards.tryText') }}</p></div>
          <UiButton variant="secondary" icon="shopping-bag" @click="open('pay')">{{ t('cards.tryOpen') }}</UiButton>
        </section>

        <button type="button" class="link-button cancel" @click="open('cancel')">{{ t('cards.cancel') }}</button>
      </div>
    </div>
    <section v-else class="panel"><EmptyState icon="credit-card" :title="t('cards.empty')" :text="t('cards.emptyText')"><UiButton @click="open('new')">{{ t('cards.new') }}</UiButton></EmptyState></section>

    <UiDialog v-if="card" :open="dialog === 'limits'" :title="t('cards.limits')" :description="t('cards.limitsText')" @close="dialog = ''">
      <form id="limits" class="form" @submit.prevent="saveLimits">
        <UiField :label="t('cards.per')" :error="controls.errors.value.perPaymentLimit"><UiInput v-model="limits.per" data-autofocus numeric inputmode="decimal" :suffix="card.account.currency" /></UiField>
        <UiField :label="t('cards.daily')" :error="controls.errors.value.dailyLimit"><UiInput v-model="limits.daily" numeric inputmode="decimal" :suffix="card.account.currency" /></UiField>
      </form>
      <template #footer><UiButton variant="secondary" size="xl" @click="dialog = ''">{{ t('ui.cancel') }}</UiButton><UiButton type="submit" form="limits" size="xl" :loading="controls.submitting.value">{{ t('ui.save') }}</UiButton></template>
    </UiDialog>

    <UiDialog :open="dialog === 'design' || dialog === 'new'" :title="t(dialog === 'new' ? 'cards.new' : 'cards.design')" :description="dialog === 'new' ? t('cards.newText') : undefined" wide @close="dialog = ''">
      <div class="form">
        <FormAlert v-if="creating.formError.value" :text="creating.formError.value" />
        <UiField v-if="dialog === 'new'" :label="t('entry.account')" :error="creating.errors.value.accountId"><UiSelect v-model="newAccount" :options="options" /></UiField>
        <fieldset class="designs">
          <legend>{{ t('cards.design') }}</legend>
          <label v-for="design in CARD_DESIGNS" :key="design" :class="{ on: draft === design }">
            <input v-model="draft" type="radio" name="design" :value="design">
            <BankCard :design="design" :last4="dialog === 'new' ? '0000' : card?.last4" aria-hidden="true" /><span>{{ t(`design.${design}`) }}</span>
          </label>
        </fieldset>
      </div>
      <template #footer><UiButton variant="secondary" size="xl" @click="dialog = ''">{{ t('ui.cancel') }}</UiButton><UiButton size="xl" :loading="controls.submitting.value || creating.submitting.value" @click="dialog === 'new' ? create() : saveDesign()">{{ t(dialog === 'new' ? 'cards.create' : 'ui.save') }}</UiButton></template>
    </UiDialog>

    <UiDialog v-if="card" :open="dialog === 'pay'" :title="t(paid ? 'cards.paid' : 'cards.try')" :description="paid ? undefined : t('cards.payText')" @close="dialog = ''">
      <LedgerLines v-if="paid" :transfer-id="paid.id" />
      <form v-else id="pay" class="form" @submit.prevent="pay">
        <FormAlert v-if="paying.formError.value" :text="paying.formError.value" />
        <UiField :label="t('cards.shop')" :error="paying.errors.value.merchant"><UiSelect v-model="payment.merchant" :options="SHOPS.map((value) => ({ value, label: value }))" /></UiField>
        <UiField :label="t('send.amount')" :error="paying.errors.value.amount"><UiInput v-model="payment.amount" numeric inputmode="decimal" :suffix="card.account.currency" /></UiField>
        <UiSwitch v-model="payment.online" :label="t('cards.payOnline')" />
      </form>
      <template #footer>
        <UiButton v-if="paid" size="xl" @click="dialog = ''">{{ t('ui.close') }}</UiButton>
        <template v-else><UiButton variant="secondary" size="xl" @click="dialog = ''">{{ t('ui.cancel') }}</UiButton><UiButton type="submit" form="pay" size="xl" :loading="paying.submitting.value">{{ t('cards.pay') }}</UiButton></template>
      </template>
    </UiDialog>

    <ConfirmDialog :open="dialog === 'cancel'" :title="t('cards.cancelAsk')" :description="t('cards.cancelText')" :confirm-label="t('cards.cancel')" danger :pending="controls.submitting.value" @confirm="cancel" @cancel="dialog = ''" />
  </div>
</template>

<style scoped>
.layout { display: grid; grid-template-columns: 380px minmax(0, 1fr); gap: 40px; align-items: start; }
.left { display: grid; gap: 16px; }
.picker { display: grid; gap: 4px; margin-top: 8px; }
.pick { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 60px; padding: 8px 12px; border-radius: var(--r-tile); }
.pick:hover { background: var(--fill); }
.pick.on { background: var(--surface); }
.text { display: grid; flex: 1; min-width: 0; }
.switches { display: grid; gap: 4px; margin-top: 12px; }
.facts + .meter { margin: 4px 0 8px; }
.try { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 24px; }
.cancel { justify-self: start; min-height: 44px; color: var(--alert); }
.designs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; margin: 0; padding: 0; border: 0; }
.designs legend { margin-bottom: 8px; padding: 0; font-size: var(--t-14); font-weight: 500; }
.designs label { position: relative; display: grid; gap: 8px; font-size: var(--t-14); font-weight: 500; text-align: center; cursor: pointer; }
.designs input { position: absolute; opacity: 0; }
.designs .bank-card { border-radius: 10px; }
.designs .on .bank-card { box-shadow: 0 0 0 3px var(--raised), 0 0 0 5px var(--brand); }
.designs label:has(:focus-visible) .bank-card { outline: 2px solid var(--ink); outline-offset: 6px; }
.designs .on { color: var(--brand-ink); font-weight: 600; }
@media (max-width: 1080px) { .layout { grid-template-columns: 320px minmax(0, 1fr); gap: 24px; } }
@media (max-width: 820px) { .layout { grid-template-columns: minmax(0, 1fr); } .left { width: 100%; max-width: 420px; margin-inline: auto; } }
@media (max-width: 480px) { .designs { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
</style>
