<!-- Says on every screen that this is a demonstration. -->
<script setup lang="ts">
const { t } = useI18n()
</script>

<template><span class="tag">{{ t('demo.tag') }}</span></template>

<style scoped>
.tag { display: inline-flex; align-items: center; min-height: 22px; padding: 0 8px; border-radius: 6px; background: var(--brand-tint); color: var(--brand-ink); font-size: var(--t-12); font-weight: 600; white-space: nowrap; }
</style>
