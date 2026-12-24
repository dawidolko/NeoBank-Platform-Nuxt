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
.seg { display: inline-flex; border: 1px solid var(--line-strong); }
.block { display: flex; }
.block label { flex: 1; }
label { position: relative; display: grid; place-items: center; min-height: calc(var(--h-lg) - 2px); padding: 0 12px; color: var(--ink-2); font-size: var(--t-14); font-weight: 500; white-space: nowrap; cursor: pointer; }
label:hover { color: var(--ink); }
label + label { border-left: 1px solid var(--line-strong); }
label.on { background: var(--ink); color: var(--ground); font-weight: 600; }
label:has(:focus-visible) { outline: 2px solid var(--brand); }
input { position: absolute; opacity: 0; }
</style>
