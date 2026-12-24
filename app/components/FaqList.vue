<!-- Questions that open in place; the answers are in the page for search engines too. -->
<script setup lang="ts">
defineProps<{ items: Array<{ q: string; a: string }> }>()
</script>

<template>
  <div class="faq"><details v-for="item in items" :key="item.q"><summary>{{ item.q }}<AppIcon name="plus" :size="20" /></summary><p><RichText :text="item.a" /></p></details></div>
</template>

<style scoped>
details { border-bottom: 1px solid var(--line); }
summary { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 60px; padding: 12px 0; font-size: 1.0625rem; font-weight: 600; line-height: 1.35; cursor: pointer; list-style: none; }
summary::-webkit-details-marker { display: none; }
summary svg { flex-shrink: 0; color: var(--ink-2); transition: transform var(--normal); }
summary:hover svg { color: var(--ink); }
[open] summary svg { transform: rotate(45deg); }
.faq p { max-width: 66ch; margin: 0 0 18px; color: var(--ink-2); font-size: 1rem; line-height: 1.6; }
</style>
