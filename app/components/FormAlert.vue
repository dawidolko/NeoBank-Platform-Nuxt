<!-- A message about the whole form or page: an error, or something worth knowing. -->
<script setup lang="ts">
defineProps<{ text?: string; tone?: 'error' | 'info' }>()
</script>

<template>
  <p v-if="text || $slots.default" class="alert" :class="tone ?? 'error'" :role="tone === 'info' ? undefined : 'alert'">
    <AppIcon :name="tone === 'info' ? 'info' : 'alert-circle'" :size="18" /><span><slot>{{ text }}</slot></span>
  </p>
</template>

<style scoped>
.alert { display: flex; gap: 10px; padding: 11px 14px; border-radius: var(--r-tile); font-size: var(--t-14); }
.alert svg { margin-top: 1.5px; }
.error { background: var(--alert-tint); color: var(--alert); font-weight: 500; }
.info { background: var(--fill); color: var(--ink-2); }
</style>
