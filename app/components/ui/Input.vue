<!-- Text field with optional leading icon and trailing unit. -->
<script setup lang="ts">
import type { IconName } from '~/utils/icons'

defineOptions({ inheritAttrs: false })
defineProps<{ icon?: IconName; suffix?: string; size?: 'md' | 'lg' | 'xl'; clearable?: boolean; numeric?: boolean }>()

const model = defineModel<string | number | null>()
const { t } = useI18n()
const { id, describedBy, invalid } = useField()
const input = ref<HTMLInputElement | null>(null)
const revealed = ref(false)
// The class belongs to the visible box, everything else to the field inside it.
const attrs = useAttrs()
const fieldAttrs = computed(() => ({ ...attrs, class: undefined }))

defineExpose({ focus: () => input.value?.focus() })
</script>

<template>
  <span class="box" :class="[size ?? 'xl', $attrs.class, { invalid, 'has-icon': icon }]">
    <AppIcon v-if="icon" :name="icon" :size="18" class="lead" />
    <input
      :id="id"
      ref="input"
      v-model="model"
      class="control"
      :class="{ num: numeric }"
      :aria-invalid="invalid || undefined"
      :aria-describedby="describedBy"
      v-bind="fieldAttrs"
      :type="revealed ? 'text' : (($attrs.type as string) ?? 'text')"
    >
    <button v-if="clearable && model" type="button" class="inner" :aria-label="t('ui.clear')" @click="model = ''; input?.focus()">
      <AppIcon name="x" :size="16" />
    </button>
    <button
      v-if="$attrs.type === 'password'"
      type="button"
      class="inner"
      :aria-label="t(revealed ? 'ui.hidePassword' : 'ui.showPassword')"
      @click="revealed = !revealed"
    >
      <AppIcon :name="revealed ? 'eye-off' : 'eye'" :size="18" />
    </button>
    <span v-if="suffix" class="suffix">{{ suffix }}</span>
  </span>
</template>

<style scoped>
.box {
  display: flex;
  align-items: center;
  min-width: 0;
  border: 1px solid var(--line-strong);
  border-radius: var(--r-control);
  background: var(--surface);
  transition: border-color var(--fast), box-shadow var(--fast);
}

.md { min-height: var(--h-md); }
.lg { min-height: var(--h-lg); }
.xl { min-height: var(--h-xl); }
.box:hover { border-color: var(--ink-2); }
.box:focus-within { border-color: var(--brand); box-shadow: 0 0 0 1px var(--brand); }
.box.invalid { border-color: var(--alert); }
.box.invalid:focus-within { box-shadow: 0 0 0 1px var(--alert); }
.box:has(:disabled) { border-color: var(--line); background: var(--fill); color: var(--ink-2); }
.lead { margin-left: 12px; color: var(--ink-3); }

.control {
  flex: 1;
  width: 100%;
  min-width: 0;
  align-self: stretch;
  padding: 0 14px;
  border: 0;
  border-radius: inherit;
  background: none;
  font-size: var(--t-15);
}

.has-icon .control { padding-left: 9px; }
.control:focus { outline: none; }
.control::placeholder { color: var(--ink-3); opacity: 1; }
.control::-webkit-search-cancel-button { display: none; }
.control:disabled { cursor: not-allowed; }
.suffix { padding-right: 14px; color: var(--ink-2); font-size: var(--t-14); font-weight: 500; }
.inner { display: grid; place-items: center; width: 40px; align-self: stretch; color: var(--ink-2); border-radius: inherit; }
.inner:hover { color: var(--ink); }

@media (pointer: coarse) { .control { font-size: 16px; } .inner { width: 44px; } }
</style>
