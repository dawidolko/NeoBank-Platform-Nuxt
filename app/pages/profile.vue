<!-- The customer's details, password, signed-in devices and the look of the app. -->
<script setup lang="ts">
interface Session { id: string; userAgent: string | null; ipAddress: string | null; createdAt: string; current: boolean }

const { t, tn } = useI18n()
const { user, refresh: refreshAuth, initials } = useAuth()
const { date, dateTime } = useFormat()
const toast = useToast()
useAppTitle(() => t('nav.profile'))

const headers = useApiHeaders()
const [{ data, refresh }, { data: sessionData, refresh: refreshSessions }] = await Promise.all([
  useFetch<{ user: { firstName: string; lastName: string; email: string; phone: string | null; createdAt: string } }>('/api/profile' as string, { headers }),
  useFetch<{ sessions: Session[] }>('/api/profile/sessions' as string, { headers }),
])
const profile = computed(() => data.value?.user)
const sessions = computed(() => sessionData.value?.sessions ?? [])

const details = reactive({ firstName: profile.value?.firstName ?? '', lastName: profile.value?.lastName ?? '', phone: profile.value?.phone ?? '' })
const own = useFormErrors()
async function save() {
  const ok = await own.submit(() => $fetch<unknown>('/api/profile' as string, { method: 'PATCH', body: { ...details, phone: details.phone || undefined } }))
  if (!ok) return
  toast.success(t('profile.saved'))
  await Promise.all([refresh(), refreshAuth()])
}

const password = reactive({ currentPassword: '', newPassword: '', confirmPassword: '' })
const secret = useFormErrors()
async function changePassword() {
  const ok = await secret.submit(() => $fetch<unknown>('/api/profile/password' as string, { method: 'PATCH', body: password }))
  if (!ok) return
  toast.success(t('profile.passwordSaved'), t('profile.passwordSavedText'))
  Object.assign(password, { currentPassword: '', newPassword: '', confirmPassword: '' })
  await refreshSessions()
}

const asking = ref(false)
const busy = ref(false)
async function signOutOthers() {
  busy.value = true
  await $fetch<{ revoked: number }>('/api/profile/sessions' as string, { method: 'DELETE' }).then(
    ({ revoked }) => toast.success(tn('profile.revoked', revoked)),
    (failure) => toast.error(t('error.generic'), extractApiError(failure).message),
  )
  busy.value = asking.value = false
  await refreshSessions()
}

/** The raw browser string is noise; name and system are what a person recognises. */
function device(agent: string | null) {
  const pick = (list: Array<[RegExp, string]>) => list.find(([pattern]) => pattern.test(agent ?? ''))?.[1]
  const browser = pick([[/Firefox/, 'Firefox'], [/Edg/, 'Edge'], [/Chrome|Chromium/, 'Chrome'], [/Safari/, 'Safari']])
  const system = pick([[/iPhone|iPad/, 'iOS'], [/Android/, 'Android'], [/Mac OS/, 'macOS'], [/Windows/, 'Windows'], [/Linux/, 'Linux']])

  return [browser, system].filter(Boolean).join(', ') || t('profile.unknownDevice')
}
</script>

<template>
  <div class="page">
    <h1>{{ t('nav.profile') }}</h1>
    <div class="sheet">
      <section class="panel head"><span class="face">{{ initials }}</span><div><p class="strong name">{{ profile?.firstName }} {{ profile?.lastName }}</p><p class="muted small">{{ profile?.email }}<br>{{ profile ? t('profile.since', { date: date(profile.createdAt) }) : '' }}</p></div></section>

      <section class="panel">
        <h2>{{ t('profile.details') }}</h2>
        <template v-if="user?.demo"><p>{{ details.firstName }} {{ details.lastName }}<template v-if="details.phone">, {{ details.phone }}</template></p><p class="muted">{{ t('profile.sharedDetails') }}</p></template>
        <form v-else class="form" @submit.prevent="save">
          <FormAlert v-if="own.formError.value" :text="own.formError.value" />
          <div class="form-2">
            <UiField :label="t('auth.firstName')" :error="own.errors.value.firstName"><UiInput v-model="details.firstName" autocomplete="given-name" /></UiField>
            <UiField :label="t('auth.lastName')" :error="own.errors.value.lastName"><UiInput v-model="details.lastName" autocomplete="family-name" /></UiField>
          </div>
          <UiField :label="t('auth.phone')" optional :error="own.errors.value.phone"><UiInput v-model="details.phone" type="tel" autocomplete="tel" /></UiField>
          <div><UiButton type="submit" size="xl" :loading="own.submitting.value">{{ t('ui.save') }}</UiButton></div>
        </form>
      </section>

      <section class="panel">
        <h2>{{ t('profile.look') }}</h2>
        <div class="form-2"><div class="form"><p class="small muted">{{ t('theme.label') }}</p><ThemePicker /></div><div class="form"><p class="small muted">{{ t('language.label') }}</p><LanguagePicker /></div></div>
        <div class="look"><UiButton variant="secondary" size="xl" icon="accessibility" @click="openAccessibility()">{{ t('nav.accessibility') }}</UiButton><InstallButton /></div>
      </section>

      <section class="panel">
        <h2>{{ t('profile.password') }}</h2>
        <p v-if="user?.demo" class="muted">{{ t('profile.sharedText') }}</p>
        <form v-else class="form" @submit.prevent="changePassword">
          <FormAlert v-if="secret.formError.value" :text="secret.formError.value" />
          <UiField :label="t('profile.current')" :error="secret.errors.value.currentPassword"><UiInput v-model="password.currentPassword" type="password" autocomplete="current-password" /></UiField>
          <div class="form-2">
            <UiField :label="t('profile.new')" :error="secret.errors.value.newPassword" :hint="t('auth.passwordHint')"><UiInput v-model="password.newPassword" type="password" autocomplete="new-password" /></UiField>
            <UiField :label="t('profile.repeat')" :error="secret.errors.value.confirmPassword"><UiInput v-model="password.confirmPassword" type="password" autocomplete="new-password" /></UiField>
          </div>
          <div><UiButton type="submit" size="xl" variant="secondary" :loading="secret.submitting.value">{{ t('profile.passwordChange') }}</UiButton></div>
        </form>
      </section>

      <section class="panel">
        <header class="panel-head"><h2>{{ t('profile.devices') }}</h2><UiButton v-if="sessions.length > 1" variant="secondary" size="md" @click="asking = true">{{ t('profile.signOutOthers') }}</UiButton></header>
        <ul class="devices">
          <li v-for="session in sessions" :key="session.id"><span class="disc"><AppIcon name="monitor" :size="20" /></span><span class="text"><span class="strong">{{ device(session.userAgent) }}</span><span class="small muted">{{ t('profile.signedIn', { date: dateTime(session.createdAt) }) }}<template v-if="session.ipAddress">, {{ session.ipAddress }}</template></span></span><span v-if="session.current" class="this">{{ t('profile.thisDevice') }}</span></li>
        </ul>
      </section>
    </div>
    <ConfirmDialog :open="asking" :title="t('profile.signOutOthersAsk')" :description="t('profile.signOutOthersText')" :confirm-label="t('profile.signOutOthers')" danger :pending="busy" @confirm="signOutOthers" @cancel="asking = false" />
  </div>
</template>

<style scoped>
.sheet { display: grid; gap: 24px; max-width: 760px; }
.sheet h2 { margin-bottom: 14px; }
.panel-head h2 { margin: 0; }
.head { display: flex; align-items: center; gap: 16px; }
.face { display: grid; place-items: center; width: 60px; height: 60px; border-radius: 50%; background: var(--brand-tint); color: var(--brand-ink); font-size: var(--t-20); font-weight: 600; }
.name { font-size: var(--t-17); }
.look { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
.devices li { display: flex; align-items: center; gap: 12px; min-height: 64px; }
.devices li + li { border-top: 1px solid var(--line); }
.disc { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 50%; background: var(--fill); color: var(--ink-2); }
.text { display: grid; flex: 1; min-width: 0; overflow-wrap: anywhere; }
.this { color: var(--brand-ink); font-size: var(--t-13); font-weight: 600; }
.form-2 > .form { gap: 6px; }
@media (max-width: 640px) { .sheet { gap: 16px; } }
</style>
