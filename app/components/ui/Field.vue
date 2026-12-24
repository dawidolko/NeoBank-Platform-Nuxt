<!-- Label, hint and error around one control; the control picks up the wiring by itself. -->
<script setup lang="ts">
const props = defineProps<{ label: string; error?: string; hint?: string; good?: boolean; optional?: boolean; hideLabel?: boolean }>()

const { t, ts } = useI18n()
const id = useId()
const message = computed(() => (props.error ? ts(props.error) : undefined))

provide(fieldKey, {
  id,
  describedBy: computed(() => (message.value ? `${id}-error` : props.hint ? `${id}-hint` : undefined)),
  invalid: computed(() => Boolean(message.value)),
})
</script>

<template>
  <div class="field">
    <label :id="`${id}-label`" :for="id" class="label" :class="{ 'sr-only': hideLabel }">
      {{ label }}<span v-if="optional" class="optional">{{ t('ui.optional') }}</span>
    </label>
    <slot :id="id" />
    <p v-if="message" :id="`${id}-error`" class="note error" role="alert">
      <AppIcon name="alert-circle" :size="14" />{{ message }}
    </p>
    <p v-else-if="hint" :id="`${id}-hint`" class="note" :class="{ good }"><AppIcon v-if="good" name="check" :size="14" />{{ hint }}</p>
  </div>
</template>

<style scoped>
.field { display: grid; grid-template-columns: minmax(0, 1fr); gap: 6px; align-content: start; min-width: 0; }
.label { font-size: var(--t-14); font-weight: 500; }
.optional { margin-left: 6px; color: var(--ink-3); font-weight: 400; }
.note { display: flex; gap: 5px; color: var(--ink-2); font-size: var(--t-13); line-height: 1.4; }
.note :deep(svg) { margin-top: 2px; }
.error { color: var(--alert); }
.good { color: var(--brand-ink); font-weight: 600; }
</style>
