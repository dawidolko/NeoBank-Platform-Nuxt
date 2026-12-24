<!-- Every transfer in the bank, with the entries behind each one. -->
<script setup lang="ts">
interface Party { iban: string; name: string; user: { firstName: string; lastName: string } | null }
interface Transfer { id: string; reference: string; title: string; type: string; status: string; amountCents: string; currency: string; createdAt: string; externalName: string | null; externalIban: string | null; sourceAccount: Party | null; destinationAccount: Party | null }

const { t, ts } = useI18n()
const { money, dateTime } = useFormat()
const { status: statusName } = useLabels()
const { forSide } = useCounterparty()
useAppTitle(() => t('nav.adminTransfers'))

const typed = ref('')
const search = ref('')
const status = ref('')
const page = ref(1)
let timer: ReturnType<typeof setTimeout> | undefined
watch(typed, (value) => {
  clearTimeout(timer)
  timer = setTimeout(() => { search.value = value.trim() }, 250)
})
watch([search, status], () => { page.value = 1 })
const { data, error } = await useFetch<{ transfers: Transfer[]; pagination: { pages: number; total: number } }>('/api/admin/transactions' as string, {
  headers: useApiHeaders(), query: computed(() => ({ page: page.value, perPage: 25, ...(search.value ? { search: search.value } : {}), ...(status.value ? { status: status.value } : {}) })),
})
const transfers = computed(() => data.value?.transfers ?? [])
const opened = ref('')
const from = (row: Transfer) => (row.type === 'DEPOSIT' ? forSide(null, row.externalName, row.externalIban) : forSide(row.sourceAccount))
const to = (row: Transfer) => (row.destinationAccount ? forSide(row.destinationAccount) : forSide(null, row.externalName, row.externalIban))
</script>

<template>
  <div class="page">
    <h1>{{ t('nav.adminTransfers') }}</h1>
    <FormAlert v-if="error" :text="t('error.generic')" />
    <section class="panel">
      <div class="filters">
        <div class="search"><UiInput v-model="typed" type="search" icon="search" size="lg" clearable :placeholder="t('admin.searchTransfers')" :aria-label="t('admin.searchTransfers')" /></div>
        <UiSelect v-model="status" :chip="t('admin.status')" :options="[{ value: '', label: t('admin.anyStatus') }, ...['COMPLETED', 'PENDING', 'FAILED', 'REVERSED'].map((value) => ({ value, label: statusName(value) }))]" />
      </div>
      <div v-if="transfers.length" class="table-scroll" tabindex="0" role="region" :aria-label="t('nav.adminTransfers')">
        <table class="table">
          <thead><tr><th scope="col">{{ t('entry.title') }}</th><th scope="col">{{ t('activity.from') }}</th><th scope="col">{{ t('activity.to') }}</th><th scope="col">{{ t('admin.status') }}</th><th scope="col" class="right">{{ t('ledger.amount') }}</th></tr></thead>
          <tbody>
            <tr v-for="row in transfers" :key="row.id">
              <th scope="row"><button type="button" class="link-button" @click="opened = row.id">{{ ts(row.title) }}</button><span class="ref">{{ dateTime(row.createdAt) }}, {{ row.reference }}</span></th>
              <td>{{ from(row) }}</td><td>{{ to(row) }}</td><td><StatusBadge :status="row.status" /></td><td class="right num strong">{{ money(row.amountCents, row.currency) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <EmptyState v-else icon="search" :title="t('activity.none')" :text="t('activity.noneText')" />
      <PageNumbers v-if="data" :page="page" :pages="data.pagination.pages" :total="data.pagination.total" @change="page = $event" />
    </section>
    <UiDialog :open="Boolean(opened)" :title="t('ledger.title')" @close="opened = ''"><LedgerLines v-if="opened" :transfer-id="opened" /></UiDialog>
  </div>
</template>

<style scoped>
.filters { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-bottom: 8px; }
.search { width: min(460px, 100%); }
.link-button { min-height: 24px; text-align: left; }
.ref { display: block; color: var(--ink-2); font-size: var(--t-12); font-weight: 400; }
.table { min-width: 760px; }
</style>
