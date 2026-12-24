<!-- Checkbox drawn by us over a real one, so forms and assistive technology see the native control. -->
<script setup lang="ts">
defineProps<{ label: string; disabled?: boolean }>()
const model = defineModel<boolean>()
</script>

<template>
  <label class="check" :class="{ disabled }">
    <input v-model="model" type="checkbox" :disabled="disabled">
    <span class="mark"><AppIcon name="check" :size="14" :stroke-width="3" /></span>
    <span>{{ label }}</span>
  </label>
</template>

<style scoped>
.check { position: relative; display: flex; align-items: center; gap: 10px; min-height: var(--h-lg); cursor: pointer; }
input { position: absolute; width: 20px; height: 20px; margin: 0; opacity: 0; cursor: inherit; }
.mark { display: grid; place-items: center; flex-shrink: 0; width: 20px; height: 20px; border: 1.5px solid var(--line-strong); border-radius: 6px; background: var(--surface); color: transparent; transition: background-color var(--fast); }
.check:hover .mark { border-color: var(--ink-2); }
input:checked + .mark { border-color: var(--brand); background: var(--brand); color: var(--on-brand); }
input:focus-visible + .mark { outline: 2px solid var(--brand); outline-offset: 2px; }
.disabled { opacity: 0.55; cursor: not-allowed; }
</style>
