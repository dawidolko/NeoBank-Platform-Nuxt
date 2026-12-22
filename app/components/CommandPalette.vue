<!-- Cmd/Ctrl+K: jump to a page or account, or search transactions. -->
<script setup lang="ts">
const props = defineProps<{ groups: Array<{ links: Array<{ to: string; label: string; icon: string }> }> }>()

interface Item { key: string; label: string; detail: string; icon: string; to: string }

const open = useState('palette:open', () => false)
const query = ref('')
const active = ref(0)
const accounts = ref<Item[]>([])
const found = ref<Item[]>([])
const input = ref<HTMLInputElement | null>(null)
const { money, signedMoney, date } = useFormat()

const pages = computed<Item[]>(() => [
  ...props.groups.flatMap((group) => group.links).map((link) => ({ key: link.to, label: link.label, detail: 'Page', icon: link.icon, to: link.to })),
  { key: 'statement', label: 'Print a statement', detail: 'Page', icon: 'download', to: '/statement' },
  { key: 'how', label: 'How the ledger works', detail: 'Guide', icon: 'info', to: '/how-the-ledger-works' },
])

const results = computed(() => {
  const needle = query.value.trim().toLowerCase()
  const local = [...pages.value, ...accounts.value].filter((item) => item.label.toLowerCase().includes(needle))

  return [...local, ...found.value].slice(0, 30)
})

let timer: ReturnType<typeof setTimeout> | undefined
let latest = 0

watch(query, (value) => {
  active.value = 0
  clearTimeout(timer)
  found.value = []
  const search = value.trim()
  const request = ++latest
  if (search.length < 2) return

  timer = setTimeout(async () => {
    const data = await $fetch<{ entries?: Array<{ id: string; amountCents: string; bookedAt: string; account: { currency: string }; transfer: { title: string } }> }>(
      '/api/transactions', { query: { search, perPage: 8 } },
    ).catch(() => null)

    if (request !== latest) return

    found.value = (data?.entries ?? []).map((entry) => ({
      key: entry.id,
      label: entry.transfer.title,
      detail: `${signedMoney(entry.amountCents, entry.account.currency)} on ${date(entry.bookedAt)}`,
      icon: 'receipt',
      to: `/transactions/${entry.id}`,
    }))
  }, 250)
})

watch(open, async (value) => {
  if (!value) return
  query.value = ''
  await nextTick()
  input.value?.focus()

  const data = await $fetch<{ accounts: Array<{ id: string; name: string; currency: string; balanceCents: string }> }>('/api/accounts').catch(() => null)
  accounts.value = (data?.accounts ?? []).map((account) => ({
    key: account.id,
    label: account.name,
    detail: money(account.balanceCents, account.currency),
    icon: 'wallet',
    to: `/accounts/${account.id}`,
  }))
})

async function choose(item: Item | undefined) {
  if (!item) return
  open.value = false
  await navigateTo(item.to)
}

function onKey(event: KeyboardEvent) {
  const count = results.value.length
  if (event.key === 'ArrowDown') active.value = (active.value + 1) % Math.max(count, 1)
  else if (event.key === 'ArrowUp') active.value = (active.value - 1 + count) % Math.max(count, 1)
  else if (event.key === 'Enter') choose(results.value[active.value])
  else return

  event.preventDefault()
  nextTick(() => document.getElementById(`palette-${active.value}`)?.scrollIntoView({ block: 'nearest' }))
}

function shortcut(event: KeyboardEvent) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    open.value = !open.value
  }
}

onMounted(() => window.addEventListener('keydown', shortcut))
onUnmounted(() => window.removeEventListener('keydown', shortcut))
</script>

<template>
  <AppModal :open="open" title="Search" size="md" @close="open = false">
    <input
      ref="input"
      v-model="query"
      class="input"
      type="search"
      role="combobox"
      aria-label="Search pages, accounts and transactions"
      aria-controls="palette-list"
      aria-expanded="true"
      :aria-activedescendant="results.length ? `palette-${active}` : undefined"
      placeholder="Page, account, title or reference"
      autocomplete="off"
      @keydown="onKey"
    >
    <ul id="palette-list" class="results" role="listbox" aria-label="Results">
      <li
        v-for="(item, index) in results"
        :id="`palette-${index}`"
        :key="item.key"
        role="option"
        :aria-selected="index === active"
        :class="{ active: index === active }"
        @click="choose(item)"
        @pointermove="active = index"
      >
        <AppIcon :name="item.icon as never" :size="18" />
        <span class="truncate">{{ item.label }}</span>
        <span class="tiny muted">{{ item.detail }}</span>
      </li>
    </ul>
    <p v-if="!results.length" class="muted small" role="status">Nothing matches "{{ query }}".</p>
  </AppModal>
</template>

<style scoped>
.results { list-style: none; margin: var(--space-3) 0 0; padding: 0; max-height: min(46dvh, 380px); overflow-y: auto; }
.results li { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: var(--space-3); min-height: 48px; padding: 0 var(--space-3); border-radius: var(--radius-sm); cursor: pointer; }
.results li.active { background: var(--primary-soft); }
</style>
