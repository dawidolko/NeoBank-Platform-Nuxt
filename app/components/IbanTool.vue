<!-- Checks any IBAN in the browser and shows each step of the check. -->
<script setup lang="ts">
import { IBAN_REGISTRY, inspectIban } from '~~/shared/ibanRegistry'
import { toIban } from '~~/shared/polishAccount'

const { t, locale } = useI18n()
const toast = useToast()
const route = useRoute()
const value = ref(typeof route.query.iban === 'string' ? route.query.iban : 'PL61 1090 1014 0000 0712 1981 2874')
const report = computed(() => inspectIban(toIban(value.value)))
const country = computed(() => {
  const code = report.value.country
  if (!code) return ''

  return locale.value === 'en' ? IBAN_REGISTRY[code]!.name : (new Intl.DisplayNames('pl', { type: 'region' }).of(code) ?? IBAN_REGISTRY[code]!.name)
})
const verdict = computed(() => (report.value.valid ? t('iban.valid', { country: country.value }) : t(`iban.problem.${report.value.problem}` as never, { n: report.value.expectedLength ?? 0, have: report.value.iban.length })))
const copied = ref(false)
async function copy() {
  try {
    await navigator.clipboard.writeText(report.value.iban)
    copied.value = true
    setTimeout(() => { copied.value = false }, 2000)
  } catch { toast.error(t('ui.copyFailed')) }
}
</script>

<template>
  <ToolBox>
    <UiField :label="t('iban.label')" :hint="t('iban.hint')"><UiInput v-model="value" numeric clearable autocomplete="off" spellcheck="false" autocapitalize="characters" class="long" /></UiField>
    <ToolVerdict v-if="value.trim()" :good="report.valid" :text="verdict" />
    <template v-if="report.numeric">
      <dl class="facts">
        <div><dt>{{ t('iban.print') }}</dt><dd class="strong wrap">{{ report.grouped }}</dd></div>
        <div><dt>{{ t('iban.country') }}</dt><dd>{{ country || t('iban.unknown') }}</dd></div>
        <div><dt>{{ t('iban.length') }}</dt><dd class="num">{{ t('iban.lengthOf', { have: report.iban.length, n: report.expectedLength ?? '?' }) }}</dd></div>
        <div><dt>{{ t('iban.numeric') }}</dt><dd class="wrap small">{{ report.numeric }}</dd></div>
        <div><dt>{{ t('iban.remainder') }}</dt><dd class="num">{{ report.remainder }}</dd></div>
        <div v-if="report.expectedCheckDigits && !report.valid"><dt>{{ t('iban.expected') }}</dt><dd class="num">{{ report.expectedCheckDigits }}</dd></div>
      </dl>
      <div><UiButton variant="secondary" size="xl" :icon="copied ? 'check' : 'copy'" @click="copy">{{ t(copied ? 'ui.copied' : 'iban.copy') }}</UiButton></div>
    </template>
  </ToolBox>
</template>

<style scoped>
.wrap { font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
.long { font-size: 1.125rem; }
</style>
