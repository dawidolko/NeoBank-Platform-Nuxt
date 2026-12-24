<!-- When a transfer ordered on a given day and hour reaches another Polish bank. -->
<script setup lang="ts">
import { elixirArrival, isBankingDay } from '~~/shared/elixir'

const { t, locale } = useI18n()
const { dayKey } = useFormat()
const form = reactive({ day: '2026-12-28', hour: 12, minute: 0, lead: 60 })
onMounted(() => {
  const now = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Warsaw', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date()).split(':').map(Number)
  Object.assign(form, { day: dayKey(new Date()), hour: now[0]! % 24, minute: Math.floor(now[1]! / 15) * 15 })
})
const two = (value: number) => String(value).padStart(2, '0')
const clock = (minutes: number) => `${two(Math.floor(minutes / 60))}:${two(minutes % 60)}`
const day = (iso: string) => new Intl.DateTimeFormat(locale.value === 'pl' ? 'pl-PL' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`))
const arrival = computed(() => elixirArrival(form.day, form.hour * 60 + form.minute, form.lead))
const ordinary = computed(() => isBankingDay(form.day))
</script>

<template>
  <ToolBox>
    <div class="grid">
      <div class="form">
        <UiField :label="t('elixir.day')"><UiDateField v-model="form.day" min="2026-01-01" /></UiField>
        <div class="form-2 keep">
          <UiField :label="t('elixir.hour')"><UiSelect v-model="form.hour" :options="Array.from({ length: 24 }, (_, value) => ({ value, label: two(value) }))" /></UiField>
          <UiField :label="t('elixir.minute')"><UiSelect v-model="form.minute" :options="[0, 15, 30, 45].map((value) => ({ value, label: two(value) }))" /></UiField>
        </div>
        <UiField :label="t('elixir.lead')" :hint="t('elixir.leadHint')"><UiSelect v-model="form.lead" :options="[0, 30, 60, 90, 120].map((value) => ({ value, label: value ? t('elixir.minutes', { n: value }) : t('elixir.none') }))" /></UiField>
      </div>
      <div class="result" role="status">
        <p class="muted">{{ t('elixir.arrives') }}</p>
        <p class="when">{{ day(arrival.day) }}</p>
        <p class="hour num">{{ clock(arrival.from) }}{{ locale === 'pl' ? ' do ' : ' to ' }}{{ clock(arrival.to) }}</p>
        <p class="muted small">{{ t('elixir.session', { n: arrival.session }) }}<template v-if="!ordinary"> {{ t('elixir.free') }}</template></p>
        <p class="muted small">{{ t('elixir.about') }}</p>
      </div>
    </div>
  </ToolBox>
</template>

<style scoped>
.grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 32px; }
.keep { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.result { display: grid; align-content: center; gap: 4px; padding: 24px; border-radius: var(--r-tile); background: var(--brand-tint); }
.result .muted { color: var(--ink-2); }
.when { font-size: var(--t-20); font-weight: 600; }
.when::first-letter { text-transform: uppercase; }
.hour { margin-bottom: 8px; font-size: var(--t-30); font-weight: 600; letter-spacing: -0.03em; line-height: 1.2; }
@media (max-width: 760px) { .grid { grid-template-columns: minmax(0, 1fr); gap: 20px; } }
</style>
