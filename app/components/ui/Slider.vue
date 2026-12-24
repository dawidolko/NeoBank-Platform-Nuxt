<!-- Range slider with the exact value beside it, editable by hand. -->
<script setup lang="ts">
const props = defineProps<{ min: number; max: number; step?: number; suffix?: string; label: string }>()
const model = defineModel<number>({ required: true })
const { id, describedBy } = useField()
const fill = computed(() => `${((model.value - props.min) / (props.max - props.min)) * 100}%`)

function type(event: Event) {
  const field = event.target as HTMLInputElement
  const value = Math.round(Number(field.value.replace(',', '.')))
  model.value = Number.isFinite(value) ? Math.min(props.max, Math.max(props.min, value)) : props.min
  field.value = String(model.value)
}
</script>

<template>
  <div class="slider">
    <input :id="id" v-model.number="model" type="range" :min="min" :max="max" :step="step ?? 1" :style="{ '--fill': fill }" :aria-describedby="describedBy">
    <span class="value">
      <input :value="model" inputmode="numeric" class="num" :aria-label="label" @change="type"><span v-if="suffix">{{ suffix }}</span>
    </span>
  </div>
</template>

<style scoped>
.slider { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: var(--s-4); }
input[type='range'] { width: 100%; height: var(--h-xl); margin: 0; background: none; appearance: none; cursor: pointer; }
input[type='range']::-webkit-slider-runnable-track { height: 6px; border-radius: 3px; background: linear-gradient(var(--brand), var(--brand)) 0 / var(--fill) 100% no-repeat, var(--fill-hover); }
input[type='range']::-moz-range-track { height: 6px; border-radius: 3px; background: linear-gradient(var(--brand), var(--brand)) 0 / var(--fill) 100% no-repeat, var(--fill-hover); }
input[type='range']::-webkit-slider-thumb { width: 22px; height: 22px; margin-top: -8px; border: 3px solid var(--surface); border-radius: 50%; background: var(--brand); box-shadow: 0 0 0 1px var(--brand); appearance: none; }
input[type='range']::-moz-range-thumb { width: 18px; height: 18px; border: 3px solid var(--surface); border-radius: 50%; background: var(--brand); box-shadow: 0 0 0 1px var(--brand); }
input[type='range']:focus-visible { outline: none; }
input[type='range']:focus-visible::-webkit-slider-thumb { outline: 2px solid var(--brand); outline-offset: 3px; }
.value { display: flex; align-items: center; min-height: var(--h-xl); padding: 0 12px; border: 1px solid var(--line-strong); border-radius: var(--r-control); background: var(--surface); }
.value:focus-within { border-color: var(--brand); box-shadow: 0 0 0 1px var(--brand); }
.value input { width: 6ch; border: 0; background: none; text-align: right; }
.value input:focus { outline: none; }
.value span { margin-left: 4px; color: var(--ink-2); }
</style>
