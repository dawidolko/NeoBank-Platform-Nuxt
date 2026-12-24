<!-- Who did what and when, as the bank wrote it down. -->
<script setup lang="ts">
interface Log { id: string; action: string; entityType: string; entityId: string | null; ipAddress: string | null; createdAt: string; metadata: Record<string, unknown> | null; user: { firstName: string; lastName: string; email: string } | null }

const { t } = useI18n()
const { isReadOnly } = useAuth()
const { dateTime } = useFormat()
useAppTitle(() => t('nav.adminAudit'))

const action = ref('')
const kind = ref('')
const page = ref(1)
watch([action, kind], () => { page.value = 1 })
const { data, error } = await useFetch<{ logs: Log[]; pagination: { pages: number; total: number } }>('/api/admin/audit' as string, {
  headers: useApiHeaders(), query: computed(() => ({ page: page.value, perPage: 30, ...(action.value ? { action: action.value } : {}), ...(kind.value ? { entityType: kind.value } : {}) })),
})
const logs = computed(() => data.value?.logs ?? [])
const summary = (metadata: Log['metadata']) => Object.entries(metadata ?? {}).map(([key, value]) => `${key}: ${typeof value === 'object' ? JSON.stringify(value) : String(value)}`).join(', ')
const ACTIONS = ['login', 'transfer', 'deposit', 'account', 'card', 'profile', 'admin']
</script>

<template>
  <div class="page">
    <h1>{{ t('nav.adminAudit') }}</h1>
    <FormAlert v-if="error" :text="t('error.generic')" />
    <section class="panel">
      <div class="filters">
        <UiSelect v-model="action" :chip="t('admin.action')" :options="[{ value: '', label: t('admin.anyAction') }, ...ACTIONS.map((value) => ({ value, label: t(`action.${value}` as never) }))]" />
        <UiSelect v-model="kind" :chip="t('admin.object')" :options="[{ value: '', label: t('admin.anyObject') }, ...['User', 'Account', 'Transfer', 'Card'].map((value) => ({ value, label: t(`object.${value}` as never) }))]" />
      </div>
      <div v-if="logs.length" class="table-scroll" tabindex="0" role="region" :aria-label="t('nav.adminAudit')">
        <table class="table">
          <thead><tr><th scope="col">{{ t('admin.when') }}</th><th scope="col">{{ t('admin.whoCol') }}</th><th scope="col">{{ t('admin.action') }}</th><th scope="col">{{ t('admin.details') }}</th><th v-if="!isReadOnly" scope="col">IP</th></tr></thead>
          <tbody>
            <tr v-for="log in logs" :key="log.id"><td class="num">{{ dateTime(log.createdAt) }}</td><td>{{ log.user ? `${log.user.firstName} ${log.user.lastName}` : t('admin.nobody') }}</td><td><code>{{ log.action }}</code></td><td class="more small muted">{{ summary(log.metadata) }}</td><td v-if="!isReadOnly" class="num small muted">{{ log.ipAddress }}</td></tr>
          </tbody>
        </table>
      </div>
      <EmptyState v-else icon="clock" :title="t('activity.none')" />
      <PageNumbers v-if="data" :page="page" :pages="data.pagination.pages" :total="data.pagination.total" @change="page = $event" />
    </section>
  </div>
</template>

<style scoped>
.filters { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 8px; }
.table { min-width: 760px; }
code { font: inherit; font-weight: 600; }
.more { max-width: 360px; overflow-wrap: anywhere; }
</style>
