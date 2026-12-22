<!-- The hero scene: transfers book themselves into two columns that always sum to zero. -->
<script setup lang="ts">
const transfers = [
  { id: 1, title: 'Monthly savings', from: 'Everyday', to: 'Savings', cents: 100000 },
  { id: 2, title: 'Dinner split', from: 'Piotr', to: 'Anna', cents: 8450 },
  { id: 3, title: 'Monthly rent', from: 'Anna', to: 'Landlord', cents: 280000 },
  { id: 4, title: 'Salary', from: 'Employer', to: 'Anna', cents: 995489 },
  { id: 5, title: 'Card: groceries', from: 'Anna', to: 'Shop', cents: 13820 },
  { id: 6, title: 'Round-up', from: 'Everyday', to: 'Savings', cents: 180 },
]

const SHOWN = 4
const step = ref(SHOWN - 1)
const paused = ref(false)
const moving = ref(false)

const rows = computed(() =>
  Array.from({ length: SHOWN }, (_, index) => {
    const n = step.value - index
    return { ...transfers[n % transfers.length]!, key: n }
  }),
)

const format = (cents: number) => (cents / 100).toLocaleString('en-GB', { minimumFractionDigits: 2 })

let timer: ReturnType<typeof setInterval> | undefined

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  moving.value = true
  timer = setInterval(() => {
    if (!paused.value && !document.hidden) step.value += 1
  }, 2600)
})

onUnmounted(() => clearInterval(timer))
</script>

<template>
  <div class="ledger" :class="{ moving, paused }">
    <div class="head" aria-hidden="true">
      <span>Debit</span>
      <span>Credit</span>
    </div>

    <p class="visually-hidden">
      Example ledger: every transfer writes a debit on one account and an equal credit on another, so the sum of all entries is always zero.
    </p>

    <TransitionGroup tag="ul" name="book" class="rows" aria-hidden="true">
      <li v-for="row in rows" :key="row.key" class="line">
        <span class="side debit">
          <span class="who">{{ row.from }}</span>
          <span class="money">−{{ format(row.cents) }}</span>
        </span>
        <span class="spine"><span class="coin">zł</span></span>
        <span class="side credit">
          <span class="who">{{ row.to }}</span>
          <span class="money">+{{ format(row.cents) }}</span>
        </span>
        <span class="title">{{ row.title }}</span>
      </li>
    </TransitionGroup>

    <div class="foot">
      <button v-if="moving" class="pause" type="button" :aria-pressed="paused" @click="paused = !paused">
        <AppIcon :name="paused ? 'play' : 'pause'" :size="14" />
        {{ paused ? 'Play' : 'Pause' }}
      </button>
      <p class="sum">
        Sum of all entries
        <strong class="money total-rule">0.00 zł</strong>
      </p>
    </div>
  </div>
</template>

<style scoped>
.ledger {
  width: 100%;
  padding: var(--space-4) var(--space-4) var(--space-3);
  border: 1px solid var(--vault-line);
  border-radius: var(--radius-lg);
  background: var(--vault-2);
  color: var(--vault-text);
  box-shadow: 0 40px 80px -30px rgb(0 0 0 / 70%);
}

.head { display: grid; grid-template-columns: 1fr 1fr; gap: 48px; padding-bottom: var(--space-2); border-bottom: 2px solid var(--brass-deep); font-weight: var(--weight-bold); font-stretch: var(--stretch-display); }
.head span:last-child { text-align: right; }

.rows { position: relative; list-style: none; margin: 0; padding: 0; height: 304px; overflow: hidden; }

.line {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 48px minmax(0, 1fr);
  grid-template-rows: auto auto;
  align-content: center;
  height: 76px;
  width: 100%;
  border-bottom: 1px solid var(--vault-line);
}

.side { display: flex; flex-direction: column; min-width: 0; }
.side .who { font-size: var(--text-xs); color: var(--vault-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.side .money { font-size: clamp(0.95rem, 3.6vw, 1.2rem); font-weight: var(--weight-semibold); }
.debit .money { color: var(--coral); }
.credit { grid-column: 3; text-align: right; }
.credit .money { color: var(--mint); }
.title { grid-column: 1 / -1; font-size: var(--text-xs); color: var(--vault-muted); text-align: center; line-height: 1.2; }

.spine { grid-column: 2; grid-row: 1; display: grid; place-items: center; position: relative; }
.spine::before { content: ''; position: absolute; left: -8px; right: -8px; border-top: 1px dashed var(--vault-line); }
.coin {
  position: relative;
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #ffe3a3, var(--brass) 55%, var(--brass-deep));
  box-shadow: 0 0 18px rgb(237 181 75 / 45%);
  color: #3a2803;
  font-size: var(--text-xs);
  font-weight: var(--weight-display);
}

.book-move, .book-enter-active, .book-leave-active { transition: transform 600ms var(--ease-out), opacity 600ms var(--ease-out); }
.book-leave-active { position: absolute; }
.book-enter-from { opacity: 0; transform: translateY(-100%); }
.book-leave-to { opacity: 0; transform: translateY(40%); }
.moving .line:first-child .coin { animation: cross 1100ms var(--ease-out) both; }

@keyframes cross {
  from { transform: translateX(-70px) rotateY(0) scale(1.35); }
  50% { transform: translateX(14px) rotateY(540deg) scale(1.15); }
  to { transform: translateX(0) rotateY(720deg) scale(1); }
}

.foot { display: flex; align-items: center; gap: var(--space-3); padding-top: var(--space-3); }
.pause { display: inline-flex; align-items: center; gap: var(--space-2); min-height: 44px; padding: 0 var(--space-3); border: 1px solid var(--vault-line); border-radius: var(--radius-full); background: none; color: var(--vault-muted); font: inherit; font-size: var(--text-xs); cursor: pointer; }
.sum { margin-left: auto; display: flex; flex-wrap: wrap; justify-content: flex-end; align-items: baseline; gap: var(--space-3); font-size: var(--text-sm); color: var(--vault-muted); text-align: right; }
.sum strong { font-size: var(--text-2xl); color: var(--vault-text); font-stretch: var(--stretch-wide); }
</style>
