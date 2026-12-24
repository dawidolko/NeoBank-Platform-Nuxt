<!-- Inline icon that takes its colour from the text around it. Decorative unless it is given a label. -->
<script setup lang="ts">
import { ICONS, type IconName } from '~/utils/icons'

withDefaults(defineProps<{ name: IconName; size?: number; label?: string; strokeWidth?: number }>(), { size: 20, label: undefined, strokeWidth: 1.75 })
</script>

<template>
  <svg
    class="app-icon"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    :stroke-width="strokeWidth"
    stroke-linecap="round"
    stroke-linejoin="round"
    :aria-hidden="label ? undefined : true"
    :aria-label="label"
    :role="label ? 'img' : undefined"
  >
    <path :d="ICONS[name]" />
  </svg>
</template>

<style scoped>
.app-icon { flex-shrink: 0; }
</style>
