<!-- What happened on the accounts lately; opening the list marks it as read. -->
<script setup lang="ts">
import { NuxtLink } from '#components'
import type { IconName } from '~/utils/icons'

interface Notice { id: string; kind: string; title: string; body: string; link: string | null; readAt: string | null; createdAt: string }

const { t, tn, ts } = useI18n()
const { relative } = useFormat()
const { data, refresh } = await useFetch<{ notifications: Notice[]; unread: number }>('/api/notifications', { headers: useApiHeaders() })
const notices = computed(() => data.value?.notifications ?? [])
const unread = computed(() => data.value?.unread ?? 0)

const ICONS_BY_KIND: Record<string, IconName> = {
  TRANSFER_RECEIVED: 'arrow-down-left',
  TRANSFER_SENT: 'arrow-up-right',
  LOW_BALANCE: 'alert-circle',
  SECURITY: 'shield',
  STANDING_ORDER: 'calendar-clock',
  BUDGET: 'scale',
  PAYMENT_REQUEST: 'receipt',
}

async function opened(toggle: (event: MouseEvent) => void, event: MouseEvent) {
  await refresh()
  toggle(event)
  // The highlight stays for as long as the list is being read for the first time.
  if (unread.value) await $fetch('/api/notifications/read', { method: 'POST' }).then(() => setTimeout(refresh, 2500))
}
</script>

<template>
  <UiMenu :label="t('bell.title')" :width="380">
    <template #trigger="{ toggle, setRef, attrs }">
      <button :ref="setRef" type="button" class="bell" :aria-label="unread ? tn('bell.unread', unread) : t('bell.title')" v-bind="attrs" @click="opened(toggle, $event)">
        <AppIcon name="bell" :size="20" /><span v-if="unread" class="count num" aria-hidden="true">{{ unread > 9 ? '9+' : unread }}</span>
      </button>
    </template>
    <p class="title">{{ t('bell.title') }}</p>
    <EmptyState v-if="!notices.length" icon="bell" :title="t('bell.empty')" compact />
    <component :is="notice.link ? NuxtLink : 'div'" v-for="notice in notices" :key="notice.id" :to="notice.link ?? undefined" class="notice" :class="{ fresh: !notice.readAt }">
      <span class="icon" :class="{ warn: notice.kind === 'LOW_BALANCE' }"><AppIcon :name="ICONS_BY_KIND[notice.kind] ?? 'bell'" :size="18" /></span>
      <span class="text"><span class="strong">{{ ts(notice.title) }}<span v-if="!notice.readAt" class="new">{{ t('bell.new') }}</span></span><span class="small muted">{{ ts(notice.body) }}</span><span class="when">{{ relative(notice.createdAt) }}</span></span>
    </component>
  </UiMenu>
</template>

<style scoped>
.bell { position: relative; display: grid; place-items: center; width: var(--h-lg); height: var(--h-lg); border-radius: var(--r-control); color: var(--ink-2); }
.bell:hover { background: var(--fill); color: var(--ink); }
.count { position: absolute; top: 3px; right: 2px; min-width: 17px; padding: 0 4px; border-radius: 9px; background: var(--alert); color: var(--on-alert); font-size: 0.6875rem; font-weight: 700; line-height: 17px; text-align: center; box-shadow: 0 0 0 2px var(--surface); }
.title { padding: 8px 10px 6px; font-weight: 600; }
.notice { display: flex; gap: 12px; padding: 10px; border-radius: 10px; color: var(--ink); font-size: var(--t-14); line-height: 1.4; text-decoration: none; }
a.notice:hover, a.notice:focus-visible { background: var(--fill); outline-offset: -2px; }
.icon { display: grid; place-items: center; flex-shrink: 0; width: 34px; height: 34px; border-radius: 50%; background: var(--fill); color: var(--ink-2); }
.fresh .icon { background: var(--brand-tint); color: var(--brand-ink); }
.icon.warn { background: var(--alert-tint); color: var(--alert); }
.text { display: grid; min-width: 0; overflow-wrap: anywhere; }
.when { margin-top: 2px; color: var(--ink-3); font-size: var(--t-12); }
.new { margin-left: 8px; color: var(--brand-ink); font-size: var(--t-12); }
</style>
