<!-- Search over pages, accounts and transactions, opened with Ctrl K or the search button. -->
<script setup lang="ts">
import type { IconName } from '~/utils/icons'
import type { EntryLike } from './EntryRow.vue'
import { originalOfDemoText } from '~~/shared/serverText'

interface Item { key: string; label: string; detail: string; icon: IconName; to?: string; entry?: string }

const { t, ts, link } = useI18n()
const { groups } = useAppNav()
const { forEntry } = useCounterparty()
const { search: open, entryId } = usePanels()
const { money, signedMoney, date } = useFormat()
const query = ref('')
const active = ref(0)
const accounts = ref<Item[]>([])
const found = ref<Item[]>([])
const listId = useId()

const fold = (text: string) => text.toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l')
const pages = computed<Item[]>(() => [
  ...groups.value.flatMap((group) => group.links).map((page) => ({ key: page.to, label: page.label, detail: t('search.page'), icon: page.icon, to: page.to })),
  { key: 'profile', label: t('nav.profile'), detail: t('search.page'), icon: 'user', to: '/profile' },
  { key: 'how', label: t('nav.ledgerGuide'), detail: t('search.guide'), icon: 'book', to: link('ledger') },
])

const results = computed(() => {
  const needle = fold(query.value.trim())

  return [...[...pages.value, ...accounts.value].filter((item) => fold(item.label).includes(needle)), ...found.value].slice(0, 30)
})

let timer: ReturnType<typeof setTimeout> | undefined
let latest = 0

watch(query, (value) => {
  active.value = 0
  clearTimeout(timer)
  const search = value.trim()
  const request = ++latest
  if (search.length < 2) {
    found.value = []
    return
  }

  timer = setTimeout(async () => {
    const answer = await $fetch<{ transactions: EntryLike[] }>('/api/transactions' as string, {
      query: { search, searchAlt: originalOfDemoText(search), perPage: 8 },
    }).catch(() => null)
    if (request !== latest) return

    found.value = (answer?.transactions ?? []).map((entry) => ({
      key: entry.id,
      label: entry.transfer.type === 'DEPOSIT' ? ts(entry.transfer.title) : forEntry(entry.transfer, entry.direction as 'DEBIT' | 'CREDIT'),
      detail: `${signedMoney(entry.amountCents, entry.account.currency)}, ${date(entry.bookedAt)}`,
      icon: CATEGORY_ICONS[entry.transfer.category] ?? 'receipt',
      entry: entry.id,
    }))
  }, 220)
})

watch(open, async (value) => {
  if (!value) return
  query.value = ''
  found.value = []
  const answer = await $fetch<{ accounts: Array<{ id: string; name: string; currency: string; balanceCents: string }> }>('/api/accounts' as string).catch(() => null)
  accounts.value = (answer?.accounts ?? []).map((account) => ({
    key: account.id, label: ts(account.name), detail: money(account.balanceCents, account.currency), icon: 'wallet', to: `/accounts/${account.id}`,
  }))
})

async function choose(item: Item | undefined) {
  if (!item) return
  open.value = false
  if (item.entry) entryId.value = item.entry
  else await navigateTo(item.to!)
}

function onKey(event: KeyboardEvent) {
  const count = Math.max(results.value.length, 1)
  if (event.key === 'ArrowDown') active.value = (active.value + 1) % count
  else if (event.key === 'ArrowUp') active.value = (active.value - 1 + count) % count
  else if (event.key === 'Enter') choose(results.value[active.value])
  else return

  event.preventDefault()
  nextTick(() => document.getElementById(`${listId}-${active.value}`)?.scrollIntoView({ block: 'nearest' }))
}

function shortcut(event: KeyboardEvent) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    open.value = !open.value
  }
}

onMounted(() => window.addEventListener('keydown', shortcut))
onBeforeUnmount(() => window.removeEventListener('keydown', shortcut))
</script>

<template>
  <UiDialog :open="open" :title="t('search.title')" hide-title wide @close="open = false">
    <div class="query" data-autofocus>
      <UiInput
        v-model="query" icon="search" size="xl" :placeholder="t('search.placeholder')" :aria-label="t('search.title')" autocomplete="off"
        role="combobox" aria-expanded="true" aria-autocomplete="list" :aria-controls="listId" :aria-activedescendant="results.length ? `${listId}-${active}` : undefined"
        @keydown="onKey"
      />
    </div>
    <ul v-if="results.length" :id="listId" role="listbox" :aria-label="t('search.title')" class="results">
      <li
        v-for="(item, index) in results" :id="`${listId}-${index}`" :key="item.key" role="option" :aria-selected="index === active" :class="{ active: index === active }"
        @pointermove="active = index" @click="choose(item)"
      >
        <AppIcon :name="item.icon" :size="18" /><span class="clip label">{{ item.label }}</span><span class="detail num">{{ item.detail }}</span>
      </li>
    </ul>
    <EmptyState v-else icon="search" :title="t('search.none')" :text="t('search.noneText')" compact />
  </UiDialog>
</template>

<style scoped>
.query { margin-right: 48px; }
.results { height: min(420px, 50dvh); margin: 12px -10px 0; overflow-y: auto; }
.results li { display: flex; align-items: center; gap: 12px; min-height: 44px; padding: 8px 10px; border-radius: 9px; cursor: pointer; }
.results svg { color: var(--ink-2); }
.results .active { background: var(--fill); }
.label { flex: 1; font-weight: 500; }
.detail { color: var(--ink-2); font-size: var(--t-13); }
</style>
