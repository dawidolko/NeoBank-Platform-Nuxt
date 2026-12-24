<!-- Mark of the other side of a booking: initials for people, the icon of the category or of the account for the rest. -->
<script setup lang="ts">
import type { IconName } from '~/utils/icons'

const props = withDefaults(defineProps<{ name: string; icon?: IconName; person?: boolean; size?: number }>(), { size: 40, icon: undefined })

const letters = computed(() => {
  const words = props.name.replace(/[^\p{L}\p{N}\s]/gu, ' ').trim().split(/\s+/)

  return (props.person && words.length > 1 ? words[0]!.charAt(0) + words.at(-1)!.charAt(0) : (words[0] ?? '').charAt(0)).toLocaleUpperCase()
})
</script>

<template>
  <span class="mark" :class="{ plain: icon }" :style="{ width: `${size}px`, height: `${size}px`, fontSize: `${size * 0.36}px` }" aria-hidden="true">
    <AppIcon v-if="icon" :name="icon" :size="Math.round(size * 0.48)" /><template v-else>{{ letters }}</template>
  </span>
</template>

<style scoped>
.mark { display: grid; place-items: center; flex-shrink: 0; background: var(--ink); color: var(--ground); font-weight: 600; line-height: 1; letter-spacing: 0; }
.plain { background: var(--fill); color: var(--ink); }
</style>
