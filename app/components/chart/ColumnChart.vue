<!-- One column per month with its amount written above it. -->
<script setup lang="ts">
const props = defineProps<{ columns: Array<{ key: string; label: string; value: number; text: string; short: string; partial?: boolean }>; label: string }>()
const top = computed(() => Math.max(1, ...props.columns.map((column) => column.value)))
/** Above seven columns only the largest and the last keep a permanent figure. */
const crowded = computed(() => props.columns.length > 7)
</script>

<template>
  <ol class="columns" :class="{ crowded }" :aria-label="label">
    <li v-for="(column, index) in columns" :key="column.key" :tabindex="crowded ? 0 : undefined" :aria-label="`${column.label}: ${column.text}`">
      <span class="space">
        <span class="figure num" :class="{ keep: !crowded || column.value === top || index === columns.length - 1 }" aria-hidden="true">{{ column.short }}</span>
        <span class="bar" :class="{ partial: column.partial }" :style="{ height: `${Math.max(column.value ? 1.5 : 0, (column.value / top) * 100)}%` }" />
      </span>
      <span class="name" aria-hidden="true">{{ column.label }}</span>
    </li>
  </ol>
</template>

<style scoped>
.columns { display: flex; gap: clamp(4px, 1.6%, 20px); height: 232px; }
li { display: grid; flex: 1; grid-template-rows: minmax(0, 1fr) 28px; max-width: 84px; min-width: 0; border-radius: 8px; }
.space { display: flex; flex-direction: column; justify-content: flex-end; min-height: 0; padding-top: 22px; border-bottom: 1px solid var(--line-strong); }
.bar { flex-shrink: 0; border-radius: 5px 5px 0 0; background: var(--brand); }
.partial { background: repeating-linear-gradient(135deg, var(--brand) 0 3px, var(--brand-tint) 3px 7px); }
.figure { align-self: center; margin-bottom: 4px; font-size: var(--t-12); font-weight: 600; }
.name { padding-top: 6px; color: var(--ink-2); font-size: var(--t-12); text-align: center; white-space: nowrap; }
.crowded .figure:not(.keep) { opacity: 0; }
li:hover .figure:not(.keep), li:focus .figure:not(.keep) { opacity: 1; }
.space { container-type: size; }
.bar { max-height: calc(100cqh - 24px); }
@media (max-width: 480px) { .crowded .name { font-size: 0.6875rem; } .crowded li:nth-child(even) .name { visibility: hidden; } }
</style>
