<!-- Status as a word; only the ones that need attention get the accent. -->
<script setup lang="ts">
const props = defineProps<{ status: string }>()
const { status: name } = useLabels()
const tone = computed(() =>
  ['ACTIVE', 'COMPLETED', 'PAID', 'ADMIN'].includes(props.status) ? 'good' : ['FAILED', 'SUSPENDED', 'BLOCKED', 'FROZEN', 'REVERSED'].includes(props.status) ? 'bad' : 'plain',
)
</script>

<template><span class="badge" :class="tone">{{ name(status) }}</span></template>

<style scoped>
.badge { display: inline-flex; align-items: center; min-height: 22px; padding: 0 8px; border-radius: 6px; background: var(--fill); color: var(--ink-2); font-size: var(--t-12); font-weight: 600; white-space: nowrap; }
.good { background: var(--brand-tint); color: var(--brand-ink); }
.bad { background: var(--alert-tint); color: var(--alert); }
</style>
