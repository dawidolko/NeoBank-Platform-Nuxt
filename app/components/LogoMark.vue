<!-- The NeoBank sign: an N made of two equal columns, the two sides of a ledger. -->
<script setup lang="ts">
withDefaults(defineProps<{ size?: number; word?: boolean; onBlack?: boolean }>(), { size: 28 })
</script>

<template>
  <span class="logo" :class="{ light: onBlack }">
    <svg :width="size" :height="size" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" fill="#007557" />
      <path d="M8 24V8h4.600L20 18.700V8h4v16h-4.600L12 13.300V24Z" fill="#fff" />
    </svg>
    <span v-if="word" class="word">NeoBank</span>
  </span>
</template>

<style scoped>
.logo { display: inline-flex; align-items: center; gap: 10px; color: var(--ink); }
.light { color: var(--on-black); }
.word { font-family: var(--display); font-size: 1rem; font-weight: 700; letter-spacing: -0.05em; }
</style>
