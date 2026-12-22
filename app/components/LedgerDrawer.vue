<!-- "Show the ledger": the entries behind a figure, their sum and the running balance. -->
<script setup lang="ts">
interface Line {
  id: string
  accountId: string | null
  account: string
  yours: boolean
  direction: 'DEBIT' | 'CREDIT'
  amountCents: string
  balanceAfterCents: string | null
}
interface TransferView {
  id: string
  reference: string
  title: string
  currency: string
  createdAt: string
  sumCents: string
  lines: Line[]
}
interface AccountView {
  id: string
  name: string
  currency: string
  balanceCents: string
  sumCents: string
  entryCount: number
  latest: Array<{
    id: string
    amountCents: string
    balanceAfterCents: string
    bookedAt: string
    transfer: { id: string; title: string }
  }>
}

const ledger = useLedger()
const route = useRoute()
const { money, signedMoney, dateTime, date } = useFormat()

const transfers = ref<TransferView[]>([])
const account = ref<AccountView | null>(null)
const loading = ref(false)
const failure = ref('')

watch(
  () => ledger.target.value,
  async (target) => {
    transfers.value = []
    account.value = null
    failure.value = ''
    if (!target) return

    loading.value = true
    try {
      if (target.kind === 'transfer') {
        const data = await $fetch<{ transfers: TransferView[] }>(`/api/ledger/transfer/${target.id}`)
        transfers.value = data.transfers
      } else {
        const data = await $fetch<{ account: AccountView }>(`/api/ledger/account/${target.id}`)
        account.value = data.account
      }
    } catch (error) {
      failure.value = extractApiError(error, 'The ledger could not be loaded.').message
    } finally {
      loading.value = false
    }
  },
)

watch(() => route.fullPath, ledger.close)

/** The share of an outside payment that another bank books, never a NeoBank row. */
const outside = (view: TransferView) => -BigInt(view.sumCents)
</script>

<template>
  <AppModal :open="ledger.target.value !== null" title="The ledger" size="md" @close="ledger.close">
    <SkeletonBlock v-if="loading" :rows="5" />
    <div v-else-if="failure" class="alert alert-error" role="alert">{{ failure }}</div>

    <template v-else-if="account">
      <p class="small muted">{{ account.name }}: the balance is nothing but the sum of every entry ever booked.</p>
      <dl class="proof">
        <div><dt>Sum of {{ account.entryCount }} entries</dt><dd class="money">{{ money(account.sumCents, account.currency) }}</dd></div>
        <div><dt>Account balance</dt><dd class="money total-rule">{{ money(account.balanceCents, account.currency) }}</dd></div>
      </dl>
      <p class="verdict" :class="{ bad: account.sumCents !== account.balanceCents }">
        <AppIcon :name="account.sumCents === account.balanceCents ? 'check-circle' : 'alert-circle'" :size="18" />
        {{ account.sumCents === account.balanceCents ? 'They match to the last grosz.' : 'They do not match.' }}
      </p>
      <ul class="lines" aria-label="Latest entries with running balance">
        <li v-for="entry in account.latest" :key="entry.id">
          <button type="button" class="line-title ledger-link" @click="ledger.openTransfer(entry.transfer.id)">
            {{ entry.transfer.title }}
          </button>
          <span class="money" :class="BigInt(entry.amountCents) > 0n ? 'amount-positive' : ''">{{ signedMoney(entry.amountCents, account.currency) }}</span>
          <span class="tiny muted">{{ date(entry.bookedAt) }}</span>
          <span class="tiny muted money">then {{ money(entry.balanceAfterCents, account.currency) }}</span>
        </li>
      </ul>
    </template>

    <template v-else>
      <p v-if="transfers.length > 1" class="small muted">
        An exchange is two transfers. Each currency balances on its own, against the bank's exchange position.
      </p>
      <section v-for="view in transfers" :key="view.id" class="view">
        <h3>{{ view.title }}</h3>
        <p class="tiny muted"><span class="mono">{{ view.reference }}</span> · {{ dateTime(view.createdAt) }}</p>
        <ul class="lines">
          <li v-for="line in view.lines" :key="line.id">
            <span class="line-title">{{ line.account }}<span v-if="line.yours" class="badge badge-primary">yours</span></span>
            <span class="money" :class="line.direction === 'CREDIT' ? 'amount-positive' : ''">{{ signedMoney(line.amountCents, view.currency) }}</span>
            <span class="tiny muted">{{ line.direction === 'CREDIT' ? 'Credit' : 'Debit' }}</span>
            <span class="tiny muted money">{{ line.balanceAfterCents === null ? 'balance private' : `balance ${money(line.balanceAfterCents, view.currency)}` }}</span>
          </li>
          <li v-if="outside(view) !== 0n" class="outside">
            <span class="line-title">Outside NeoBank</span>
            <span class="money">{{ signedMoney(outside(view), view.currency) }}</span>
            <span class="tiny muted wide">Booked by the other bank, not a row in this ledger.</span>
          </li>
        </ul>
        <p class="sum">
          <span>{{ outside(view) === 0n ? 'Sum of the entries' : 'Sum including the outside side' }}</span>
          <strong class="money total-rule">{{ money(0, view.currency) }}</strong>
        </p>
      </section>
    </template>
  </AppModal>
</template>

<style scoped>
.view + .view { margin-top: var(--space-6); }
.lines { list-style: none; margin: var(--space-3) 0 0; padding: 0; border-top: 2px solid var(--brass-deep); }
.lines li { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 0 var(--space-3); align-items: baseline; padding: var(--space-2) 0; border-bottom: 1px solid var(--border); }
.lines li > :nth-child(2n) { text-align: right; justify-self: end; }
.line-title { font-weight: var(--weight-medium); overflow-wrap: anywhere; text-align: left; justify-self: start; justify-content: flex-start; }
.line-title .badge { margin-left: var(--space-2); }
.outside { border-bottom-style: dashed; }
.wide { grid-column: 1 / -1; justify-self: start !important; }
.sum { display: flex; justify-content: space-between; align-items: baseline; gap: var(--space-3); margin-top: var(--space-3); font-size: var(--text-sm); }
.sum strong { font-size: var(--text-xl); }
.proof { margin: var(--space-4) 0 0; display: flex; flex-direction: column; gap: var(--space-2); }
.proof div { display: flex; justify-content: space-between; align-items: baseline; gap: var(--space-3); }
.proof dd { margin: 0; font-size: var(--text-xl); font-weight: var(--weight-bold); }
.verdict { display: flex; align-items: center; gap: var(--space-2); margin-top: var(--space-3); color: var(--success); font-weight: var(--weight-semibold); }
.verdict.bad { color: var(--danger); }
</style>
