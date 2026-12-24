<!-- Short label on hover or keyboard focus. The text is repeated by the control's own accessible name. -->
<script setup lang="ts">
const props = defineProps<{ text: string }>()

const root = ref<HTMLElement | null>(null)
const spot = ref<Record<string, string> | null>(null)
let timer: ReturnType<typeof setTimeout> | undefined

function show(event: Event) {
  if (!props.text || !window.matchMedia('(hover: hover)').matches) return
  if (event.type === 'focusin' && !(event.target as HTMLElement).matches(':focus-visible')) return

  clearTimeout(timer)
  timer = setTimeout(() => {
    const box = root.value?.firstElementChild?.getBoundingClientRect()
    if (!box) return
    const below = box.bottom + 40 < window.innerHeight
    const x = Math.min(Math.max(box.left + box.width / 2, 70), window.innerWidth - 70)
    spot.value = { left: `${x}px`, ...(below ? { top: `${box.bottom + 6}px` } : { bottom: `${window.innerHeight - box.top + 6}px` }) }
  }, 350)
}

function hide() {
  clearTimeout(timer)
  spot.value = null
}

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <span ref="root" class="tip-root" @pointerenter="show" @pointerleave="hide" @focusin="show" @focusout="hide" @pointerdown="hide" @keydown.esc="hide">
    <slot />
    <Teleport v-if="spot" to="body"><span class="tip" :style="spot" aria-hidden="true">{{ text }}</span></Teleport>
  </span>
</template>

<style scoped>
.tip-root { display: inline-flex; }
.tip {
  position: fixed;
  z-index: var(--z-toast);
  padding: 5px 9px;
  border-radius: 7px;
  background: var(--ink);
  color: var(--ground);
  font-size: var(--t-12);
  font-weight: 500;
  line-height: 1.3;
  white-space: nowrap;
  pointer-events: none;
  transform: translateX(-50%);
}
</style>
