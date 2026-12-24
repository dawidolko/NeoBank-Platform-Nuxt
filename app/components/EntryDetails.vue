<!-- Everything about one booking, used in the side panel and on the printable page. -->
<script setup lang="ts">
import type { EntryLike } from './EntryRow.vue'

export type FullEntry = EntryLike & {
  balanceAfterCents: string
  account: { id: string; name: string; iban: string; currency: string }
  transfer: EntryLike['transfer'] & { id: string; reference: string; cardId?: string | null; externalIban?: string | null; sourceAccount?: { iban: string } | null; destinationAccount?: { iban: string } | null }
}

const props = defineProps<{ entry: FullEntry; editable?: boolean }>()
const emit = defineEmits<{ change: [] }>()
const { t, ts } = useI18n()
const { signedMoney, money, dateTime, iban } = useFormat()
const { category, transferType } = useLabels()
const toast = useToast()
const party = useParty(() => props.entry)

const otherIban = computed(() => {
  const { transfer, direction } = props.entry
  const own = direction === 'CREDIT' ? transfer.sourceAccount?.iban : transfer.destinationAccount?.iban

  return own ?? transfer.externalIban ?? ''
})

const chosen = computed({
  get: () => props.entry.transfer.category,
  set: async (value) => {
    try {
      await $fetch<unknown>(`/api/transactions/${props.entry.id}` as string, { method: 'PATCH', body: { category: value } })
      toast.success(t('entry.categorySaved'), category(value))
      emit('change')
    } catch (error) {
      toast.error(t('entry.categoryFailed'), extractApiError(error).message)
    }
  },
})
const options = computed(() => [...SPENDING_CATEGORIES, 'INCOME'].map((value) => ({ value, label: category(value), icon: CATEGORY_ICONS[value] })))
</script>

<template>
  <div class="details">
    <div class="top">
      <MerchantMark :name="party.name" :icon="party.icon ?? (party.person ? undefined : CATEGORY_ICONS[entry.transfer.category])" :person="party.person" :size="56" />
      <p class="name">{{ party.name }}</p>
      <p class="sum display" :class="{ in: entry.direction === 'CREDIT' }">{{ signedMoney(entry.amountCents, entry.account.currency) }}</p>
      <p class="muted small">{{ dateTime(entry.bookedAt) }}</p>
      <StatusBadge :status="entry.transfer.status" />
    </div>

    <UiField v-if="editable && entry.transfer.category !== 'TRANSFER'" :label="t('entry.category')">
      <UiSelect v-model="chosen" :options="options" size="lg" />
    </UiField>

    <dl class="facts">
      <div><dt>{{ t('entry.title') }}</dt><dd>{{ ts(entry.transfer.title) }}</dd></div>
      <div v-if="!editable || entry.transfer.category === 'TRANSFER'"><dt>{{ t('entry.category') }}</dt><dd>{{ category(entry.transfer.category) }}</dd></div>
      <div><dt>{{ t('entry.account') }}</dt><dd>{{ ts(entry.account.name) }}</dd></div>
      <div v-if="otherIban"><dt>{{ t('entry.otherIban') }}</dt><dd class="number">{{ iban(otherIban) }}</dd></div>
      <div><dt>{{ t('entry.type') }}</dt><dd>{{ entry.transfer.cardId ? t('entry.byCard') : transferType(entry.transfer.type) }}</dd></div>
      <div><dt>{{ t('entry.reference') }}</dt><dd class="number">{{ entry.transfer.reference }}</dd></div>
      <div><dt>{{ t('entry.balanceAfter') }}</dt><dd class="num">{{ money(entry.balanceAfterCents, entry.account.currency) }}</dd></div>
    </dl>

    <section>
      <h3>{{ t('ledger.title') }}</h3>
      <LedgerLines :transfer-id="entry.transfer.id" />
    </section>
  </div>
</template>

<style scoped>
.details { display: grid; gap: 20px; }
.top { display: grid; justify-items: start; gap: 4px; }
.name { margin-top: 8px; font-weight: 600; overflow-wrap: anywhere; }
.sum { font-size: 1.75rem; line-height: 1.2; }
.top .badge { margin-top: 6px; }
.number { font-variant-numeric: tabular-nums; }
</style>
