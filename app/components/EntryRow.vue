<!-- One booking in a list: who, what for, how much. Opens the details at the side. -->
<script setup lang="ts">
export interface EntryLike {
  id: string
  amountCents: string
  direction: string
  bookedAt: string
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

const props = defineProps<{ entry: EntryLike; when?: boolean; account?: boolean }>()
const { t, ts } = useI18n()
const { signedMoney, relative, time } = useFormat()
const { category } = useLabels()
const { entryId } = usePanels()
const party = useParty(() => props.entry)

const detail = computed(() => {
  const { transfer } = props.entry
  const parts = [ts(transfer.title) === party.value.name ? category(transfer.category) : ts(transfer.title)]
  parts.push(props.when ? relative(props.entry.bookedAt) : time(props.entry.bookedAt))

  return props.account ? [...parts, ts(props.entry.account.name)] : parts
})
</script>

<template>
  <button type="button" class="entry" aria-haspopup="dialog" @click="entryId = entry.id">
    <MerchantMark :name="party.name" :icon="party.icon" :person="party.person" />
    <span class="text">
      <span class="who clip">{{ party.name }}</span>
      <span class="detail clip"><template v-for="(part, index) in detail" :key="index"><span v-if="index" class="dot" aria-hidden="true">·</span>{{ part }}</template></span>
    </span>
    <span class="side">
      <span class="num amount" :class="{ in: entry.direction === 'CREDIT' }">{{ signedMoney(entry.amountCents, entry.account.currency) }}</span>
      <StatusBadge v-if="entry.transfer.status !== 'COMPLETED'" :status="entry.transfer.status" />
      <span v-else class="sr-only">{{ t('entry.open') }}</span>
    </span>
  </button>
</template>

<style scoped>
.entry { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 60px; padding: 8px 10px; border-radius: var(--r-tile); transition: background-color var(--fast); }
.entry:hover { background: var(--ground); }
.entry:active { background: var(--fill); }
.text { flex: 1; min-width: 0; }
.who { display: block; font-weight: 500; }
.detail { display: block; color: var(--ink-2); font-size: var(--t-13); }
.dot { margin: 0 5px; }
.side { display: grid; justify-items: end; gap: 2px; }
.amount { font-weight: 600; }
</style>
