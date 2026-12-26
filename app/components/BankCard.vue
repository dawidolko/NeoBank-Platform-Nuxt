<!-- A payment card with one of six flat drawn designs.
     .edged::after: The dark card needs an edge of its own on the dark theme. -->
<script setup lang="ts">
import type { CardDesign } from '~~/shared/cardDesigns'

const props = withDefaults(
  defineProps<{ design?: string; last4?: string; holder?: string; brand?: string; kind?: string; expiry?: string; frozen?: boolean; mini?: boolean }>(),
  { design: 'river', last4: '', holder: '', brand: 'Visa', kind: '', expiry: '' },
)
const { t } = useI18n()

const INKS: Record<CardDesign, { ground: string; ink: string }> = {
  river: { ground: '#00584c', ink: '#ffffff' },
  ink: { ground: '#1b2028', ink: '#ffffff' },
  mint: { ground: '#bfe8d8', ink: '#0b3b33' },
  grid: { ground: '#e6e9ec', ink: '#14181f' },
  paper: { ground: '#ffffff', ink: '#14181f' },
  coral: { ground: '#f4836b', ink: '#2a0d06' },
}
const look = computed(() => {
  const name = props.design in INKS ? (props.design as CardDesign) : 'river'

  return { name, ...INKS[name] }
})
const label = computed(() => [props.kind, props.brand, t('card.ending', { last4: props.last4 }), props.frozen ? t('status.BLOCKED') : ''].filter(Boolean).join(', '))
</script>

<template>
  <div class="bank-card" :class="[look.name, { mini, frozen, bordered: look.name === 'paper', edged: look.name === 'ink' }]" :style="{ '--ground-c': look.ground, '--ink-c': look.ink }" :role="mini ? undefined : 'img'" :aria-label="mini ? undefined : label" :aria-hidden="mini || undefined">
    <svg class="art" viewBox="0 0 320 202" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <template v-if="design === 'ink'">
        <g fill="none" stroke="#5c6675" stroke-width="1.5"><circle v-for="n in 8" :key="n" cx="320" cy="96" :r="n * 17" /></g><circle cx="320" cy="96" r="10" fill="#8fd4be" />
      </template>
      <template v-else-if="design === 'mint'">
        <path d="M200 0a120 120 0 0 0 120 120V0Z" fill="#7cc9b1" /><path d="M320 202a82 82 0 0 0-164 0Z" fill="#8fd4be" /><circle cx="320" cy="120" r="44" fill="#00584c" />
      </template>
      <template v-else-if="design === 'grid'">
        <g fill="#ffffff"><rect x="200" y="42" width="40" height="40" /><rect x="280" y="42" width="40" height="40" /><rect x="240" y="82" width="40" height="40" /><rect x="200" y="122" width="40" height="40" /><rect x="280" y="122" width="40" height="40" /></g>
        <rect x="240" y="42" width="40" height="40" fill="#00584c" /><rect x="280" y="82" width="40" height="40" fill="#8fcdb8" /><rect x="240" y="122" width="40" height="40" fill="#c5ccd3" />
      </template>
      <template v-else-if="design === 'paper'">
        <rect x="132" y="66" width="188" height="11" fill="#00584c" /><rect x="164" y="87" width="156" height="11" fill="#8fcdb8" /><rect x="196" y="108" width="124" height="11" fill="#14181f" /><rect x="228" y="129" width="92" height="11" fill="#c5ccd3" />
      </template>
      <template v-else-if="design === 'coral'">
        <path d="M320 0v202H214c0-37 24-62 53-101s53-64 53-101Z" fill="#d95f46" /><circle cx="196" cy="86" r="30" fill="#ffd9cf" />
      </template>
      <template v-else>
        <path d="M122 202c34-62 84-34 116-86s34-76 82-90v176Z" fill="#0b7564" /><path d="M206 202c22-44 50-28 72-62s18-44 42-52v114Z" fill="#7fd0b8" />
      </template>
    </svg>
    <template v-if="!mini">
      <span class="name">NeoBank</span>
      <span class="kind">{{ kind }}</span>
      <svg class="chip" viewBox="0 0 34 26" aria-hidden="true"><rect x=".75" y=".75" width="32.5" height="24.5" rx="5" fill="#dfe3e7" stroke="#6b737d" /><path d="M.75 9h10.5v8H.75M33.25 9h-10.5v8h10.5M11.25 9 14 5.5V.75M22.75 9 20 5.5V.75M11.25 17 14 20.500v4.750M22.75 17 20 20.500v4.750" fill="none" stroke="#6b737d" /></svg>
      <span class="number num">•••• {{ last4 }}</span>
      <span class="holder clip">{{ holder }}<span class="num">{{ expiry }}</span></span>
      <span class="brand">{{ brand }}</span>
      <span v-if="frozen" class="ice"><AppIcon name="snowflake" :size="18" />{{ t('status.BLOCKED') }}</span>
    </template>
  </div>
</template>

<style scoped>
.bank-card { position: relative; container-type: inline-size; width: 100%; aspect-ratio: 320 / 202; overflow: hidden; border-radius: 16px; background: var(--ground-c); color: var(--ink-c); font-size: 14px; user-select: none; }
.bordered { box-shadow: inset 0 0 0 1px #d5dadf; }
.bordered .art { z-index: 0; }
.edged::after { position: absolute; inset: 0; border-radius: inherit; box-shadow: inset 0 0 0 1px rgb(255 255 255 / 16%); content: ''; }
.art { position: absolute; inset: 0; width: 100%; height: 100%; }
.bank-card > span, .chip { position: absolute; }
.name { top: 8.5%; left: 6.5%; font-size: clamp(14px, 6cqi, 20px); font-weight: 700; letter-spacing: -0.02em; }
.kind { top: 9.5%; right: 6.5%; font-size: clamp(11px, 4cqi, 13px); font-weight: 600; }
.chip { top: 33%; left: 6.5%; width: 11%; }
.number { left: 6.5%; bottom: 24%; font-size: clamp(14px, 5.6cqi, 19px); font-weight: 600; letter-spacing: 0.03em; }
.holder { left: 6.5%; bottom: 9%; max-width: 62%; font-size: clamp(11px, 3.9cqi, 13px); font-weight: 500; }
.holder span { margin-left: 10px; }
.brand { right: 6.5%; bottom: 7.5%; font-size: clamp(14px, 6cqi, 20px); font-weight: 700; font-style: italic; letter-spacing: -0.03em; }
.river .brand { color: #08372f; }
.mini { width: 40px; flex-shrink: 0; border-radius: 5px; }
.frozen .art, .frozen .chip { opacity: 0.28; }
.bank-card > .ice { inset: 0; display: flex; align-items: center; justify-content: center; gap: 8px; font-weight: 600; font-size: 15px; }
</style>
