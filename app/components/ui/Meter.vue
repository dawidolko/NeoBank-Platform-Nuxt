<!-- Progress towards a limit or a goal. State is told by the text beside it, never by colour alone. -->
<script setup lang="ts">
defineProps<{ value: number; label: string; tone?: 'brand' | 'alert'; mark?: number }>()
</script>

<template>
  <div class="meter" role="progressbar" :aria-label="label" :aria-valuenow="Math.round(value)" aria-valuemin="0" aria-valuemax="100">
    <span class="bar" :class="tone" :style="{ width: `${Math.min(100, Math.max(0, value))}%` }" />
    <span v-if="mark" class="mark" :style="{ left: `${mark}%` }" />
  </div>
</template>

<style scoped>
.meter { position: relative; height: 8px; border-radius: 4px; background: var(--fill); }
.bar { display: block; height: 100%; min-width: 4px; border-radius: inherit; background: var(--brand); transition: width var(--slow) var(--ease); }
.alert { background: var(--alert); }
.mark { position: absolute; top: -3px; bottom: -3px; width: 2px; border-radius: 1px; background: var(--ink-3); }
</style>
