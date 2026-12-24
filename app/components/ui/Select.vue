<!-- Select with our own popup list: arrow keys, type-ahead, details per option, a bottom sheet on a phone. -->
<script setup lang="ts" generic="T extends string | number">
import type { IconName } from '~/utils/icons'

export interface SelectOption<V> { value: V; label: string; detail?: string; icon?: IconName; hint?: string }

const props = withDefaults(
  defineProps<{
    options: Array<SelectOption<T>>
    placeholder?: string
    size?: 'md' | 'lg' | 'xl'
    /** Compact pill used in filter rows; it carries its own name. */
    chip?: string
    disabled?: boolean
    label?: string
  }>(),
  { placeholder: '', size: 'xl', chip: undefined, label: undefined },
)
const model = defineModel<T | ''>()
const { t } = useI18n()
const field = useField()
const listId = useId()
const popup = usePopup({ matchWidth: !props.chip, minWidth: props.chip ? 240 : undefined })
const { open, sheet, trigger, panel, style, target } = popup
const active = ref(0)
const heading = ref('')

const selected = computed(() => props.options.find((option) => option.value === model.value))
const chipOn = computed(() => Boolean(props.chip && model.value !== '' && model.value !== undefined))

async function show() {
  heading.value = document.getElementById(field.labelId)?.textContent ?? ''
  active.value = Math.max(0, props.options.findIndex((option) => option.value === model.value))
  await popup.show()
  reveal()
}

const reveal = () => nextTick(() => document.getElementById(`${listId}-${active.value}`)?.scrollIntoView({ block: 'nearest' }))

function choose(index: number) {
  const option = props.options[index]
  if (option) model.value = option.value
  popup.hide(true)
}

let typed = ''
let timer: ReturnType<typeof setTimeout> | undefined

function onKey(event: KeyboardEvent) {
  const last = props.options.length - 1
  const { key } = event

  if (!open.value) {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(key)) {
      event.preventDefault()
      show()
    }
    return
  }

  if (key === 'ArrowDown') active.value = Math.min(last, active.value + 1)
  else if (key === 'ArrowUp') active.value = Math.max(0, active.value - 1)
  else if (key === 'Home') active.value = 0
  else if (key === 'End') active.value = last
  else if (key === 'Enter' || (key === ' ' && !typed)) choose(active.value)
  else if (key === 'Tab') return popup.hide()
  else if (key === 'Escape') {
    event.stopPropagation()
    popup.hide(true)
  } else if (key.length === 1) {
    clearTimeout(timer)
    timer = setTimeout(() => { typed = '' }, 600)
    typed += key.toLocaleLowerCase()
    const index = props.options.findIndex((option) => option.label.toLocaleLowerCase().startsWith(typed))
    if (index >= 0) active.value = index
  } else return

  event.preventDefault()
  reveal()
}
</script>

<template>
  <div class="select" :class="{ inline: chip }">
    <button
      :id="field.id"
      ref="trigger"
      type="button"
      role="combobox"
      aria-haspopup="listbox"
      :aria-expanded="open"
      :aria-controls="listId"
      :aria-activedescendant="open ? `${listId}-${active}` : undefined"
      :aria-label="chip ? (selected && chipOn ? `${chip}: ${selected.label}` : chip) : label"
      :aria-labelledby="chip || label ? undefined : `${field.labelId} ${field.id}`"
      :aria-describedby="field.describedBy.value"
      :aria-invalid="field.invalid.value || undefined"
      :disabled="disabled"
      class="trigger"
      :class="[size, { chip, on: chipOn, open, invalid: field.invalid.value }]"
      @click="open ? popup.hide() : show()"
      @keydown="onKey"
    >
      <AppIcon v-if="selected?.icon && !chip" :name="selected.icon" :size="18" class="lead" />
      <span class="value clip" :class="{ empty: !selected && !chip }">
        {{ chip ? (chipOn ? selected?.label : chip) : (selected?.label ?? placeholder) }}
      </span>
      <span v-if="selected?.detail && !chip" class="detail num">{{ selected.detail }}</span>
      <AppIcon name="chevron-down" :size="16" class="chevron" />
    </button>

    <Teleport v-if="open" :to="target">
      <div v-if="sheet" class="scrim" @click="popup.hide(true)" />
      <div ref="panel" class="popup" :class="{ sheet }" :style="style">
        <p v-if="sheet" class="sheet-title">{{ chip || label || heading || t('ui.choose') }}</p>
        <ul :id="listId" role="listbox" :aria-label="chip ?? label ?? t('ui.choose')">
          <li
            v-for="(option, index) in options"
            :id="`${listId}-${index}`"
            :key="option.value"
            role="option"
            class="option"
            :class="{ active: index === active }"
            :aria-selected="option.value === model"
            @pointermove="active = index"
            @click="choose(index)"
          >
            <AppIcon v-if="option.icon" :name="option.icon" :size="18" class="lead" />
            <span class="text"><span class="clip">{{ option.label }}</span><span v-if="option.hint" class="hint clip">{{ option.hint }}</span></span>
            <span v-if="option.detail" class="detail num">{{ option.detail }}</span>
            <AppIcon name="check" :size="18" class="tick" :class="{ shown: option.value === model }" />
          </li>
        </ul>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.select { min-width: 0; }
.inline { display: inline-block; }
.trigger { display: flex; align-items: center; gap: 9px; width: 100%; padding: 0 13px 0 14px; border: 1px solid var(--line-strong); border-radius: var(--r-control); background: var(--surface); font-size: var(--t-15); transition: border-color var(--fast), box-shadow var(--fast); }
.md { min-height: var(--h-md); }
.lg { min-height: var(--h-lg); }
.xl { min-height: var(--h-xl); }
.trigger:hover { border-color: var(--ink-2); }
.trigger:focus-visible, .trigger.open { outline: none; border-color: var(--brand); box-shadow: 0 0 0 1px var(--brand); }
.trigger.invalid { border-color: var(--alert); }
.trigger:disabled { border-color: var(--line); background: var(--fill); color: var(--ink-2); cursor: not-allowed; }
.value { flex: 1; }
.empty { color: var(--ink-3); }
.lead { color: var(--ink-2); }
.detail { color: var(--ink-2); font-size: var(--t-14); }
.chevron { color: var(--ink-2); transition: transform var(--fast); }
.open .chevron { transform: rotate(180deg); }

.chip { min-height: var(--h-md); width: auto; max-width: 220px; padding: 0 10px 0 13px; border: 0; border-radius: var(--r-full); background: var(--fill); font-size: var(--t-14); font-weight: 500; }
.chip:hover { background: var(--fill-hover); }
.chip.on { background: var(--brand-tint); color: var(--brand-ink); font-weight: 600; }
.chip.on .chevron { color: inherit; }
.chip:focus-visible, .chip.open { box-shadow: 0 0 0 2px var(--brand); }

.popup { position: fixed; z-index: var(--z-popup); overflow-y: auto; padding: 6px; border-radius: var(--r-tile); background: var(--raised); box-shadow: var(--shadow-3), 0 0 0 1px var(--line); overscroll-behavior: contain; }
.option { display: flex; align-items: center; gap: 10px; min-height: 40px; padding: 7px 10px; border-radius: 8px; font-size: var(--t-14); cursor: pointer; }
.option.active { background: var(--fill); }
.option[aria-selected='true'] { font-weight: 600; }
.text { display: grid; flex: 1; min-width: 0; }
.hint { color: var(--ink-2); font-size: var(--t-12); font-weight: 400; }
.tick { color: var(--brand-ink); visibility: hidden; }
.tick.shown { visibility: visible; }

.scrim { position: fixed; inset: 0; z-index: var(--z-popup); background: var(--scrim); }
.sheet { inset: auto 0 0; max-height: 75dvh; padding: 8px 8px calc(12px + env(safe-area-inset-bottom)); border-radius: 20px 20px 0 0; }
.sheet .option { min-height: 52px; padding-inline: 12px; font-size: var(--t-15); }
.sheet-title { padding: 10px 12px 8px; font-weight: 600; font-size: var(--t-17); }
</style>
