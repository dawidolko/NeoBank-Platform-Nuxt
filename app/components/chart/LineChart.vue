<!--
  One line over time with a reading line under the pointer. Arrow keys move the reading line too.
  The line goes in steps, not slopes: a balance stays the same until something is booked.
  scale: Round steps around the data, so the axis reads 10 000 and not 9 873.
-->
<script setup lang="ts">
const props = withDefaults(defineProps<{ points: Array<{ label: string; value: number; text: string }>; label: string; axis: (value: number) => string; height?: number }>(), { height: 200 })

const root = ref<HTMLElement | null>(null)
const at = ref<number | null>(null)

const scale = computed(() => {
  const values = props.points.map((point) => point.value)
  const low = Math.min(...values)
  const high = Math.max(...values)
  const rough = Math.max((high - low) / 3, Math.abs(high) / 40, 1)
  const power = 10 ** Math.floor(Math.log10(rough))
  const step = [1, 2, 2.5, 5, 10].map((unit) => unit * power).find((unit) => unit >= rough)!
  const from = Math.floor(low / step) * step
  const to = Math.max(from + step, Math.ceil(high / step) * step)

  return { from, to, ticks: Array.from({ length: Math.round((to - from) / step) + 1 }, (_, index) => from + index * step) }
})

const x = (index: number) => (props.points.length > 1 ? (index / (props.points.length - 1)) * 100 : 50)
const y = (value: number) => 100 - ((value - scale.value.from) / (scale.value.to - scale.value.from)) * 100
const line = computed(() => props.points.map((point, index) => `${index ? `H${x(index).toFixed(2)} V` : `M${x(index).toFixed(2)} `}${y(point.value).toFixed(2)}`).join(' '))
const dates = computed(() => {
  const last = props.points.length - 1

  return [0, Math.round(last / 2), last].map((index) => ({ index, label: props.points[index]?.label ?? '' }))
})
const read = computed(() => (at.value === null ? null : props.points[at.value]))

function move(event: PointerEvent) {
  const box = root.value!.getBoundingClientRect()
  const share = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width))
  at.value = Math.round(share * (props.points.length - 1))
}

function key(event: KeyboardEvent) {
  const last = props.points.length - 1
  const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
  if (!step) return
  event.preventDefault()
  at.value = Math.min(last, Math.max(0, (at.value ?? last) + step))
}
</script>

<template>
  <div class="chart" :style="{ height: `${height}px` }">
    <div class="axis" aria-hidden="true"><span v-for="tick in scale.ticks" :key="tick" class="num" :style="{ top: `${y(tick)}%` }">{{ axis(tick) }}</span></div>
    <div
      ref="root" class="plot" tabindex="0" role="slider" :aria-label="label" aria-valuemin="0" :aria-valuemax="points.length - 1" :aria-valuenow="at ?? points.length - 1"
      :aria-valuetext="`${(read ?? points.at(-1))?.label}: ${(read ?? points.at(-1))?.text}`"
      @pointermove="move" @pointerdown="move" @pointerleave="at = null" @blur="at = null" @keydown="key"
    >
      <span v-for="tick in scale.ticks" :key="tick" class="rule" :style="{ top: `${y(tick)}%` }" />
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path :d="`${line} L100 100 L0 100Z`" class="area" /><path :d="line" class="line" />
      </svg>
      <template v-if="read && at !== null">
        <span class="cursor" :style="{ left: `${x(at)}%` }" /><span class="dot" :style="{ left: `${x(at)}%`, top: `${y(read.value)}%` }" />
        <span class="tip" :style="{ left: `${Math.min(86, Math.max(14, x(at)))}%` }" aria-hidden="true"><span>{{ read.label }}</span><strong class="num">{{ read.text }}</strong></span>
      </template>
      <span v-else-if="points.length" class="dot" :style="{ left: '100%', top: `${y(points.at(-1)!.value)}%` }" />
    </div>
    <div class="dates" aria-hidden="true"><span v-for="day in dates" :key="day.index" :style="{ left: `${x(day.index)}%` }">{{ day.label }}</span></div>
  </div>
</template>

<style scoped>
.chart { position: relative; display: grid; grid-template: minmax(0, 1fr) 24px / auto minmax(0, 1fr); column-gap: 12px; padding-top: 8px; }
.axis { position: relative; min-width: 64px; }
.axis span { position: absolute; right: 0; color: var(--ink-2); font-size: var(--t-12); transform: translateY(-50%); }
.plot { position: relative; cursor: crosshair; touch-action: pan-y; }
.rule { position: absolute; right: 0; left: 0; height: 1px; background: var(--line); }
svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.line { fill: none; stroke: var(--brand); stroke-width: 2; vector-effect: non-scaling-stroke; stroke-linejoin: round; }
.area { fill: var(--brand); opacity: 0.07; }
.cursor { position: absolute; top: 0; bottom: 0; width: 1px; background: var(--ink-3); }
.dot { position: absolute; width: 10px; height: 10px; margin: -5px; border: 2px solid var(--surface); border-radius: 50%; background: var(--brand); }
.tip { position: absolute; bottom: calc(100% - 4px); z-index: 2; display: grid; justify-items: center; padding: 5px 10px; background: var(--ink); color: var(--ground); font-size: var(--t-12); line-height: 1.35; white-space: nowrap; pointer-events: none; transform: translateX(-50%); }
.tip strong { font-size: var(--t-13); }
.dates { position: relative; grid-column: 2; }
.dates span { position: absolute; bottom: 0; color: var(--ink-2); font-size: var(--t-12); white-space: nowrap; transform: translateX(-50%); }
.dates span:first-child { transform: none; }
.dates span:last-child { transform: translateX(-100%); }
@media (max-width: 480px) { .axis { min-width: 52px; } .axis span { font-size: 0.6875rem; } }
</style>
