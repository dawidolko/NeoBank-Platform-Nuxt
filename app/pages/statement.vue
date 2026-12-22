<!-- A print-ready account statement; "Save as PDF" is the browser's print dialog. -->
<script setup lang="ts">
useSeoMeta({ title: 'Account statement | NeoBank demo', robots: 'noindex' })

interface Statement {
  account: { name: string; iban: string; currency: string }
  holder: string
  from: string
  to: string
  openingCents: string
  closingCents: string
  truncated: boolean
  lines: Array<{ id: string; bookedAt: string; amountCents: string; balanceAfterCents: string; transfer: { title: string; reference: string } }>
}

const route = useRoute()
const { money, signedMoney, date, iban } = useFormat()
const headers = useApiHeaders()
const { data: accountData } = await useFetch<{ accounts: Array<{ id: string; name: string }> }>('/api/accounts', { headers })
const accounts = computed(() => accountData.value?.accounts ?? [])

const day = (offset: number) => new Date(Date.now() - offset * 86_400_000).toISOString().slice(0, 10)
const filter = reactive({
  accountId: typeof route.query.account === 'string' ? route.query.account : (accounts.value[0]?.id ?? ''),
  from: day(30),
  to: day(0),
})

const { data, pending, error } = await useFetch<Statement>('/api/statement', { headers, query: filter })

const print = () => window.print()
</script>

<template>
  <div class="stack">
    <div class="page-head no-print">
      <div>
        <h1>Account statement</h1>
        <p class="muted">Choose the period, then print it or save it as a PDF from the print dialog.</p>
      </div>
      <button class="btn" type="button" :disabled="!data" @click="print"><AppIcon name="download" :size="16" /> Print or save as PDF</button>
    </div>

    <form class="card filters no-print" @submit.prevent>
      <FormField v-slot="{ id }" label="Account">
        <select :id="id" v-model="filter.accountId" class="select">
          <option v-for="a in accounts" :key="a.id" :value="a.id">{{ a.name }}</option>
        </select>
      </FormField>
      <FormField v-slot="{ id }" label="From"><input :id="id" v-model="filter.from" class="input" type="date"></FormField>
      <FormField v-slot="{ id }" label="To"><input :id="id" v-model="filter.to" class="input" type="date"></FormField>
    </form>

    <div v-if="pending" class="card"><SkeletonBlock :rows="8" /></div>
    <div v-else-if="error || !data" class="alert alert-error" role="alert">The statement could not be loaded.</div>
    <article v-else class="card sheet">
      <header class="row-between">
        <div>
          <p class="bank">NeoBank</p>
          <p class="small">Demonstration statement. Not a bank document.</p>
        </div>
        <p class="small right">{{ date(data.from) }} to {{ date(data.to) }}</p>
      </header>
      <dl class="meta">
        <div><dt>Holder</dt><dd>{{ data.holder }}</dd></div>
        <div><dt>Account</dt><dd>{{ data.account.name }}</dd></div>
        <div><dt>IBAN</dt><dd class="mono">{{ iban(data.account.iban) }}</dd></div>
        <div><dt>Opening balance</dt><dd class="money">{{ money(data.openingCents, data.account.currency) }}</dd></div>
      </dl>
      <div class="scroll" tabindex="0" role="region" aria-label="Statement entries">
        <table class="table">
          <caption class="visually-hidden">Entries with running balance</caption>
          <thead>
            <tr><th scope="col">Date</th><th scope="col">Details</th><th scope="col" class="align-right">Amount</th><th scope="col" class="align-right">Balance</th></tr>
          </thead>
          <tbody>
            <tr v-for="line in data.lines" :key="line.id">
              <td class="money">{{ date(line.bookedAt) }}</td>
              <td>{{ line.transfer.title }}<br><span class="tiny muted mono">{{ line.transfer.reference }}</span></td>
              <td class="align-right money">{{ signedMoney(line.amountCents, data.account.currency) }}</td>
              <td class="align-right money">{{ money(line.balanceAfterCents, data.account.currency) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-if="!data.lines.length" class="muted">No entries in this period.</p>
      <p v-if="data.truncated" class="alert alert-info">Only the first 500 entries are shown. Choose a shorter period.</p>
      <p class="closing">Closing balance <strong class="money total-rule">{{ money(data.closingCents, data.account.currency) }}</strong></p>
    </article>
  </div>
</template>

<style scoped>
.filters { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: var(--space-4); }
.bank { font-size: var(--text-xl); font-weight: var(--weight-display); font-stretch: var(--stretch-display); }
.meta { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: var(--space-3); margin: var(--space-5) 0; padding: var(--space-4) 0; border-top: 2px solid var(--brass-deep); border-bottom: 1px solid var(--border); }
.meta dt { font-size: var(--text-xs); color: var(--text-muted); }
.meta dd { margin: 0; font-weight: var(--weight-semibold); overflow-wrap: anywhere; }
.scroll { overflow-x: auto; }
.closing { display: flex; justify-content: flex-end; align-items: baseline; gap: var(--space-4); margin-top: var(--space-4); }
.closing strong { font-size: var(--text-2xl); }

@media print {
  .sheet { border: 0; padding: 0; }
  .scroll { overflow: visible; }
}
</style>
