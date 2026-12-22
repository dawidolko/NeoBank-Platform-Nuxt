<!-- One statement line; the amount opens the ledger behind it. -->
<script setup lang="ts">
interface EntryLike {
  id: string
  transferId?: string
  direction: 'DEBIT' | 'CREDIT'
  amountCents: string
  bookedAt: string
  account?: { name?: string; currency?: string } | null
  transfer: {
    reference: string
    title: string
    type: string
    status: string
    externalName?: string | null
    externalIban?: string | null
    sourceAccount?: { name?: string; user?: { firstName: string; lastName: string } | null } | null
    destinationAccount?: { name?: string; user?: { firstName: string; lastName: string } | null } | null
  }
}

const props = withDefaults(
  defineProps<{
    entry: EntryLike
    showAccount?: boolean
    /** Fallback when the entry was fetched without its account relation. */
    currency?: string
    to?: string
  }>(),
  { showAccount: false, currency: undefined, to: undefined },
)

const { signedMoney, relative } = useFormat()
const { forEntry } = useCounterparty()

const isCredit = computed(() => props.entry.direction === 'CREDIT')
const currency = computed(() => props.entry.account?.currency ?? props.currency ?? 'PLN')
const ledger = useLedger()
const counterparty = computed(() => forEntry(props.entry.transfer, props.entry.direction))
</script>

<template>
  <div class="tx-row" :class="{ 'tx-link': to }">
    <span class="tx-icon" :class="isCredit ? 'tx-in' : 'tx-out'">
      <AppIcon :name="isCredit ? 'arrow-down-left' : 'arrow-up-right'" :size="16" />
    </span>
    <span class="visually-hidden">{{ isCredit ? 'Money in' : 'Money out' }}</span>

    <div class="tx-body">
      <NuxtLink v-if="to" :to="to" class="tx-title truncate">{{ entry.transfer.title }}</NuxtLink>
      <p v-else class="tx-title truncate">{{ entry.transfer.title }}</p>
      <p class="tiny muted truncate">
        {{ counterparty }}
        <template v-if="showAccount && entry.account?.name"> · {{ entry.account.name }}</template>
        · {{ relative(entry.bookedAt) }}
      </p>
    </div>

    <div class="tx-amount">
      <button
        v-if="entry.transferId"
        type="button"
        class="ledger-link money"
        :class="isCredit ? 'amount-positive' : 'amount-negative'"
        :aria-label="`${signedMoney(entry.amountCents, currency)}, show the ledger`"
        @click="ledger.openTransfer(entry.transferId)"
      >
        {{ signedMoney(entry.amountCents, currency) }}
      </button>
      <p v-else class="money" :class="isCredit ? 'amount-positive' : 'amount-negative'">
        {{ signedMoney(entry.amountCents, currency) }}
      </p>
      <p class="tiny muted mono reference">{{ entry.transfer.reference }}</p>
    </div>
  </div>
</template>

<style scoped>
.tx-row {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 12px 0;
  border-bottom: 1px solid var(--border);
  color: inherit;
  text-decoration: none;
}

.tx-row:last-child { border-bottom: none; }

.tx-row { position: relative; min-height: 60px; }
.tx-link a.tx-title { display: block; color: inherit; }
/* The title link covers the whole row; the amount button sits above it. */
.tx-link a.tx-title::after { content: ''; position: absolute; inset: 0; }
.tx-amount .ledger-link { position: relative; z-index: 1; }
@media (max-width: 420px) { .reference { display: none; } }

.tx-link:hover { background: var(--surface-muted); }

.tx-icon {
  width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  font-size: 0.95rem;
  font-weight: 700;
  flex-shrink: 0;
}

.tx-in { background: var(--success-soft); color: var(--success); }
.tx-out { background: var(--surface-muted); color: var(--text-muted); }

.tx-body { flex: 1; min-width: 0; }
.tx-title { font-weight: var(--weight-semibold); font-size: var(--text-sm); }

.tx-amount { text-align: right; flex-shrink: 0; }
</style>
