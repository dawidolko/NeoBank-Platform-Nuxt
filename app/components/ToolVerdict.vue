<!-- The answer of a checking tool, read out when it changes. -->
<script setup lang="ts">
defineProps<{ good: boolean; text: string }>()
</script>

<template><p class="verdict" :class="{ good }" role="status"><AppIcon :name="good ? 'check-circle' : 'alert-circle'" :size="22" /><span>{{ text }}</span></p></template>

<style scoped>
.verdict { display: flex; align-items: center; gap: 12px; padding: 14px 16px; border-radius: var(--r-tile); background: var(--alert-tint); color: var(--alert); font-weight: 600; }
.good { background: var(--brand-tint); color: var(--brand-ink); }
</style>
