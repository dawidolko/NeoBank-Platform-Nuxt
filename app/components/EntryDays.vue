<!-- Bookings grouped under the day they happened. -->
<script setup lang="ts">
import type { EntryLike } from './EntryRow.vue'

const props = defineProps<{ entries: EntryLike[]; account?: boolean }>()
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

    // A day's total only means something in one currency and with more than one booking.
    return { key, entries, label: dayLabel(entries[0]!.bookedAt), total: currencies.length === 1 && entries.length > 1 ? signedMoney(total, currencies[0]) : '' }
  })
})
</script>

<template>
  <div class="days">
    <section v-for="day in days" :key="day.key">
      <h2 class="day"><span>{{ day.label }}</span><span class="num">{{ day.total }}</span></h2>
      <ul><li v-for="entry in day.entries" :key="entry.id"><EntryRow :entry="entry" :account="account" /></li></ul>
    </section>
  </div>
</template>

<style scoped>
.days { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; }
.day { display: flex; justify-content: space-between; gap: 12px; padding: 6px 10px; color: var(--ink-2); font-size: var(--t-13); font-weight: 500; letter-spacing: 0; }
.day span:first-child::first-letter { text-transform: uppercase; }
ul { margin-inline: -2px; }
</style>
