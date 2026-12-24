<!-- One row of a UiMenu: a link, an outside link or an action. -->
<script setup lang="ts">
import type { IconName } from '~/utils/icons'
defineProps<{ icon?: IconName; to?: string; href?: string; danger?: boolean; checked?: boolean }>()
</script>

<template>
  <NuxtLink v-if="to" :to="to" class="item"><AppIcon v-if="icon" :name="icon" :size="18" /><span><slot /></span></NuxtLink>
  <a v-else-if="href" :href="href" target="_blank" rel="noopener" class="item"><AppIcon v-if="icon" :name="icon" :size="18" /><span><slot /></span><AppIcon name="external" :size="14" class="end" /></a>
  <button v-else type="button" class="item" :class="{ danger }" :aria-pressed="checked"><AppIcon v-if="icon" :name="icon" :size="18" /><span><slot /></span><AppIcon v-if="checked" name="check" :size="16" class="end" /></button>
</template>

<style scoped>
.item { display: flex; align-items: center; gap: 11px; width: 100%; min-height: 40px; padding: 6px 10px; border-radius: 9px; color: var(--ink); font-size: var(--t-14); font-weight: 500; text-decoration: none; }
.item > svg { color: var(--ink-2); }
.item > span { flex: 1; min-width: 0; }
.item:hover, .item:focus-visible { background: var(--fill); outline-offset: -2px; }
.danger, .danger > svg { color: var(--alert); }
.item .end { color: var(--ink-3); }
@media (pointer: coarse) { .item { min-height: 48px; font-size: var(--t-15); } }
</style>
