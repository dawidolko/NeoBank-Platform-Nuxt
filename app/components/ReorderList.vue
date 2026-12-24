<!-- A list put in order by dragging the handle or with the arrow buttons, each row with a switch. -->
<script setup lang="ts" generic="T extends string">
const props = defineProps<{ labels: Record<T, string>; hidden: T[] }>()
const emit = defineEmits<{ toggle: [T] }>()
const order = defineModel<T[]>({ required: true })
const { t } = useI18n()
const root = ref<HTMLElement | null>(null)
const dragged = shallowRef<T | null>(null)
const spoken = ref('')

function moveTo(item: T, index: number) {
  const next = order.value.filter((other) => other !== item)
  next.splice(index, 0, item)
  order.value = next
  spoken.value = t('order.moved', { name: props.labels[item], n: index + 1, total: next.length })
}

function start(event: PointerEvent, item: T) {
  dragged.value = item
  ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
}

function drop() {
  dragged.value = null
}

function drag(event: PointerEvent) {
  if (!dragged.value || !root.value) return
  const rows = [...root.value.children] as HTMLElement[]
  const index = rows.findIndex((row) => event.clientY < row.getBoundingClientRect().bottom)
  const target = index < 0 ? rows.length - 1 : index
  if (order.value[target] !== dragged.value) moveTo(dragged.value, target)
}
</script>

<template>
  <div>
    <ul ref="root" class="list">
      <li v-for="(item, index) in order" :key="item" :class="{ dragged: dragged === item }">
        <span class="grip" aria-hidden="true" @pointerdown="start($event, item)" @pointermove="drag" @pointerup="drop" @pointercancel="drop"><AppIcon name="grip" :size="18" /></span>
        <UiSwitch :model-value="!hidden.includes(item)" :label="labels[item]" @update:model-value="emit('toggle', item)" />
        <span class="moves">
          <UiIconButton icon="arrow-up" size="sm" plain :label="t('order.up', { name: labels[item] })" :disabled="index === 0" @click="moveTo(item, index - 1)" />
          <UiIconButton icon="arrow-down" size="sm" plain :label="t('order.down', { name: labels[item] })" :disabled="index === order.length - 1" @click="moveTo(item, index + 1)" />
        </span>
      </li>
    </ul>
    <p class="sr-only" role="status">{{ spoken }}</p>
  </div>
</template>

<style scoped>
.list { display: grid; gap: 4px; }
li { display: flex; align-items: center; gap: 8px; min-height: 56px; padding: 4px 8px 4px 0; border-radius: var(--r-tile); background: var(--raised); }
.dragged { position: relative; z-index: 1; box-shadow: var(--shadow-2); }
.grip { display: grid; place-items: center; width: 44px; height: 48px; color: var(--ink-3); cursor: grab; touch-action: none; }
.dragged .grip { cursor: grabbing; }
.moves { display: flex; }
</style>
