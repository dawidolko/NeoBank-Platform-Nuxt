<!-- A transfer that really runs through a small ledger on the page: sender, both entries, recipient. -->
<script setup lang="ts">
import { DEMO_OPENING, bookTransfer, sumOfEntries, type DemoBooks } from '~~/shared/transferDemo'

const { t, link } = useI18n()
const { money, signedMoney, parseAmount } = useFormat()
const books = ref<DemoBooks>(DEMO_OPENING)
const amount = ref(money(8450).replace(/[^\d.,]/g, ''))
const stage = ref<'ready' | 'sending' | 'booked' | 'arrived'>('ready')
const root = ref<HTMLElement | null>(null)
const error = ref('')
const last = computed(() => books.value.entries.slice(-2))
const cents = computed(() => Number(parseAmount(amount.value) ?? 0n))
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function send(quick = false) {
  if (stage.value === 'sending' || stage.value === 'booked') return
  const next = bookTransfer(books.value, 'anna', cents.value)
  error.value = next === books.value ? t(cents.value > 0 ? 'show.tooMuch' : 'send.amountNeeded') : ''
  if (error.value) return

  const still = quick || window.matchMedia('(prefers-reduced-motion: reduce)').matches
  stage.value = 'sending'
  if (!still) await wait(500)
  books.value = next
  stage.value = 'booked'
  if (!still) await wait(1100)
  stage.value = 'arrived'
}
function reset() {
  books.value = DEMO_OPENING
  stage.value = 'ready'
  error.value = ''
}

let watcher: IntersectionObserver | undefined
let touched = false
function touch() {
  touched = true
}
onMounted(() => {
  watcher = new IntersectionObserver(async ([entry]) => {
    if (!entry?.isIntersecting) return
    watcher?.disconnect()
    await wait(1100)
    if (!touched && stage.value === 'ready') send()
  }, { threshold: 0.4 })
  watcher.observe(root.value!)
})
onBeforeUnmount(() => watcher?.disconnect())
</script>

<template>
  <div ref="root" class="demo" :class="stage" @pointerdown="touch" @focusin="touch">
    <section class="side" :aria-label="t('show.anna')">
      <header><MerchantMark name="Anna Kowalska" person /><span class="who"><span class="strong">Anna Kowalska</span><span class="small muted">{{ t('accountType.CHECKING') }}</span></span></header>
      <p class="balance num">{{ money(stage === 'ready' || stage === 'sending' ? books.anna : last[0]?.after ?? books.anna) }}</p>
      <form class="form" @submit.prevent="send()">
        <UiField :label="t('send.amount')" :error="error"><UiInput v-model="amount" numeric inputmode="decimal" suffix="PLN" autocomplete="off" /></UiField>
        <dl class="facts"><div><dt>{{ t('send.to') }}</dt><dd>Piotr Nowak</dd></div><div><dt>{{ t('entry.title') }}</dt><dd>{{ t('show.title') }}</dd></div></dl>
        <UiButton type="submit" size="xl" block icon="send" :loading="stage === 'sending'">{{ t('nav.sendShort') }}</UiButton>
      </form>
    </section>

    <section class="book" :aria-label="t('ledger.title')">
      <h2>{{ t('ledger.title') }}</h2>
      <div class="lines" role="status">
        <template v-if="stage === 'booked' || stage === 'arrived'">
          <p v-for="entry in last" :key="`${entry.n}-${entry.account}`" class="line" :class="entry.account"><span><span class="strong">{{ entry.account === 'anna' ? 'Anna' : 'Piotr' }}</span><span class="small muted">{{ t('ledger.after', { amount: money(entry.after) }) }}</span></span><span class="num strong" :class="{ in: entry.cents > 0 }">{{ signedMoney(entry.cents) }}</span></p>
        </template>
        <p v-else class="muted wait">{{ t('show.waiting') }}</p>
      </div>
      <p class="sum"><span>{{ t('ledger.sum') }}</span><span class="num">{{ money(sumOfEntries(books)) }}</span></p>
      <p class="small muted">{{ t('show.sum') }}</p>
      <NuxtLink :to="link('ledger')" class="small lone">{{ t('site.ledger') }}</NuxtLink>
    </section>

    <section class="side" :aria-label="t('show.piotr')">
      <header><MerchantMark name="Piotr Nowak" person /><span class="who"><span class="strong">Piotr Nowak</span><span class="small muted">{{ t('accountType.CHECKING') }}</span></span></header>
      <p class="balance num">{{ money(stage === 'arrived' ? books.piotr : stage === 'booked' ? books.piotr - (last[1]?.cents ?? 0) : books.piotr) }}</p>
      <p class="muted small name">{{ t('overview.activity') }}</p>
      <ul>
        <li v-if="stage === 'arrived' && last[1]" class="fresh"><MerchantMark name="Anna Kowalska" person /><span class="who"><span class="strong">Anna Kowalska</span><span class="small muted clip">{{ t('show.title') }}</span></span><span class="num strong in">{{ signedMoney(last[1].cents) }}</span></li>
        <li><MerchantMark name="Biedronka" /><span class="who"><span class="strong">Biedronka</span><span class="small muted clip">{{ t('category.GROCERIES') }}</span></span><span class="num strong">{{ signedMoney(-6240) }}</span></li>
        <li class="extra"><MerchantMark name="Orlen" /><span class="who"><span class="strong">Orlen</span><span class="small muted clip">{{ t('category.TRANSPORT') }}</span></span><span class="num strong">{{ signedMoney(-18999) }}</span></li>
      </ul>
      <UiButton v-if="books.entries.length" variant="quiet" size="md" icon="refresh-cw" class="again" @click="reset">{{ t('show.again') }}</UiButton>
    </section>
  </div>
</template>

<style scoped>
.demo { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 0.92fr) minmax(0, 1fr); gap: 12px; padding: 12px; border-radius: 28px; background: var(--ground); text-align: left; }
section { min-width: 0; padding: 22px; border-radius: 18px; background: var(--surface); box-shadow: 0 0 0 1px var(--line); }
header, li { display: flex; align-items: center; gap: 12px; }
.who { display: grid; flex: 1; min-width: 0; line-height: 1.35; }
.balance { margin: 14px 0 12px; font-size: var(--t-30); font-weight: 600; letter-spacing: -0.03em; }
.book { display: flex; flex-direction: column; gap: 8px; box-shadow: none; background: none; }
.lines { display: grid; align-content: start; gap: 8px; min-height: 148px; margin-top: 6px; overflow-x: clip; overflow-clip-margin: 12px; }
.line { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 70px; padding: 10px 14px; border-radius: 12px; background: var(--surface); box-shadow: 0 0 0 1px var(--line); animation: from-left var(--slow) var(--ease) both; }
.line > :first-child { display: grid; line-height: 1.35; }
.piotr { animation: from-right var(--slow) var(--ease) 420ms both; }
.wait { display: grid; place-items: center; min-height: 148px; padding: 0 24px; border: 1.5px dashed var(--line-strong); border-radius: 12px; font-size: var(--t-14); text-align: center; }
.sum { display: flex; justify-content: space-between; margin-top: 4px; padding: 12px 14px 0; border-top: 2px solid var(--ink); font-weight: 600; }
.name { margin-bottom: 4px; }
li { min-height: 60px; }
li + li { border-top: 1px solid var(--line); }
.fresh { margin: 0 -10px; padding: 0 10px; border-radius: 12px; background: var(--brand-tint); animation: drop var(--slow) var(--ease) both; }
.fresh .muted { color: var(--ink-2); }
.fresh + li { border-top-color: transparent; }
.arrived .extra { display: none; }
.again { margin: 8px 0 -8px -10px; }
@keyframes from-left { from { opacity: 0; transform: translateX(-40px); } }
@keyframes from-right { from { opacity: 0; transform: translateX(40px); } }
@keyframes drop { from { opacity: 0; transform: translateY(-14px); } }
@media (max-width: 1000px) { .demo { grid-template-columns: repeat(2, minmax(0, 1fr)); } .book { grid-column: 1 / -1; order: 3; } }
@media (max-width: 640px) { .demo { grid-template-columns: minmax(0, 1fr); margin-inline: -8px; padding: 8px; border-radius: 22px; } .book { order: 0; padding: 14px; } section { padding: 18px 16px; } .balance { font-size: 1.625rem; } }
</style>
