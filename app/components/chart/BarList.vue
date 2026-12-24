<!-- Ranked bars in one colour; the thin mark shows the period before. -->
<script setup lang="ts">
import { NuxtLink } from '#components'
import type { IconName } from '~/utils/icons'
const props = defineProps<{ rows: Array<{ key: string; label: string; icon?: IconName; value: number; previous?: number; text: string; note?: string; to?: string }> }>()
const top = computed(() => Math.max(1, ...props.rows.flatMap((row) => [row.value, row.previous ?? 0])))
</script>

<template>
  <ul class="bars">
    <li v-for="row in rows" :key="row.key">
      <component :is="row.to ? NuxtLink : 'div'" :to="row.to" class="row">
        <AppIcon v-if="row.icon" :name="row.icon" :size="18" class="bar-icon" />
        <span class="name clip">{{ row.label }}</span>
        <span class="num strong">{{ row.text }}</span>
        <span class="track"><span class="bar" :style="{ width: `${(row.value / top) * 100}%` }" /><span v-if="row.previous" class="before" :style="{ left: `${(row.previous / top) * 100}%` }" /></span>
        <span v-if="row.note" class="note">{{ row.note }}</span>
      </component>
    </li>
  </ul>
</template>

<style scoped>
.bars { display: grid; gap: 4px; margin-inline: -10px; }
.row { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 4px 10px; padding: 8px 10px; border-radius: var(--r-tile); color: var(--ink); text-decoration: none; }
a.row:hover { background: var(--ground); }
.bar-icon { color: var(--ink-2); }
.name { font-weight: 500; }
.track { position: relative; grid-column: 1 / -1; height: 8px; border-radius: 4px; background: var(--fill); }
.bar { display: block; height: 100%; min-width: 3px; border-radius: 4px; background: var(--brand); }
.before { position: absolute; top: -3px; bottom: -3px; width: 2px; margin-left: -1px; border-radius: 1px; background: var(--ink); box-shadow: 0 0 0 1.5px var(--surface); }
.note { grid-column: 1 / -1; color: var(--ink-2); font-size: var(--t-13); }
</style>
