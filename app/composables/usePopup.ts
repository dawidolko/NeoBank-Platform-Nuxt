/* Places a popup next to its trigger, or turns it into a bottom sheet on a phone.
   popupHostKey: The open dialog, so a popup opened from inside it stays part of it for assistive technology.
   zoom: The accessibility panel enlarges the page with zoom on the body; styles are scaled by it, boxes are
   not. */
import type { InjectionKey, Ref } from 'vue'

export const popupHostKey: InjectionKey<Ref<HTMLElement | null>> = Symbol('popup host')

const GAP = 6
const EDGE = 8

export function usePopup(options: { align?: 'start' | 'end'; matchWidth?: boolean; minWidth?: number } = {}) {
  const open = ref(false)
  const sheet = ref(false)
  const trigger = ref<HTMLElement | null>(null)
  const panel = ref<HTMLElement | null>(null)
  const style = ref<Record<string, string>>({})
  const host = inject(popupHostKey, null)
  const target = computed(() => host?.value ?? 'body')

  function place() {
    if (!trigger.value || !panel.value || sheet.value) return

    const zoom = Number.parseFloat(getComputedStyle(document.body).zoom) || 1
    const box = trigger.value.getBoundingClientRect()
    const width = Math.max(options.matchWidth ? box.width : 0, options.minWidth ?? 0, options.matchWidth ? 0 : panel.value.offsetWidth * zoom)
    const below = window.innerHeight - box.bottom - GAP - EDGE
    const above = box.top - GAP - EDGE
    const height = panel.value.scrollHeight * zoom
    const up = height > below && above > below
    const left = options.align === 'end' ? box.right - width : box.left

    style.value = {
      left: `${Math.max(EDGE, Math.min(left, window.innerWidth - width - EDGE)) / zoom}px`,
      maxHeight: `${Math.max(120, up ? above : below) / zoom}px`,
      ...(up ? { bottom: `${(window.innerHeight - box.top + GAP) / zoom}px` } : { top: `${(box.bottom + GAP) / zoom}px` }),
      ...(options.matchWidth || options.minWidth ? { width: `${width / zoom}px` } : {}),
    }
  }

  async function show() {
    if (open.value) return
    sheet.value = window.innerWidth < 640
    style.value = sheet.value ? {} : { visibility: 'hidden' }
    open.value = true
    await nextTick()
    place()
  }

  function hide(returnFocus = false) {
    if (!open.value) return
    open.value = false
    if (returnFocus) trigger.value?.focus()
  }

  function onPointer(event: PointerEvent) {
    const node = event.target as Node
    if (!trigger.value?.contains(node) && !panel.value?.contains(node)) hide()
  }

  function onScroll(event: Event) {
    if (!panel.value?.contains(event.target as Node)) place()
  }

  watch(open, (value) => {
    const change = value ? 'addEventListener' : 'removeEventListener'
    document[change]('pointerdown', onPointer as EventListener, true)
    window[change]('scroll', onScroll, true)
    window[change]('resize', place)
  })

  onBeforeUnmount(() => {
    document.removeEventListener('pointerdown', onPointer as EventListener, true)
    window.removeEventListener('scroll', onScroll, true)
    window.removeEventListener('resize', place)
  })

  return { open, sheet, trigger, panel, style, target, show, hide }
}
