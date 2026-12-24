<!-- Asks before something that cannot be undone and says what will happen. -->
<script setup lang="ts">
defineProps<{ open: boolean; title: string; description?: string; confirmLabel: string; danger?: boolean; pending?: boolean }>()
const emit = defineEmits<{ confirm: []; cancel: [] }>()
const { t } = useI18n()
</script>

<template>
  <UiDialog :open="open" :title="title" :description="description" @close="emit('cancel')">
    <slot />
    <template #footer>
      <UiButton variant="secondary" size="xl" @click="emit('cancel')">{{ t('ui.cancel') }}</UiButton>
      <UiButton :variant="danger ? 'danger' : 'primary'" size="xl" :loading="pending" @click="emit('confirm')">{{ confirmLabel }}</UiButton>
    </template>
  </UiDialog>
</template>
