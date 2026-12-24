<!-- Date field with a calendar in the page's language; native date inputs follow the browser's instead. -->
<script setup lang="ts">
const props = defineProps<{ min?: string; max?: string; chip?: string; clearable?: boolean }>()
/** Always a plain day such as 2026-12-24, or an empty string. */
const model = defineModel<string>({ default: '' })
const { t, locale } = useI18n()
const field = useField()
const popup = usePopup({ minWidth: 308 })
const { open, sheet, trigger, panel, style, target } = popup

const iso = (date: Date) => date.toISOString().slice(0, 10)
const utc = (day: string) => new Date(`${day}T00:00:00Z`)
const format = (day: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(locale.value === 'pl' ? 'pl-PL' : 'en-GB', { timeZone: 'UTC', ...options }).format(utc(day))

const { dayKey } = useFormat()
const cursor = ref('2026-01-01')
const title = computed(() => format(cursor.value, { month: 'long', year: 'numeric' }))
const shown = computed(() => (model.value ? format(model.value, { day: 'numeric', month: 'short', year: 'numeric' }) : ''))
const weekdays = computed(() =>
  Array.from({ length: 7 }, (_, index) => ({
    short: format(`2026-06-0${index + 1}`, { weekday: 'short' }).slice(0, 2),
    long: format(`2026-06-0${index + 1}`, { weekday: 'long' }),
  })),
)

/** Six weeks starting on the Monday before the first of the month. */
const days = computed(() => {
  const first = utc(`${cursor.value.slice(0, 7)}-01`)
  const offset = (first.getUTCDay() + 6) % 7

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(first)
    date.setUTCDate(1 - offset + index)
    const day = iso(date)

    return { day, inMonth: day.slice(0, 7) === cursor.value.slice(0, 7), off: Boolean((props.min && day < props.min) || (props.max && day > props.max)) }
  })
})

async function show() {
  cursor.value = model.value || dayKey(new Date())
  await popup.show()
  focusDay()
}

const focusDay = () => nextTick(() => panel.value?.querySelector<HTMLElement>(`[data-day="${cursor.value}"]`)?.focus())

function move(amount: number, unit: 'day' | 'month' = 'day') {
  const date = utc(cursor.value)
  if (unit === 'day') date.setUTCDate(date.getUTCDate() + amount)
  else {
    const wanted = date.getUTCDate()
    date.setUTCDate(1)
    date.setUTCMonth(date.getUTCMonth() + amount)
    date.setUTCDate(Math.min(wanted, new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate()))
  }
  cursor.value = iso(date)
}

function pick(day: string) {
  model.value = day
  popup.hide(true)
}

function onKey(event: KeyboardEvent) {
  const steps: Record<string, () => void> = {
    ArrowLeft: () => move(-1), ArrowRight: () => move(1), ArrowUp: () => move(-7), ArrowDown: () => move(7),
    PageUp: () => move(-1, 'month'), PageDown: () => move(1, 'month'),
  }
  if (event.key === 'Escape') {
    event.stopPropagation()
    popup.hide(true)
  } else if (steps[event.key]) {
    event.preventDefault()
    steps[event.key]!()
    focusDay()
  }
}
</script>

<template>
  <div class="date" :class="{ inline: chip }">
    <button
      :id="field.id"
      ref="trigger"
      type="button"
      class="trigger"
      :class="{ chip, on: chip && model, open, invalid: field.invalid.value }"
      aria-haspopup="dialog"
      :aria-expanded="open"
      :aria-describedby="field.describedBy.value"
      :aria-label="chip ? `${chip}${shown ? `: ${shown}` : ''}` : undefined"
      :aria-labelledby="chip ? undefined : `${field.labelId} ${field.id}`"
      @click="open ? popup.hide() : show()"
    >
      <span class="value num" :class="{ empty: !shown }">{{ chip ? (shown ? `${chip} ${shown}` : chip) : (shown || t('ui.pickDate')) }}</span>
      <AppIcon name="calendar" :size="chip ? 16 : 18" class="cal" />
    </button>

    <Teleport v-if="open" :to="target">
      <div v-if="sheet" class="scrim" @click="popup.hide(true)" />
      <div ref="panel" class="popup" :class="{ sheet }" :style="style" role="dialog" :aria-label="chip ?? t('ui.pickDate')" @keydown="onKey">
        <div class="head">
          <strong aria-live="polite">{{ title }}</strong>
          <UiIconButton icon="chevron-left" size="md" plain :label="t('ui.prevMonth')" @click="move(-1, 'month')" />
          <UiIconButton icon="chevron-right" size="md" plain :label="t('ui.nextMonth')" @click="move(1, 'month')" />
        </div>
        <div class="grid" aria-hidden="true"><abbr v-for="day in weekdays" :key="day.long" :title="day.long">{{ day.short }}</abbr></div>
        <div class="grid">
          <button
            v-for="item in days"
            :key="item.day"
            type="button"
            class="day num"
            :class="{ out: !item.inMonth, picked: item.day === model }"
            :data-day="item.day"
            :disabled="item.off"
            :tabindex="item.day === cursor ? 0 : -1"
            :aria-label="format(item.day, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })"
            :aria-pressed="item.day === model"
            @click="pick(item.day)"
          >{{ Number(item.day.slice(8)) }}</button>
        </div>
        <UiButton v-if="clearable && model" variant="secondary" size="md" block class="clear" @click="pick('')">{{ t('ui.clear') }}</UiButton>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.inline { display: inline-block; }
.trigger { display: flex; align-items: center; gap: 8px; width: 100%; min-height: var(--h-xl); padding: 0 13px 0 14px; border: 1px solid var(--line-strong); border-radius: var(--r-control); background: var(--surface); }
.trigger:hover { border-color: var(--ink-2); }
.trigger:focus-visible, .trigger.open { outline: none; border-color: var(--brand); box-shadow: 0 0 0 1px var(--brand); }
.trigger.invalid { border-color: var(--alert); }
.value { flex: 1; }
.empty { color: var(--ink-3); }
.cal { color: var(--ink-2); }
.chip { min-height: var(--h-md); width: auto; padding: 0 11px 0 13px; border: 0; border-radius: var(--r-full); background: var(--fill); font-size: var(--t-14); font-weight: 500; }
.chip .empty { color: inherit; }
.chip:hover { background: var(--fill-hover); }
.chip.on { background: var(--brand-tint); color: var(--brand-ink); font-weight: 600; }
.chip.on .cal { color: inherit; }
.popup { position: fixed; z-index: var(--z-popup); overflow-y: auto; padding: 14px; border-radius: var(--r-panel); background: var(--raised); box-shadow: var(--shadow-3), 0 0 0 1px var(--line); }
.head { display: flex; align-items: center; margin-bottom: 6px; }
.head strong { flex: 1; padding-left: 8px; font-weight: 600; }
.head strong::first-letter { text-transform: uppercase; }
.grid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); }
abbr { padding: 6px 0; color: var(--ink-3); font-size: var(--t-12); text-align: center; text-decoration: none; }
.day { display: grid; place-items: center; min-height: 40px; border-radius: 10px; font-size: var(--t-14); }
.day:hover { background: var(--fill); }
.day.out { color: var(--ink-3); }
.day.picked { background: var(--brand); color: var(--on-brand); font-weight: 600; }
.day:disabled { color: var(--ink-3); opacity: 0.45; cursor: not-allowed; background: none; }
.clear { margin-top: 10px; }
.scrim { position: fixed; inset: 0; z-index: var(--z-popup); background: var(--scrim); }
.sheet { inset: auto 0 0; padding: 16px 16px calc(20px + env(safe-area-inset-bottom)); border-radius: 20px 20px 0 0; }
.sheet .day { min-height: 46px; }
</style>
