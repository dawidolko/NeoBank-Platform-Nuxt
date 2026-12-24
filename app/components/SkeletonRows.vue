<!-- Placeholder shaped like the list that is loading. -->
<script setup lang="ts">
withDefaults(defineProps<{ rows?: number }>(), { rows: 5 })
const { t } = useI18n()
</script>

<template>
  <div role="status">
    <span class="sr-only">{{ t('ui.loading') }}</span>
    <div v-for="n in rows" :key="n" class="row"><span class="dot" /><span class="lines"><i :style="{ width: `${46 - (n % 3) * 9}%` }" /><i :style="{ width: `${28 - (n % 2) * 8}%` }" /></span><i class="sum" /></div>
  </div>
</template>

<style scoped>
.row { display: flex; align-items: center; gap: 12px; min-height: 60px; }
.dot { width: 40px; height: 40px; border-radius: 50%; }
.lines { display: grid; flex: 1; gap: 8px; }
i { height: 10px; border-radius: 5px; }
.sum { width: 74px; }
.dot, i { background: var(--fill); animation: pulse 1.4s ease-in-out infinite alternate; }
@keyframes pulse { to { opacity: 0.45; } }
</style>
