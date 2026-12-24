<!-- The whole demonstration bank in figures, for the administrator. -->
<script setup lang="ts">
interface Stats { totals: { users: number; accounts: number; transfers: number }; volumeByCurrency: Record<string, string>; depositsByCurrency: Record<string, string>; transfersByStatus: Array<{ status: string; count: number }>; recentTransfers: Array<{ id: string; title: string; reference: string; amountCents: string; currency: string; status: string; createdAt: string; sourceAccount: { user: { firstName: string; lastName: string } } | null }> }

const { t, ts } = useI18n()
const { money, relative } = useFormat()
const { status } = useLabels()
useAppTitle(() => t('nav.adminHome'))
const { data, error } = await useFetch<Stats>('/api/admin/stats' as string, { headers: useApiHeaders() })
const opened = ref('')
</script>

<template>
  <div class="page">
    <header class="page-head"><h1>{{ t('nav.adminHome') }}</h1></header>
    <FormAlert v-if="error" :text="t('error.generic')" />
    <template v-if="data">
      <dl class="panel totals">
        <div><dt>{{ t('nav.adminUsers') }}</dt><dd class="num">{{ data.totals.users }}</dd></div>
        <div><dt>{{ t('nav.accounts') }}</dt><dd class="num">{{ data.totals.accounts }}</dd></div>
        <div><dt>{{ t('admin.transfers') }}</dt><dd class="num">{{ data.totals.transfers }}</dd></div>
        <div v-for="row in data.transfersByStatus" :key="row.status"><dt>{{ t('admin.withStatus', { status: status(row.status) }) }}</dt><dd class="num">{{ row.count }}</dd></div>
      </dl>
      <div class="cols">
        <section class="panel">
          <header class="panel-head"><h2>{{ t('admin.latest') }}</h2><UiButton to="/admin/transactions" size="sm" variant="quiet">{{ t('ui.seeAll') }}</UiButton></header>
          <ul class="list">
            <li v-for="transfer in data.recentTransfers" :key="transfer.id">
              <button type="button" @click="opened = transfer.id">
                <span class="text"><span class="strong clip">{{ ts(transfer.title) }}</span><span class="small muted clip">{{ transfer.sourceAccount ? `${transfer.sourceAccount.user.firstName} ${transfer.sourceAccount.user.lastName}` : t('party.external') }}, {{ relative(transfer.createdAt) }}</span></span>
                <StatusBadge v-if="transfer.status !== 'COMPLETED'" :status="transfer.status" /><span class="num strong">{{ money(transfer.amountCents, transfer.currency) }}</span>
              </button>
            </li>
          </ul>
        </section>
        <section class="panel">
          <h2>{{ t('admin.byCurrency') }}</h2>
          <p class="small muted">{{ t('admin.byCurrencyText') }}</p>
          <table class="table">
            <thead><tr><th scope="col">{{ t('accounts.currency') }}</th><th scope="col" class="right">{{ t('admin.held') }}</th><th scope="col" class="right">{{ t('admin.moved') }}</th></tr></thead>
            <tbody><tr v-for="(cents, code) in data.depositsByCurrency" :key="code"><th scope="row">{{ code }}</th><td class="right num">{{ money(cents, code) }}</td><td class="right num">{{ money(data.volumeByCurrency[code] ?? 0, code) }}</td></tr></tbody>
          </table>
        </section>
      </div>
    </template>
    <UiDialog :open="Boolean(opened)" :title="t('ledger.title')" @close="opened = ''"><LedgerLines v-if="opened" :transfer-id="opened" /></UiDialog>
  </div>
</template>

<style scoped>
.totals { display: flex; flex-wrap: wrap; gap: 16px 56px; }
.totals dt { color: var(--ink-2); font-size: var(--t-13); }
.totals dd { font-size: var(--t-24); font-weight: 600; letter-spacing: -0.02em; }
.cols { grid-template-columns: minmax(0, 1fr) 420px; }
.list { margin-inline: -10px; }
.list button { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 60px; padding: 8px 10px; border-radius: var(--r-tile); }
.list button:hover { background: var(--ground); }
.text { display: grid; flex: 1; min-width: 0; }
@media (max-width: 1180px) { .cols { grid-template-columns: minmax(0, 1fr); } }
@media (max-width: 480px) { .table { font-size: var(--t-13); } .table th, .table td { padding-inline: 6px; } }
</style>
