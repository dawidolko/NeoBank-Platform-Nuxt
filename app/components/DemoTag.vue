<!-- Says on every screen that this is a demonstration. -->
<script setup lang="ts">
defineProps<{ onBlack?: boolean }>()
const { t } = useI18n()
</script>

<template><span class="tag" :class="{ light: onBlack }">{{ t('demo.tag') }}</span></template>

<style scoped>
.tag { display: inline-flex; align-items: center; min-height: 22px; padding: 0 7px; border: 1px solid currentcolor; color: var(--ink); font-size: var(--t-12); font-weight: 600; white-space: nowrap; }
.light { color: var(--on-black); }
</style>
