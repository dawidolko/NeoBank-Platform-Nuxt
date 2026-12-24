<!-- The button of the whole product: four looks, four heights, and a loading state that keeps its width. -->
<script setup lang="ts">
import type { IconName } from '~/utils/icons'

withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'quiet' | 'danger'
    size?: 'sm' | 'md' | 'lg' | 'xl'
    type?: 'button' | 'submit'
    to?: string
    href?: string
    icon?: IconName
    iconAfter?: IconName
    loading?: boolean
    disabled?: boolean
    block?: boolean
  }>(),
  { variant: 'primary', size: 'lg', type: 'button', to: undefined, href: undefined, icon: undefined, iconAfter: undefined },
)
</script>

<template>
  <NuxtLink v-if="to || href" :to="to ?? href" :external="Boolean(href)" class="btn" :class="[variant, size, { block }]">
    <AppIcon v-if="icon" :name="icon" :size="size === 'sm' ? 16 : 18" />
    <slot />
    <AppIcon v-if="iconAfter" :name="iconAfter" :size="size === 'sm' ? 16 : 18" />
  </NuxtLink>
  <button
    v-else
    :type="type"
    class="btn"
    :class="[variant, size, { block, loading }]"
    :disabled="disabled || loading"
    :aria-busy="loading || undefined"
  >
    <span v-if="loading" class="spinner" aria-hidden="true" />
    <AppIcon v-if="icon" :name="icon" :size="size === 'sm' ? 16 : 18" />
    <slot />
    <AppIcon v-if="iconAfter" :name="iconAfter" :size="size === 'sm' ? 16 : 18" />
  </button>
</template>

<style scoped>
.btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  flex-shrink: 0;
  border-radius: var(--r-control);
  font-weight: 600;
  line-height: 1.2;
  text-align: center;
  text-decoration: none;
  white-space: nowrap;
  user-select: none;
  transition: background-color var(--fast), color var(--fast), transform var(--fast);
}

.sm { min-height: var(--h-sm); padding: 0 12px; font-size: var(--t-13); border-radius: 8px; }
.md { min-height: var(--h-md); padding: 0 14px; font-size: var(--t-14); }
.lg { min-height: var(--h-lg); padding: 0 16px; font-size: var(--t-14); }
.xl { min-height: var(--h-xl); padding: 0 20px; font-size: var(--t-15); }
.block { display: flex; width: 100%; }

.primary { background: var(--brand); color: var(--on-brand); }
.primary:hover { background: var(--brand-hover); }
.secondary { background: var(--fill); color: var(--ink); }
.secondary:hover { background: var(--fill-hover); }
.quiet { color: var(--ink-2); }
.quiet:hover { background: var(--fill); color: var(--ink); }
.danger { background: var(--alert); color: var(--on-alert); }
.danger:hover { background: var(--alert-hover); }

.btn:active:not(:disabled) { transform: scale(0.98); }
.btn:disabled:not(.loading) { background: var(--fill); color: var(--ink-3); cursor: not-allowed; }
.quiet:disabled:not(.loading) { background: none; }
.loading { color: transparent; cursor: progress; }

.spinner {
  position: absolute;
  width: 18px;
  height: 18px;
  border: 2px solid var(--on-brand);
  border-right-color: transparent;
  border-radius: 50%;
  animation: turn 700ms linear infinite;
}

.secondary .spinner, .quiet .spinner { border-color: var(--ink-2); border-right-color: transparent; }

@keyframes turn { to { transform: rotate(1turn); } }
</style>
