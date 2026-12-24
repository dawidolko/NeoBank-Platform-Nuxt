<!-- One choice out of two to five short options, side by side. -->
<script setup lang="ts" generic="T extends string | number">
defineProps<{ label: string; options: Array<{ value: T; label: string }>; block?: boolean }>()
const model = defineModel<T>()
const name = useId()
</script>

<template>
  <div class="seg" :class="{ block }" role="radiogroup" :aria-label="label">
    <label v-for="option in options" :key="option.value" :class="{ on: model === option.value }">
      <input v-model="model" type="radio" :name="name" :value="option.value">{{ option.label }}
    </label>
  </div>
</template>

<style scoped>
.seg { display: inline-flex; gap: 2px; padding: 3px; border-radius: var(--r-control); background: var(--fill); }
.block { display: flex; }
.block label { flex: 1; }
label { position: relative; display: grid; place-items: center; min-height: calc(var(--h-lg) - 6px); padding: 0 12px; border-radius: 7px; color: var(--ink-2); font-size: var(--t-14); font-weight: 500; white-space: nowrap; cursor: pointer; }
label:hover { color: var(--ink); }
label.on { background: var(--surface); color: var(--ink); font-weight: 600; box-shadow: var(--shadow-1); }
label:has(:focus-visible) { outline: 2px solid var(--brand); }
input { position: absolute; opacity: 0; }
</style>
