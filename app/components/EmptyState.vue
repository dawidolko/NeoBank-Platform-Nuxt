<!-- What a list says when it is empty, with the next step when there is one. -->
<script setup lang="ts">
import type { IconName } from '~/utils/icons'
defineProps<{ icon: IconName; title: string; text?: string; compact?: boolean }>()
</script>

<template>
  <div class="empty" :class="{ compact }">
    <span class="disc"><AppIcon :name="icon" :size="22" /></span>
    <div><p class="strong">{{ title }}</p><p v-if="text" class="muted small">{{ text }}</p></div>
    <slot />
  </div>
</template>

<style scoped>
.empty { display: grid; justify-items: center; gap: 12px; padding: 40px 16px; text-align: center; }
.empty p { max-width: 38ch; text-wrap: balance; }
.disc { display: grid; place-items: center; width: 48px; height: 48px; border-radius: 50%; background: var(--fill); color: var(--ink-2); }
.compact { padding: 20px 8px; }
</style>
