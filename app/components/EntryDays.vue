<!-- Bookings grouped under the day they happened, each with the balance it left behind. A day shows its total only in one currency and with more than one booking. -->
<script setup lang="ts">
import type { EntryLike } from './EntryRow.vue'

const props = defineProps<{ entries: EntryLike[]; account?: boolean }>()
const { t } = useI18n()
const { dayKey, dayLabel, signedMoney } = useFormat()

const days = computed(() => {
  const groups = new Map<string, EntryLike[]>()
  for (const entry of props.entries) {
    const key = dayKey(entry.bookedAt)
    groups.set(key, [...(groups.get(key) ?? []), entry])
  }

  return [...groups].map(([key, entries]) => {
    const currencies = [...new Set(entries.map((entry) => entry.account.currency))]
    const total = entries.reduce((sum, entry) => sum + BigInt(entry.amountCents), 0n)

    return { key, entries, label: dayLabel(entries[0]!.bookedAt), total: currencies.length === 1 && entries.length > 1 ? signedMoney(total, currencies[0]) : '' }
  })
})
</script>

<template>
  <div class="days">
    <p class="head" :class="{ one: !account }" aria-hidden="true">
      <span /><span>{{ t('activity.who') }}</span><span>{{ t('entry.category') }}</span><span v-if="account">{{ t('entry.account') }}</span><span>{{ t('activity.time') }}</span><span class="right">{{ t('ledger.amount') }}</span><span class="right">{{ t('entry.balanceAfter') }}</span>
    </p>
    <section v-for="day in days" :key="day.key">
      <h2 class="day"><span>{{ day.label }}</span><span v-if="day.total" class="num">{{ t('activity.dayTotal', { amount: day.total }) }}</span></h2>
      <ul><li v-for="entry in day.entries" :key="entry.id"><EntryRow :entry="entry" :account="account" ledger /></li></ul>
    </section>
  </div>
</template>

<style scoped>
.days { --ledger: 36px minmax(0, 2.4fr) minmax(0, 1fr) minmax(0, 1.1fr) 48px 128px 128px; --ledger-one: 36px minmax(0, 2.4fr) minmax(0, 1fr) 48px 128px 128px; container: list / inline-size; }
.head { display: none; }
.day { position: sticky; top: var(--bar); z-index: 1; display: flex; justify-content: space-between; gap: 12px; padding: 7px 10px; background: var(--fill); font-size: var(--t-13); font-weight: 600; letter-spacing: 0; }
.day .num { color: var(--ink-2); font-weight: 500; }
.day span:first-child::first-letter { text-transform: uppercase; }
li + li { border-top: 1px solid var(--line); }
@container list (min-width: 820px) {
  .head { display: grid; grid-template-columns: var(--ledger); column-gap: 16px; padding: 0 10px 8px; color: var(--ink-2); font-size: var(--t-13); }
  .head.one { grid-template-columns: var(--ledger-one); }
  .right { text-align: right; }
}
@media print { .day { position: static; } }
</style>
