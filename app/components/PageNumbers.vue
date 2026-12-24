<!-- Paging under a long list. -->
<script setup lang="ts">
const props = defineProps<{ page: number; pages: number; total: number }>()
const emit = defineEmits<{ change: [number] }>()
const { t, tn } = useI18n()

/** First, last and the neighbours of the current page; a gap is a zero. */
const items = computed(() => {
  const wanted = [1, props.page - 1, props.page, props.page + 1, props.pages].filter((n) => n >= 1 && n <= props.pages)
  const list = [...new Set(wanted)]

  return list.flatMap((n, index) => (index && n - list[index - 1]! > 1 ? [0, n] : [n]))
})
</script>

<template>
  <nav v-if="pages > 1" class="pager" :aria-label="t('ui.pages')">
    <span class="muted small">{{ tn('ui.results', total) }}</span>
    <span class="nums">
      <UiIconButton icon="chevron-left" size="md" :label="t('ui.prevPage')" :disabled="page <= 1" @click="emit('change', page - 1)" />
      <template v-for="(n, index) in items" :key="index">
        <span v-if="!n" class="gap">…</span>
        <button v-else type="button" class="n num" :class="{ on: n === page }" :aria-current="n === page ? 'page' : undefined" :aria-label="t('ui.pageN', { n })" @click="emit('change', n)">{{ n }}</button>
      </template>
      <UiIconButton icon="chevron-right" size="md" :label="t('ui.nextPage')" :disabled="page >= pages" @click="emit('change', page + 1)" />
    </span>
  </nav>
</template>

<style scoped>
.pager { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding-top: 16px; }
.nums { display: flex; align-items: center; gap: 2px; }
.n { min-width: var(--h-md); height: var(--h-md); padding: 0 6px; border-radius: 9px; font-size: var(--t-14); font-weight: 500; text-align: center; }
.n:hover { background: var(--fill); }
.n.on { background: var(--brand-tint); color: var(--brand-ink); font-weight: 600; }
.gap { width: 20px; color: var(--ink-3); text-align: center; }
</style>
