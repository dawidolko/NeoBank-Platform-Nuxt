<!-- On/off setting with its label and an explanation; the whole row is the target. -->
<script setup lang="ts">
defineProps<{ label: string; description?: string; disabled?: boolean }>()
const model = defineModel<boolean>()
const id = useId()
</script>

<template>
  <button
    type="button"
    role="switch"
    class="row"
    :aria-checked="model"
    :aria-labelledby="`${id}-l`"
    :aria-describedby="description ? `${id}-d` : undefined"
    :disabled="disabled"
    @click="model = !model"
  >
    <span class="text">
      <span :id="`${id}-l`" class="label">{{ label }}</span>
      <span v-if="description" :id="`${id}-d`" class="desc">{{ description }}</span>
    </span>
    <span class="track" :class="{ on: model }"><span class="thumb" /></span>
  </button>
</template>

<style scoped>
.row { display: flex; align-items: center; justify-content: space-between; gap: var(--s-4); width: 100%; min-height: 44px; padding: 6px 0; }
.text { display: grid; gap: 1px; }
.label { font-weight: 500; }
.desc { color: var(--ink-2); font-size: var(--t-13); line-height: 1.4; }
.track { flex-shrink: 0; width: 42px; height: 24px; padding: 3px; border-radius: 12px; background: var(--line-strong); transition: background-color var(--normal); }
.track.on { background: var(--brand); }
.thumb { display: block; width: 18px; height: 18px; border-radius: 50%; background: var(--surface); transition: transform var(--normal) var(--ease); }
.on .thumb { transform: translateX(18px); }
.row:disabled { opacity: 0.55; cursor: not-allowed; }
@media (forced-colors: active) { .track { border: 1px solid; } .thumb { background: ButtonText; } }
</style>
