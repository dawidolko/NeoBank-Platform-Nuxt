<!-- Polish or English; the page stays the same. -->
<script setup lang="ts">
const { t, locale, switchLocale } = useI18n()
const model = computed({ get: () => locale.value, set: switchLocale })
</script>

<template>
  <UiSegmented v-model="model" block :label="t('language.label')" :options="[{ value: 'pl', label: 'Polski' }, { value: 'en', label: 'English' }]" />
</template>
