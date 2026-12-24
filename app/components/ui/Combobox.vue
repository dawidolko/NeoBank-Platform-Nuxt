<!-- Text field that filters a list while typing; what was typed can also stand on its own. -->
<script setup lang="ts">
export interface ComboOption { value: string; label: string; hint?: string }

const props = defineProps<{ options: ComboOption[]; placeholder?: string; emptyText?: string }>()
const emit = defineEmits<{ pick: [ComboOption] }>()
const model = defineModel<string>({ default: '' })
const { id, describedBy, invalid } = useField()
const listId = useId()
const popup = usePopup({ matchWidth: true })
const { open, trigger, panel, style, target } = popup
const active = ref(-1)

const fold = (text: string) => text.toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f\s]/g, '').replace(/ł/g, 'l')
const matches = computed(() => {
  const needle = fold(model.value)

  return props.options.filter((option) => fold(option.label + (option.hint ?? '')).includes(needle)).slice(0, 8)
})

async function show() {
  // The list belongs under the field even on a phone, where the keyboard is open.
  await popup.show()
  popup.sheet.value = false
  await nextTick()
  window.dispatchEvent(new Event('resize'))
}

function pick(option: ComboOption | undefined) {
  if (!option) return
  model.value = option.value
  emit('pick', option)
  popup.hide()
}

function onKey(event: KeyboardEvent) {
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    if (!open.value) return show()
    const step = event.key === 'ArrowDown' ? 1 : -1
    active.value = (active.value + step + matches.value.length) % Math.max(1, matches.value.length)
  } else if (event.key === 'Enter' && open.value && active.value >= 0) {
    event.preventDefault()
    pick(matches.value[active.value])
  } else if (event.key === 'Escape' && open.value) {
    event.stopPropagation()
    popup.hide()
  } else if (event.key === 'Tab') popup.hide()
}
</script>

<template>
  <div>
    <span ref="trigger" class="box" :class="{ invalid }">
      <input
        :id="id"
        v-model="model"
        role="combobox"
        aria-autocomplete="list"
        :aria-expanded="open && matches.length > 0"
        :aria-controls="listId"
        :aria-activedescendant="active >= 0 && open ? `${listId}-${active}` : undefined"
        :aria-invalid="invalid || undefined"
        :aria-describedby="describedBy"
        :placeholder="placeholder"
        autocomplete="off"
        spellcheck="false"
        @click="show"
        @input="active = -1; show()"
        @keydown="onKey"
      >
    </span>
    <Teleport v-if="open && (matches.length || emptyText)" :to="target">
      <div ref="panel" class="popup" :style="style">
        <ul :id="listId" role="listbox">
          <li
            v-for="(option, index) in matches"
            :id="`${listId}-${index}`"
            :key="option.value"
            role="option"
            :aria-selected="index === active"
            class="option"
            :class="{ active: index === active }"
            @pointermove="active = index"
            @pointerdown.prevent="pick(option)"
          >
            <span class="clip">{{ option.label }}</span>
            <span v-if="option.hint" class="hint num clip">{{ option.hint }}</span>
          </li>
        </ul>
        <p v-if="!matches.length" class="none">{{ emptyText }}</p>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.box { display: flex; min-height: var(--h-xl); border: 1px solid var(--line-strong); border-radius: var(--r-control); background: var(--surface); }
.box:hover { border-color: var(--ink-2); }
.box:focus-within { border-color: var(--brand); box-shadow: 0 0 0 1px var(--brand); }
.box.invalid { border-color: var(--alert); }
input { width: 100%; padding: 0 14px; border: 0; border-radius: inherit; background: none; }
input:focus { outline: none; }
input::placeholder { color: var(--ink-3); opacity: 1; }
.popup { position: fixed; z-index: var(--z-popup); overflow-y: auto; padding: 6px; border-radius: var(--r-tile); background: var(--raised); box-shadow: var(--shadow-3), 0 0 0 1px var(--line); }
.option { display: grid; padding: 8px 10px; border-radius: 8px; cursor: pointer; line-height: 1.35; }
.option.active { background: var(--fill); }
.hint { color: var(--ink-2); font-size: var(--t-13); }
.none { padding: 10px; color: var(--ink-2); font-size: var(--t-14); }
@media (pointer: coarse) { input { font-size: 16px; } .option { min-height: 48px; } }
</style>
