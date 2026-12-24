<!-- Light, dark or the device's own setting. -->
<script setup lang="ts">
const { t } = useI18n()
const { preference, set } = useTheme()
const model = computed({ get: () => preference.value, set })
</script>

<template>
  <UiSegmented
    v-model="model" block :label="t('theme.label')"
    :options="[{ value: 'light', label: t('theme.light') }, { value: 'dark', label: t('theme.dark') }, { value: 'system', label: t('theme.system') }]"
  />
</template>
