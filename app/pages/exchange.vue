<!-- Exchange between own accounts: what goes out, what comes in, and at which rate. -->
<script setup lang="ts">
const { t, ts } = useI18n()
const { money, parseAmount } = useFormat()
const { currencyName } = useLabels()
useAppTitle(() => t('nav.exchange'))

const [{ active, options, toOptions, refresh }, { data: rateData }] = await Promise.all([useAccounts(), useFetch<{ rates: Record<string, string> }>('/api/exchange' as string, { headers: useApiHeaders() })])
const rates = computed(() => rateData.value?.rates ?? {})
const form = reactive({ fromAccountId: active.value[0]?.id ?? '', toAccountId: '', amount: '100' })
const from = computed(() => active.value.find((account) => account.id === form.fromAccountId))
const to = computed(() => active.value.find((account) => account.id === form.toAccountId))
const targets = computed(() => active.value.filter((account) => account.currency !== from.value?.currency))
watchEffect(() => {
  if (!targets.value.some((account) => account.id === form.toAccountId)) form.toAccountId = targets.value[0]?.id ?? ''
})

const rate = (code?: string) => BigInt(rates.value[code ?? ''] ?? 1_000_000)
const incoming = computed(() => {
  const cents = parseAmount(form.amount)

  return cents && to.value && from.value ? (cents * rate(from.value.currency)) / rate(to.value.currency) : 0n
})
const number = (code: string) => (Number(rates.value[code]) / 1_000_000)
const { locale } = useI18n()
const plain = (value: number) => value.toLocaleString(locale.value === 'pl' ? 'pl-PL' : 'en-GB', { minimumFractionDigits: 4, maximumFractionDigits: 4 })
const pair = computed(() => (from.value && to.value ? `1 ${to.value.currency} = ${plain(Number(rate(to.value.currency)) / Number(rate(from.value.currency)))} ${from.value.currency}` : ''))

function swap() {
  const { fromAccountId } = form
  form.fromAccountId = form.toAccountId
  form.toAccountId = fromAccountId
}

const { errors, submitting, formError, submit } = useFormErrors()
const done = ref<{ id: string; text: string } | null>(null)
async function exchange() {
  const answer = await submit(() => $fetch<{ transferId: string; convertedCents: string }>('/api/exchange' as string, { method: 'POST', body: form }))
  if (!answer) return
  done.value = { id: answer.transferId, text: t('exchange.doneText', { out: money(parseAmount(form.amount) ?? 0, from.value?.currency), into: money(answer.convertedCents, to.value?.currency) }) }
  await refresh()
}
</script>

<template>
  <div class="page">
    <h1>{{ t('nav.exchange') }}</h1>
    <div class="cols">
      <form class="panel form" @submit.prevent="exchange">
        <FormAlert v-if="formError" :text="formError" />
        <template v-if="targets.length">
          <UiField :label="t('exchange.from')" :error="errors.fromAccountId"><UiSelect v-model="form.fromAccountId" :options="options" /></UiField>
          <UiField :label="t('exchange.out')" :error="errors.amount"><UiInput v-model="form.amount" numeric inputmode="decimal" :suffix="from?.currency" class="wide-number" /></UiField>
          <div class="swap"><UiIconButton icon="arrow-left-right" size="xl" filled :label="t('exchange.swap')" @click="swap" /><span class="num small muted">{{ pair }}</span></div>
          <UiField :label="t('exchange.to')" :error="errors.toAccountId"><UiSelect v-model="form.toAccountId" :options="toOptions(targets)" /></UiField>
          <p class="get"><span class="muted">{{ t('exchange.get') }}</span><span class="num" aria-live="polite">{{ money(incoming, to?.currency) }}</span></p>
          <UiButton type="submit" size="xl" block :loading="submitting" :disabled="!incoming">{{ t('exchange.do') }}</UiButton>
        </template>
        <EmptyState v-else icon="arrow-left-right" :title="t('exchange.empty')" :text="t('exchange.emptyText')"><UiButton to="/accounts" variant="secondary">{{ t('accounts.open') }}</UiButton></EmptyState>
      </form>
      <section class="panel">
        <h2>{{ t('exchange.rates') }}</h2>
        <p class="small muted">{{ t('exchange.ratesText') }}</p>
        <dl class="facts"><div v-for="code in Object.keys(rates).filter((item) => item !== 'PLN')" :key="code"><dt>1 {{ code }}, {{ currencyName(code) }}</dt><dd class="num strong">{{ plain(number(code)) }} PLN</dd></div></dl>
      </section>
    </div>
    <UiDialog :open="Boolean(done)" :title="t('exchange.done')" :description="done?.text" @close="done = null">
      <LedgerLines v-if="done" :transfer-id="done.id" />
      <p class="small muted after">{{ t('exchange.ledger', { from: ts(from?.name), to: ts(to?.name) }) }}</p>
      <template #footer><UiButton size="xl" @click="done = null">{{ t('ui.close') }}</UiButton></template>
    </UiDialog>
  </div>
</template>

<style scoped>
.swap { display: flex; align-items: center; gap: 14px; }
.swap :deep(svg) { transform: rotate(90deg); }
.get { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; padding: 14px 16px; border-radius: var(--r-tile); background: var(--ground); }
.get .num { font-size: var(--t-24); font-weight: 600; letter-spacing: -0.02em; }
.after { margin-top: 12px; }
</style>
