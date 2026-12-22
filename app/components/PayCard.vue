<!-- A payment card with a real thickness that turns toward the pointer. -->
<script setup lang="ts">
withDefaults(
  defineProps<{
    last4: string
    holder: string
    brand?: string
    label?: string
    tone?: 'bank' | 'brass' | 'graphite'
    frozen?: boolean
    expiry?: string
  }>(),
  { brand: 'Visa', label: 'Demo card', tone: 'bank', frozen: false, expiry: '08/29' },
)

const card = ref<HTMLElement | null>(null)

function onMove(event: PointerEvent) {
  const element = card.value
  if (!element || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const box = element.getBoundingClientRect()
  const x = (event.clientX - box.left) / box.width - 0.5
  const y = (event.clientY - box.top) / box.height - 0.5

  element.style.setProperty('--ry', `${x * 30}deg`)
  element.style.setProperty('--rx', `${-y * 24}deg`)
  element.style.setProperty('--gx', `${(x + 0.5) * 100}%`)
}

function onLeave() {
  card.value?.style.removeProperty('--ry')
  card.value?.style.removeProperty('--rx')
  card.value?.style.removeProperty('--gx')
}
</script>

<template>
  <div class="stage" @pointermove="onMove" @pointerleave="onLeave">
    <div
      ref="card"
      class="pay-card"
      :class="[`is-${tone}`, { 'is-frozen': frozen }]"
      role="img"
      :aria-label="`${label}, ${brand} ending ${last4}${frozen ? ', frozen' : ''}`"
    >
      <div class="top">
        <span class="bank">NeoBank</span>
        <span class="kind">{{ frozen ? 'Frozen' : label }}</span>
      </div>
      <svg class="chip" viewBox="0 0 40 30" aria-hidden="true">
        <rect width="40" height="30" rx="5" fill="#e9c372" />
        <path d="M0 10h13v10H0M40 10H27v10h13M13 0v30M27 0v30" fill="none" stroke="#8a641a" stroke-width="1.2" />
      </svg>
      <p class="number">•••• •••• •••• {{ last4 }}</p>
      <div class="bottom">
        <span class="holder">{{ holder }}</span>
        <span>{{ expiry }}</span>
        <span class="brand-name">{{ brand }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.stage { perspective: 900px; width: 100%; max-width: 340px; container-type: inline-size; }

.pay-card {
  --rx: 6deg;
  --ry: -12deg;
  --gx: 30%;
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  aspect-ratio: 1.586;
  padding: 6cqw 7cqw;
  border-radius: 5cqw;
  color: #f6f1e2;
  background:
    radial-gradient(70% 90% at var(--gx) 0%, rgb(255 255 255 / 22%), transparent 60%),
    repeating-radial-gradient(circle at 110% 120%, transparent 0 13px, rgb(255 255 255 / 7%) 13px 14px),
    var(--card-checking);
  box-shadow:
    1px 1px 0 #b7802a, 2px 2px 0 #a06f22, 3px 3px 0 #8a5e1b,
    0 28px 50px -18px rgb(0 0 0 / 60%);
  transform: rotateX(var(--rx)) rotateY(var(--ry));
  transform-style: preserve-3d;
  transition: transform var(--duration) var(--ease-out), filter var(--duration) var(--ease);
  font-size: 4cqw;
}

.pay-card.is-brass { background: radial-gradient(70% 90% at var(--gx) 0%, rgb(255 255 255 / 26%), transparent 60%), var(--card-savings); }
.pay-card.is-graphite { background: radial-gradient(70% 90% at var(--gx) 0%, rgb(255 255 255 / 18%), transparent 60%), var(--card-credit); }
.pay-card.is-frozen { filter: grayscale(0.85) brightness(0.85); }

.top, .bottom { display: flex; align-items: center; justify-content: space-between; gap: 3cqw; transform: translateZ(24px); }
.bank { font-size: 6cqw; font-weight: var(--weight-display); font-stretch: var(--stretch-display); }
.kind { opacity: 0.9; }
.chip { width: 13cqw; transform: translateZ(14px); }
.number { font-family: var(--mono); font-size: 6cqw; letter-spacing: 0.04em; white-space: nowrap; transform: translateZ(30px); }
.holder { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.brand-name { font-weight: var(--weight-display); font-style: italic; font-size: 5cqw; }
</style>
