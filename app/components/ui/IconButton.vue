<!-- Square button with an icon only; the label is read out and shown as a tooltip. -->
<script setup lang="ts">
import type { IconName } from '~/utils/icons'

withDefaults(
  defineProps<{ icon: IconName; label: string; size?: 'sm' | 'md' | 'lg' | 'xl'; filled?: boolean; disabled?: boolean; plain?: boolean }>(),
  { size: 'lg' },
)
</script>

<template>
  <UiTooltip :text="plain ? '' : label">
    <button type="button" class="icon-btn" :class="[size, { filled }]" :aria-label="label" :disabled="disabled">
      <AppIcon :name="icon" :size="size === 'sm' ? 16 : 20" />
      <slot />
    </button>
  </UiTooltip>
</template>

<style scoped>
.icon-btn {
  position: relative;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  border-radius: var(--r-control);
  color: var(--ink-2);
  transition: background-color var(--fast), color var(--fast);
}

.sm { width: var(--h-sm); height: var(--h-sm); border-radius: 8px; }
.md { width: var(--h-md); height: var(--h-md); }
.lg { width: var(--h-lg); height: var(--h-lg); }
.xl { width: var(--h-xl); height: var(--h-xl); }
.icon-btn:hover { background: var(--fill); color: var(--ink); }
.icon-btn:active { background: var(--fill-hover); }
.filled { background: var(--fill); color: var(--ink); }
.filled:hover { background: var(--fill-hover); }
.icon-btn:disabled { color: var(--ink-3); opacity: 0.5; cursor: not-allowed; background: none; }
</style>
