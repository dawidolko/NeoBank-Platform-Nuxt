<!-- Reads a Polish account number: check digits, bank, branch code and the customer's part. -->
<script setup lang="ts">
import { inspectPolishAccount } from '~~/shared/polishAccount'

const { t } = useI18n()
const value = ref('61 1090 1014 0000 0712 1981 2874')
const report = computed(() => inspectPolishAccount(value.value))
const verdict = computed(() => {
  const { problem, bank, digits } = report.value
  if (!problem) return bank ? t('account.validBank', { bank }) : t('account.validUnknown')

  return t(`account.problem.${problem}` as never, { have: digits.length })
})
const parts = computed(() => [
  { digits: report.value.checkDigits, label: t('account.partCheck') },
  { digits: report.value.sortCode.replace(/(.{4})/g, '$1 ').trim(), label: t('account.partBank') },
  { digits: report.value.customerPart.replace(/(.{4})/g, '$1 ').trim(), label: t('account.partCustomer') },
])
</script>

<template>
  <ToolBox>
    <UiField :label="t('account.number')" :hint="t('account.numberHint')"><UiInput v-model="value" numeric clearable inputmode="numeric" autocomplete="off" spellcheck="false" /></UiField>
    <ToolVerdict v-if="report.problem !== 'empty'" :good="report.valid" :text="verdict" />
    <div v-if="report.digits && report.problem !== 'characters'" class="parts">
      <div v-for="part in parts" :key="part.label" :style="{ flexGrow: Math.max(2, part.digits.length) }"><p class="digits">{{ part.digits || '…' }}</p><p class="small muted">{{ part.label }}</p></div>
    </div>
    <dl v-if="report.digits" class="facts">
      <div><dt>{{ t('account.bank') }}</dt><dd class="strong">{{ report.bank ?? t('account.bankUnknown') }}</dd></div>
      <div v-if="report.sortCode.length === 8"><dt>{{ t('account.sortCode') }}</dt><dd>{{ t(report.sortCodeOk ? 'account.sortOk' : 'account.sortBad') }}</dd></div>
      <div v-if="report.expectedCheckDigits && !report.valid"><dt>{{ t('iban.expected') }}</dt><dd class="num strong">{{ report.expectedCheckDigits }}</dd></div>
      <div v-if="report.valid"><dt>IBAN</dt><dd class="wrap">PL{{ report.grouped }}</dd></div>
    </dl>
  </ToolBox>
</template>

<style scoped>
.parts { display: flex; flex-wrap: wrap; gap: 8px; }
.parts > div { padding: 12px 14px; border-radius: var(--r-tile); background: var(--ground); }
.digits { font-size: 1.125rem; font-weight: 600; font-variant-numeric: tabular-nums; letter-spacing: 0.02em; overflow-wrap: anywhere; }
.wrap { font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
</style>
