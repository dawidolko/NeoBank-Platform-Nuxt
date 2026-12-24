<!-- Customers of the demonstration bank: search, suspend, give administrator access. -->
<script setup lang="ts">
interface Person { id: string; firstName: string; lastName: string; email: string; role: string; status: string; createdAt: string; accounts: Array<{ balanceCents: string; currency: string }> }

const { t } = useI18n()
const { user: me, isReadOnly } = useAuth()
const { money, date } = useFormat()
const toast = useToast()
useAppTitle(() => t('nav.adminUsers'))

const typed = ref('')
const search = ref('')
const page = ref(1)
let timer: ReturnType<typeof setTimeout> | undefined
watch(typed, (value) => {
  clearTimeout(timer)
  timer = setTimeout(() => {
    search.value = value.trim()
    page.value = 1
  }, 250)
})
const { data, error, refresh } = await useFetch<{ users: Person[]; pagination: { pages: number; total: number } }>('/api/admin/users' as string, { headers: useApiHeaders(), query: computed(() => ({ page: page.value, perPage: 20, ...(search.value ? { search: search.value } : {}) })) })
const users = computed(() => data.value?.users ?? [])

function held(person: Person) {
  const sums = new Map<string, bigint>()
  for (const account of person.accounts) sums.set(account.currency, (sums.get(account.currency) ?? 0n) + BigInt(account.balanceCents))

  return [...sums].map(([code, cents]) => money(cents, code)).join(', ')
}

const asking = ref<{ person: Person; kind: 'suspend' | 'restore' | 'promote' | 'demote' } | null>(null)
const busy = ref(false)
const BODY = { suspend: { status: 'SUSPENDED' }, restore: { status: 'ACTIVE' }, promote: { role: 'ADMIN' }, demote: { role: 'CUSTOMER' } }
async function apply() {
  if (!asking.value) return
  busy.value = true
  const { person, kind } = asking.value
  await $fetch<unknown>(`/api/admin/users/${person.id}` as string, { method: 'PATCH', body: BODY[kind] }).then(
    () => toast.success(t('admin.changed'), `${person.firstName} ${person.lastName}`),
    (failure) => toast.error(t('error.generic'), extractApiError(failure).message),
  )
  busy.value = false
  asking.value = null
  await refresh()
}
</script>

<template>
  <div class="page">
    <h1>{{ t('nav.adminUsers') }}</h1>
    <FormAlert v-if="error" :text="t('error.generic')" />
    <section class="panel">
      <div class="search"><UiInput v-model="typed" type="search" icon="search" size="lg" clearable :placeholder="t('admin.searchUsers')" :aria-label="t('admin.searchUsers')" /></div>
      <ul class="list">
        <li v-for="person in users" :key="person.id">
          <MerchantMark :name="`${person.firstName} ${person.lastName}`" person :size="44" />
          <span class="text"><span class="strong clip">{{ person.firstName }} {{ person.lastName }}</span><span class="small muted clip">{{ person.email }}</span><span class="small muted">{{ t('admin.joined', { date: date(person.createdAt) }) }}</span></span>
          <span class="tags"><StatusBadge v-if="person.role === 'ADMIN'" status="ADMIN" /><StatusBadge v-if="person.status !== 'ACTIVE'" :status="person.status" /></span>
          <span class="num held">{{ held(person) }}</span>
          <UiMenu v-if="!isReadOnly && person.id !== me?.id" :label="t('admin.actions', { name: person.firstName })">
            <template #trigger="{ toggle, setRef, attrs }"><button :ref="setRef" type="button" class="dots" :aria-label="t('admin.actions', { name: `${person.firstName} ${person.lastName}` })" v-bind="attrs" @click="toggle"><AppIcon name="more" :size="20" /></button></template>
            <template #default="{ close }">
              <UiMenuItem icon="lock" :danger="person.status === 'ACTIVE'" @click="close(); asking = { person, kind: person.status === 'ACTIVE' ? 'suspend' : 'restore' }">{{ t(person.status === 'ACTIVE' ? 'admin.suspend' : 'admin.restore') }}</UiMenuItem>
              <UiMenuItem icon="shield" @click="close(); asking = { person, kind: person.role === 'ADMIN' ? 'demote' : 'promote' }">{{ t(person.role === 'ADMIN' ? 'admin.demote' : 'admin.promote') }}</UiMenuItem>
            </template>
          </UiMenu>
          <span v-else-if="!isReadOnly" class="dots" />
        </li>
      </ul>
      <EmptyState v-if="!users.length" icon="search" :title="t('search.none')" compact />
      <PageNumbers v-if="data" :page="page" :pages="data.pagination.pages" :total="data.pagination.total" @change="page = $event" />
    </section>
    <ConfirmDialog
      :open="Boolean(asking)" :title="asking ? t(`admin.${asking.kind}Ask`, { name: `${asking.person.firstName} ${asking.person.lastName}` }) : ''" :description="asking ? t(`admin.${asking.kind}Text`) : ''"
      :confirm-label="asking ? t(`admin.${asking.kind}`) : ''" :danger="asking?.kind !== 'restore'" :pending="busy" @confirm="apply" @cancel="asking = null"
    />
  </div>
</template>

<style scoped>
.search { max-width: 460px; margin-bottom: 8px; }
.list li { display: flex; align-items: center; gap: 12px; min-height: 80px; padding: 10px 0; }
.list li + li { border-top: 1px solid var(--line); }
.text { display: grid; flex: 1; min-width: 0; }
.tags { display: flex; gap: 6px; }
.held { max-width: 320px; font-weight: 500; text-align: right; white-space: normal; }
.dots { display: grid; place-items: center; width: 44px; height: 44px; border-radius: var(--r-control); color: var(--ink-2); }
button.dots:hover { background: var(--fill); }
@media (max-width: 760px) { .list li { flex-wrap: wrap; } .text { flex-basis: 50%; } .held { order: 5; width: 100%; max-width: none; padding-left: 56px; text-align: left; } .tags { order: 6; padding-left: 56px; } }
</style>
