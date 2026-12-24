<!-- Holds a chart together with the same figures as a table. -->
<script setup lang="ts">
defineProps<{ title: string; columns: string[]; rows: Array<Array<string | number>>; level?: 2 | 3 }>()
const { t } = useI18n()
const view = ref<'chart' | 'table'>('chart')
</script>

<template>
  <section>
    <header class="panel-head">
      <component :is="level === 3 ? 'h3' : 'h2'">{{ title }}</component>
      <UiSegmented v-model="view" :label="t('ui.view')" :options="[{ value: 'chart', label: t('ui.chart') }, { value: 'table', label: t('ui.table') }]" class="no-print" />
    </header>
    <slot v-if="view === 'chart'" />
    <div v-else class="table-scroll figures" tabindex="0" role="region" :aria-label="title">
      <table class="table">
        <thead><tr><th v-for="(column, index) in columns" :key="column" scope="col" :class="{ right: index }">{{ column }}</th></tr></thead>
        <tbody>
          <tr v-for="(row, index) in rows" :key="index">
            <th scope="row">{{ row[0] }}</th><td v-for="(cell, at) in row.slice(1)" :key="at" class="right num">{{ cell }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<style scoped>
.figures { max-height: 340px; overflow-y: auto; }
</style>
