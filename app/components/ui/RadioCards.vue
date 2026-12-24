<!-- A few exclusive choices shown as tiles; native radios underneath give arrow keys for free. -->
<script setup lang="ts" generic="T extends string | number">
import type { IconName } from '~/utils/icons'

defineProps<{ legend: string; options: Array<{ value: T; label: string; hint?: string; icon?: IconName }>; hideLegend?: boolean; columns?: number }>()
const model = defineModel<T>()
const name = useId()
</script>

<template>
  <fieldset class="set">
    <legend :class="{ 'sr-only': hideLegend }">{{ legend }}</legend>
    <div class="grid" :style="{ '--n': columns ?? options.length }">
      <label v-for="option in options" :key="option.value" class="tile" :class="{ on: model === option.value }">
        <input v-model="model" type="radio" :name="name" :value="option.value">
        <AppIcon v-if="option.icon" :name="option.icon" :size="20" />
        <span class="text"><span class="label">{{ option.label }}</span><span v-if="option.hint" class="hint">{{ option.hint }}</span></span>
      </label>
    </div>
  </fieldset>
</template>

<style scoped>
.set { min-width: 0; margin: 0; padding: 0; border: 0; }
legend { margin-bottom: 6px; padding: 0; font-size: var(--t-14); font-weight: 500; }
.grid { display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); gap: var(--s-2); }
.tile { position: relative; display: flex; align-items: center; gap: 10px; min-height: 48px; padding: 8px 12px; border-radius: var(--r-tile); background: var(--fill); cursor: pointer; transition: background-color var(--fast); }
.tile:hover { background: var(--fill-hover); }
.tile.on { background: var(--brand-tint); box-shadow: inset 0 0 0 2px var(--brand); }
.tile:has(:focus-visible) { outline: 2px solid var(--brand); outline-offset: 2px; }
input { position: absolute; opacity: 0; }
.text { display: grid; min-width: 0; line-height: 1.3; }
.label { font-size: var(--t-14); font-weight: 600; }
.hint { color: var(--ink-2); font-size: var(--t-12); }
@media (max-width: 420px) { .grid { grid-template-columns: repeat(min(var(--n), 2), minmax(0, 1fr)); } }
</style>
