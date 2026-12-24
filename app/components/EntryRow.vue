<!-- One booking in a list: who, what for, how much and what was left. In a wide list the parts line up in columns. Opens the details at the side. -->
<script setup lang="ts">
export interface EntryLike {
  id: string
  amountCents: string
  direction: string
  bookedAt: string
  balanceAfterCents?: string
  account: { name: string; currency: string }
  transfer: {
    title: string
    type: string
    category: string
    status: string
    externalName?: string | null
    sourceAccount?: { name?: string; own?: boolean; exchange?: boolean; user?: { firstName: string; lastName: string } | null } | null
    destinationAccount?: { name?: string; own?: boolean; exchange?: boolean; user?: { firstName: string; lastName: string } | null } | null
  }
}

const props = defineProps<{ entry: EntryLike; when?: boolean; account?: boolean; ledger?: boolean }>()
const { t, ts } = useI18n()
const { money, signedMoney, relative, time } = useFormat()
const { category } = useLabels()
const { entryId } = usePanels()
const party = useParty(() => props.entry)

const icon = computed(() => party.value.icon ?? (party.value.person ? undefined : CATEGORY_ICONS[props.entry.transfer.category]))
const what = computed(() => {
  const title = ts(props.entry.transfer.title)

  return title === party.value.name || title === ts(props.entry.account.name) ? '' : title
})
const at = computed(() => (props.when ? relative(props.entry.bookedAt) : time(props.entry.bookedAt)))
const detail = computed(() => (props.account ? [what.value || at.value, ts(props.entry.account.name)] : [what.value || category(props.entry.transfer.category), at.value]).join(', '))
</script>

<template>
  <button type="button" class="entry" :class="{ ledger, one: !account }" aria-haspopup="dialog" @click="entryId = entry.id">
    <MerchantMark :name="party.name" :icon="icon" :person="party.person" :size="36" />
    <span class="text">
      <span class="who clip">{{ party.name }}</span>
      <span class="detail clip">{{ detail }}</span>
      <span v-if="ledger" class="what clip">{{ what }}</span>
    </span>
    <template v-if="ledger">
      <span class="col clip" aria-hidden="true">{{ category(entry.transfer.category) }}</span>
      <span v-if="account" class="col clip" aria-hidden="true">{{ ts(entry.account.name) }}</span>
      <span class="col num" aria-hidden="true">{{ at }}</span>
    </template>
    <span class="side">
      <span class="num amount" :class="{ in: entry.direction === 'CREDIT' }">{{ signedMoney(entry.amountCents, entry.account.currency) }}</span>
      <StatusBadge v-if="entry.transfer.status !== 'COMPLETED'" :status="entry.transfer.status" />
      <span v-else-if="ledger && entry.balanceAfterCents" class="num left"><span class="sr-only">{{ t('entry.balanceAfter') }}: </span>{{ money(entry.balanceAfterCents, entry.account.currency) }}</span>
    </span>
    <span class="sr-only">{{ t('entry.open') }}</span>
  </button>
</template>

<style scoped>
.entry { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 56px; padding: 7px 10px; }
.entry:hover { background: var(--ground); }
.entry:active { background: var(--fill); }
.entry:focus-visible { outline-offset: -2px; }
.text { flex: 1; min-width: 0; }
.who { display: block; font-weight: 600; line-height: 1.35; }
.detail, .what { display: block; color: var(--ink-2); font-size: var(--t-13); line-height: 1.35; }
.side { display: grid; justify-items: end; gap: 1px; }
.amount { font-weight: 600; line-height: 1.35; }
.left { color: var(--ink-2); font-size: var(--t-13); line-height: 1.35; }
.what, .col { display: none; }
@container list (min-width: 820px) {
  .ledger { display: grid; grid-template-columns: var(--ledger); column-gap: 16px; min-height: 46px; padding-block: 5px; font-size: var(--t-14); }
  .ledger.one { grid-template-columns: var(--ledger-one); }
  .ledger .text { display: flex; align-items: baseline; gap: 10px; }
  .ledger .who { flex-shrink: 0; max-width: 100%; }
  .ledger .detail { display: none; }
  .ledger .what, .ledger .col { display: block; color: var(--ink-2); }
  .ledger .side { grid-template-columns: subgrid; column-gap: 16px; grid-column: span 2; align-items: center; justify-items: end; }
  .ledger .left { font-size: inherit; }
}
</style>
