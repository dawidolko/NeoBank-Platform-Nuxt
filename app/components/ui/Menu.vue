<!-- Popup with actions or links; arrow keys move between whatever items the caller puts inside. -->
<script setup lang="ts">
const props = defineProps<{ label: string; align?: 'start' | 'end'; width?: number }>()
const popup = usePopup({ align: props.align ?? 'end', minWidth: props.width ?? 220 })
const { open, sheet, trigger, panel, style, target } = popup
const id = useId()
const route = useRoute()

const items = () => [...(panel.value?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? [])]

async function toggle(event: MouseEvent) {
  if (open.value) return popup.hide()
  await popup.show()
  // A click made by the keyboard has no pointer position; only then does focus move in.
  if (event.detail === 0) items()[0]?.focus()
}

function onKey(event: KeyboardEvent) {
  const list = items()
  const index = list.indexOf(document.activeElement as HTMLElement)

  if (event.key === 'ArrowDown') list[(index + 1) % list.length]?.focus()
  else if (event.key === 'ArrowUp') list[(index - 1 + list.length) % list.length]?.focus()
  else if (event.key === 'Escape') {
    event.stopPropagation()
    return popup.hide(true)
  } else if (event.key === 'Tab') return popup.hide()
  else return

  event.preventDefault()
}

const setTrigger = (element: unknown) => { trigger.value = element as HTMLElement | null }
const close = () => popup.hide()

defineExpose({ close })
watch(() => route.fullPath, close)
</script>

<template>
  <div class="menu" @keydown="open && onKey($event)">
    <slot name="trigger" :open="open" :toggle="toggle" :set-ref="setTrigger" :attrs="{ 'aria-expanded': open, 'aria-controls': id, 'aria-haspopup': 'true' as const }" />
    <Teleport v-if="open" :to="target">
      <div v-if="sheet" class="scrim" @click="popup.hide(true)" />
      <div :id="id" ref="panel" class="popup" :class="{ sheet }" :style="style" role="group" :aria-label="label" @keydown="onKey">
        <slot :close="close" />
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.menu { display: inline-flex; }
.popup { position: fixed; z-index: var(--z-popup); overflow-y: auto; padding: 6px; border-radius: var(--r-panel); background: var(--raised); box-shadow: var(--shadow-3), 0 0 0 1px var(--line); overscroll-behavior: contain; }
.scrim { position: fixed; inset: 0; z-index: var(--z-popup); background: var(--scrim); }
.sheet { inset: auto 0 0; max-height: 86dvh; padding: 12px 12px calc(16px + env(safe-area-inset-bottom)); border-radius: 20px 20px 0 0; }
</style>
