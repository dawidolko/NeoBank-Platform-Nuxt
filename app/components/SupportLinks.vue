<!-- The two ways to support the project, as menu rows or as footer links. -->
<script setup lang="ts">
defineProps<{ menu?: boolean }>()
const { t } = useI18n()
const links = [
  { href: 'https://github.com/sponsors/dawidolko', label: 'GitHub Sponsors', icon: 'heart' },
  { href: 'https://buycoffee.to/dawidolko', label: 'Buy Coffee', icon: 'coffee' },
] as const
</script>

<template>
  <template v-if="menu"><UiMenuItem v-for="item in links" :key="item.href" :href="item.href" :icon="item.icon">{{ item.label }}</UiMenuItem></template>
  <ul v-else class="support">
    <li v-for="item in links" :key="item.href"><a :href="item.href" target="_blank" rel="noopener"><AppIcon :name="item.icon" :size="16" />{{ item.label }}<span class="sr-only">({{ t('ui.newTab') }})</span></a></li>
  </ul>
</template>

<style scoped>
a { display: inline-flex; align-items: center; gap: 8px; }
</style>
