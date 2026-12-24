<!-- All accounts with their balances, and opening another one. -->
<script setup lang="ts">
const { t, ts } = useI18n()
const { money, maskIban } = useFormat()
const { accountType, currencyName } = useLabels()
const toast = useToast()
useAppTitle(() => t('nav.accounts'))

const { accounts, refresh, error } = await useAccounts()
const open = computed(() => accounts.value.filter((account) => account.status !== 'CLOSED'))
const closed = computed(() => accounts.value.filter((account) => account.status === 'CLOSED'))
const totals = computed(() => {
  const sums = new Map<string, bigint>()
  for (const account of open.value) sums.set(account.currency, (sums.get(account.currency) ?? 0n) + BigInt(account.balanceCents))

  return [...sums]
})

const creating = ref(false)
const form = reactive({ name: '', type: 'CHECKING', currency: 'PLN' })
const { errors, submitting, formError, submit, clear } = useFormErrors()

function start() {
  clear()
  Object.assign(form, { name: '', type: 'CHECKING', currency: 'PLN' })
  creating.value = true
}

async function create() {
  const created = await submit(() => $fetch<{ account: { id: string; name: string } }>('/api/accounts' as string, { method: 'POST', body: form }))
  if (!created) return
  toast.success(t('accounts.opened'), created.account.name)
  creating.value = false
  await refresh()
}
</script>

<template>
  <div class="page">
    <header class="page-head">
      <div><h1>{{ t('nav.accounts') }}</h1><p class="num">{{ totals.map(([code, cents]) => money(cents, code)).join(', ') }}</p></div>
      <UiButton icon="plus" @click="start">{{ t('accounts.open') }}</UiButton>
    </header>
    <FormAlert v-if="error" :text="t('error.generic')" />

    <section class="panel">
      <ul class="list">
        <li v-for="account in open" :key="account.id">
          <NuxtLink :to="`/accounts/${account.id}`" class="row">
            <MerchantMark :name="account.name" :icon="account.type === 'SAVINGS' ? 'piggy-bank' : 'wallet'" :size="44" />
            <span class="text"><span class="strong clip">{{ ts(account.name) }}</span><span class="small muted">{{ accountType(account.type) }}, <span class="num">{{ maskIban(account.iban) }}</span></span></span>
            <StatusBadge v-if="account.status !== 'ACTIVE'" :status="account.status" />
            <span class="num balance">{{ money(account.balanceCents, account.currency) }}</span>
            <AppIcon name="chevron-right" :size="18" class="go" />
          </NuxtLink>
        </li>
      </ul>
      <EmptyState v-if="!open.length" icon="wallet" :title="t('accounts.empty')" :text="t('accounts.emptyText')" />
    </section>

    <section v-if="closed.length" class="panel">
      <h2>{{ t('accounts.closed') }}</h2>
      <ul class="list">
        <li v-for="account in closed" :key="account.id">
          <NuxtLink :to="`/accounts/${account.id}`" class="row"><span class="text"><span class="clip">{{ ts(account.name) }}</span><span class="small muted num">{{ maskIban(account.iban) }}</span></span><StatusBadge status="CLOSED" /></NuxtLink>
        </li>
      </ul>
    </section>

    <UiDialog :open="creating" :title="t('accounts.open')" @close="creating = false">
      <form id="new-account" class="form" @submit.prevent="create">
        <FormAlert v-if="formError" :text="formError" />
        <UiField :label="t('accounts.name')" :error="errors.name"><UiInput v-model="form.name" data-autofocus maxlength="60" :placeholder="t('accounts.namePlaceholder')" /></UiField>
        <UiRadioCards v-model="form.type" :legend="t('accounts.type')" :columns="2" :options="[{ value: 'CHECKING', label: accountType('CHECKING'), icon: 'wallet' }, { value: 'SAVINGS', label: accountType('SAVINGS'), icon: 'piggy-bank' }]" />
        <UiField :label="t('accounts.currency')" :error="errors.currency"><UiSelect v-model="form.currency" :options="['PLN', 'EUR', 'USD', 'GBP'].map((value) => ({ value, label: value, hint: currencyName(value) }))" /></UiField>
      </form>
      <template #footer>
        <UiButton variant="secondary" size="xl" @click="creating = false">{{ t('ui.cancel') }}</UiButton>
        <UiButton type="submit" form="new-account" size="xl" :loading="submitting">{{ t('accounts.open') }}</UiButton>
      </template>
    </UiDialog>
  </div>
</template>

<style scoped>
.list { margin: -8px -12px; }
h2 + .list { margin-top: 8px; }
.row { display: flex; align-items: center; gap: 14px; min-height: 72px; padding: 10px 12px; color: var(--ink); text-decoration: none; }
.list li + li { border-top: 1px solid var(--line); }
.row:hover { background: var(--ground); }
.text { display: grid; flex: 1; min-width: 0; }
.balance { font-size: var(--t-17); font-weight: 600; }
.go { color: var(--ink-3); }
@media (max-width: 480px) { .go { display: none; } .balance { font-size: var(--t-15); } .row { gap: 12px; } }
</style>
