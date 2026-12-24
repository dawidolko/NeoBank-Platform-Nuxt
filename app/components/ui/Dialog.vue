<!-- Modal surface: a centred dialog, a panel at the side (both a bottom sheet on a phone), or the whole phone screen. -->
<script setup lang="ts">
const props = withDefaults(
  defineProps<{ open: boolean; title: string; description?: string; kind?: 'dialog' | 'side' | 'full'; wide?: boolean; hideTitle?: boolean }>(),
  { kind: 'dialog', description: undefined },
)
const emit = defineEmits<{ close: [] }>()
const { t } = useI18n()
const titleId = useId()
const surface = ref<HTMLElement | null>(null)
let opener: HTMLElement | null = null

provide(popupHostKey, surface)

const FOCUSABLE = 'a[href], button:not([disabled]):not([tabindex="-1"]), input:not([disabled]), textarea, [tabindex="0"]'

function onKey(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    event.stopPropagation()
    return emit('close')
  }
  if (event.key !== 'Tab' || !surface.value) return

  const list = [...surface.value.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((item) => item.offsetParent !== null)
  const edge = event.shiftKey ? list[0] : list.at(-1)
  if (document.activeElement === edge || document.activeElement === surface.value) {
    if (document.activeElement === surface.value && !event.shiftKey) return
    event.preventDefault()
    ;(event.shiftKey ? list.at(-1) : list[0])?.focus()
  }
}

watch(
  () => props.open,
  async (open) => {
    if (!import.meta.client) return
    document.documentElement.style.overflow = open ? 'hidden' : ''
    if (open) {
      opener = document.activeElement as HTMLElement | null
      await nextTick()
      const first = surface.value?.querySelector<HTMLElement>('[data-autofocus] input, input[data-autofocus]')
      ;(first ?? surface.value)?.focus()
    } else {
      opener?.focus?.()
    }
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  if (props.open) document.documentElement.style.overflow = ''
})
</script>

<template>
  <Teleport to="body">
    <Transition :name="kind === 'full' ? 'side' : kind">
      <div v-if="open" class="overlay" :class="kind" @pointerdown.self="emit('close')">
        <div ref="surface" class="surface" :class="{ wide, bare: hideTitle }" role="dialog" aria-modal="true" :aria-labelledby="titleId" tabindex="-1" @keydown="onKey">
          <header class="head">
            <h2 :id="titleId" :class="{ 'sr-only': hideTitle }">{{ title }}</h2>
            <UiIconButton icon="x" size="lg" plain :label="t('ui.close')" class="close" @click="emit('close')" />
          </header>
          <div class="body">
            <p v-if="description" class="description">{{ description }}</p>
            <slot />
          </div>
          <footer v-if="$slots.footer" class="foot"><slot name="footer" /></footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.overlay { position: fixed; inset: 0; z-index: var(--z-overlay); display: flex; background: var(--scrim); }
.dialog { align-items: center; justify-content: center; padding: 24px; }
.side { justify-content: flex-end; }
.surface { display: flex; flex-direction: column; background: var(--raised); box-shadow: var(--shadow-3); }
.surface:focus { outline: none; }
.dialog .surface { width: 100%; max-width: 440px; max-height: calc(100dvh - 48px); border-radius: 20px; }
.dialog .wide { max-width: 620px; }
.side .surface { width: min(460px, 100%); height: 100dvh; }
.full .surface { width: 100%; height: 100dvh; }
.head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 16px 14px 8px 24px; }
.head h2 { font-size: var(--t-20); }
.close { margin-left: auto; }
.bare { position: relative; }
.bare .head { position: absolute; top: 14px; right: 14px; padding: 0; }
.bare .body { padding-top: 16px; }
.body { flex: 1; min-height: 0; overflow-y: auto; padding: 8px 24px 24px; overscroll-behavior: contain; }
.description { margin-bottom: 16px; color: var(--ink-2); }
.foot { display: flex; justify-content: flex-end; gap: 8px; padding: 14px 24px calc(20px + env(safe-area-inset-bottom)); }

.dialog-enter-active, .dialog-leave-active, .side-enter-active, .side-leave-active { transition: opacity var(--normal); }
.dialog-enter-active .surface, .dialog-leave-active .surface, .side-enter-active .surface, .side-leave-active .surface { transition: transform var(--normal) var(--ease); }
.dialog-enter-from, .dialog-leave-to, .side-enter-from, .side-leave-to { opacity: 0; }
.dialog-enter-from .surface, .dialog-leave-to .surface { transform: translateY(12px); }
.side-enter-from .surface, .side-leave-to .surface { transform: translateX(40px); }

@media (max-width: 640px) {
  .overlay { align-items: flex-end; padding: 0; }
  .dialog .surface, .side .surface { width: 100%; max-width: none; height: auto; max-height: 92dvh; border-radius: 20px 20px 0 0; }
  .head { padding: 12px 8px 4px 16px; }
  .body { padding: 8px 16px 20px; }
  .foot { padding-inline: 16px; }
  .foot > :deep(*) { flex: 1; }
  .dialog-enter-from .surface, .dialog-leave-to .surface, .side-enter-from .surface, .side-leave-to .surface { transform: translateY(100%); }
}
</style>
