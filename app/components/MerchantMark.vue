<!-- Round mark of a payee: initials for people, one letter on a steady tint for shops, an icon for the bank's own bookings. -->
<script setup lang="ts">
import type { IconName } from '~/utils/icons'

const props = withDefaults(defineProps<{ name: string; icon?: IconName; person?: boolean; size?: number }>(), { size: 40, icon: undefined })

const TINTS = [['#ddf3ea', '#00483e'], ['#e4e9f2', '#2b3d5c'], ['#fbe5df', '#7c2a18'], ['#ece7f0', '#4d3a5e'], ['#e9ecd9', '#454d1c'], ['#dcebf0', '#1c4a59']] as const
const tint = computed(() => {
  if (props.icon) return ['var(--fill)', 'var(--ink-2)']
  let hash = 7
  for (const char of props.name) hash = (hash * 31 + char.codePointAt(0)!) % 9973

  return TINTS[hash % TINTS.length]!
})
const letters = computed(() => {
  const words = props.name.replace(/[^\p{L}\p{N}\s]/gu, ' ').trim().split(/\s+/)

  return (props.person && words.length > 1 ? words[0]!.charAt(0) + words.at(-1)!.charAt(0) : (words[0] ?? '').charAt(0)).toLocaleUpperCase()
})
</script>

<template>
  <span class="mark" :class="{ plain: icon }" :style="{ width: `${size}px`, height: `${size}px`, fontSize: `${size * 0.38}px`, '--tint': tint[0], '--tone': tint[1] }" aria-hidden="true">
    <AppIcon v-if="icon" :name="icon" :size="Math.round(size * 0.48)" /><template v-else>{{ letters }}</template>
  </span>
</template>

<style scoped>
.mark { background: var(--tint); color: var(--tone); display: grid; place-items: center; flex-shrink: 0; border-radius: 50%; font-weight: 600; line-height: 1; letter-spacing: -0.02em; }
:root[data-theme='dark'] .mark:not(.plain) { background: var(--tone); color: var(--tint); }
@media (prefers-color-scheme: dark) { :root:not([data-theme='light']) .mark:not(.plain) { background: var(--tone); color: var(--tint); } }
</style>
