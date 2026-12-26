<!-- The entries a transfer really wrote, with the sum that has to be zero.
     paired: Money that crosses the edge of the bank has one entry here; the other one is in somebody else's
     books. -->
<script setup lang="ts">
interface Line { id: string; account: string; yours: boolean; amountCents: string; balanceAfterCents: string | null }
interface Booked { id: string; reference: string; title: string; currency: string; sumCents: string; lines: Line[] }

const props = defineProps<{ transferId: string }>()
const { t, ts } = useI18n()
const { signedMoney, money } = useFormat()
const { data, error, status } = await useFetch<{ transfers: Booked[] }>(() => `/api/ledger/transfer/${props.transferId}` as string, { headers: useApiHeaders(), lazy: true })
const transfers = computed(() => data.value?.transfers ?? [])
const paired = computed(() => transfers.value.some((item) => item.lines.length > 1))
</script>

<template>
  <div>
    <SkeletonRows v-if="status === 'pending'" :rows="2" />
    <FormAlert v-else-if="error" :text="t('error.generic')" />
    <template v-else>
      <p class="muted small lead">{{ t(paired ? 'ledger.lead' : 'ledger.single') }}</p>
      <table v-for="item in transfers" :key="item.id" class="table lines">
      <caption :class="{ 'sr-only': transfers.length === 1 }">{{ ts(item.title) }}</caption>
      <thead><tr><th scope="col">{{ t('ledger.account') }}</th><th scope="col" class="right">{{ t('ledger.amount') }}</th></tr></thead>
      <tbody>
        <tr v-for="line in item.lines" :key="line.id">
          <th scope="row">{{ ts(line.account) }}<span v-if="line.balanceAfterCents !== null" class="after">{{ t('ledger.after', { amount: money(line.balanceAfterCents, item.currency) }) }}</span></th>
          <td class="right num" :class="{ in: BigInt(line.amountCents) > 0n }">{{ signedMoney(line.amountCents, item.currency) }}</td>
        </tr>
      </tbody>
      <tfoot v-if="item.lines.length > 1"><tr><th scope="row">{{ t('ledger.sum') }}</th><td class="right num">{{ money(item.sumCents, item.currency) }}</td></tr></tfoot>
      </table>
    </template>
  </div>
</template>

<style scoped>
.lead { margin-bottom: 6px; }
.lines + .lines { margin-top: 20px; }
caption { padding-bottom: 6px; font-weight: 600; text-align: left; }
.after { display: block; color: var(--ink-2); font-size: var(--t-13); font-weight: 400; }
tbody:not(:last-child) tr:last-child > * { border-bottom: 1px solid var(--line); }
tfoot > tr > * { border-bottom: 0; font-weight: 600; }
</style>
