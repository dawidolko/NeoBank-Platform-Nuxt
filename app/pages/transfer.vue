<!-- Sending money in three steps: to whom, how much, and a last look before it goes. -->
<script setup lang="ts">
import { inspectIban } from '~~/shared/ibanRegistry'
import { inspectPolishAccount, toIban } from '~~/shared/polishAccount'

interface Recipient { id: string; name: string; iban: string; bankName: string | null }
interface Sent { id: string; reference: string; amountCents: string; currency: string; title: string; createdAt: string }

const { t, ts } = useI18n()
const { money, iban: group, parseAmount, dateTime } = useFormat()
const route = useRoute()
useAppTitle(() => t('nav.send'))

const [{ accounts, active, options, refresh }, { data: saved, refresh: refreshSaved }] = await Promise.all([
  useAccounts(),
  useFetch<{ beneficiaries: Recipient[] }>('/api/beneficiaries' as string, { headers: useApiHeaders() }),
])
const recipients = computed(() => saved.value?.beneficiaries ?? [])

type Step = 'who' | 'amount' | 'check' | 'done'
const step = ref<Step>('who')
const heading = ref<HTMLElement | null>(null)
const text = (name: string) => (typeof route.query[name] === 'string' ? (route.query[name] as string) : '')

const form = reactive({ sourceAccountId: '', destinationIban: '', externalName: '', title: text('title'), amount: '' })
const remember = ref(false)
const typing = ref(false)
const search = ref('')
const { errors, submitting, formError, submit, clear } = useFormErrors()

const source = computed(() => accounts.value.find((account) => account.id === form.sourceAccountId))
form.sourceAccountId = active.value.find((account) => account.id === text('from'))?.id ?? active.value[0]?.id ?? ''

const fullIban = computed(() => toIban(form.destinationIban))
const own = computed(() => accounts.value.find((account) => account.iban === fullIban.value))
const known = computed(() => recipients.value.find((recipient) => recipient.iban === fullIban.value))
const targetName = computed(() => (own.value ? ts(own.value.name) : form.externalName || t('party.external')))
const bank = computed(() => (fullIban.value.startsWith('PL') ? inspectPolishAccount(fullIban.value).bank : null))

const needle = computed(() => search.value.trim().toLocaleLowerCase())
const ownList = computed(() => active.value.filter((account) => !needle.value || ts(account.name).toLocaleLowerCase().includes(needle.value)))
const savedList = computed(() => recipients.value.filter((recipient) => !needle.value || `${ts(recipient.name)} ${recipient.iban}`.toLocaleLowerCase().includes(needle.value)))

function go(next: Step) {
  step.value = next
  clear()
  nextTick(() => heading.value?.focus())
}

/** Moving to one's own account must not start from that same account. */
function choose(iban: string, name = '') {
  form.destinationIban = iban
  form.externalName = name
  if (accounts.value.some((account) => account.iban === iban)) form.title ||= t('send.ownTitle')
  const target = accounts.value.find((account) => account.iban === iban)
  if (target && target.id === form.sourceAccountId) {
    form.sourceAccountId = active.value.find((account) => account.id !== target.id && account.currency === target.currency)?.id ?? form.sourceAccountId
  }
  go('amount')
}

function acceptTyped() {
  const report = inspectIban(fullIban.value)
  errors.value = {
    ...(report.valid ? {} : { destinationIban: t(`iban.problem.${report.problem}` as never, { n: report.expectedLength ?? 0, have: report.iban.length }) }),
    ...(form.externalName.trim().length < 2 ? { externalName: t('send.nameNeeded') } : {}),
  }
  if (Object.keys(errors.value).length) return
  form.destinationIban = report.iban
  go('amount')
}

if (text('to')) {
  const iban = toIban(text('to'))
  if (inspectIban(iban).valid) {
    form.destinationIban = iban
    form.externalName = recipients.value.find((recipient) => recipient.iban === iban)?.name ?? ''
    step.value = 'amount'
  }
}

const cents = computed(() => parseAmount(form.amount))
const available = computed(() => (source.value ? BigInt(source.value.balanceCents) + BigInt(source.value.overdraftCents) : 0n))

function review() {
  errors.value = {
    ...(!cents.value ? { amount: t('send.amountNeeded') } : cents.value > available.value ? { amount: t('send.tooMuch', { amount: money(available.value, source.value?.currency) }) } : {}),
    ...(form.title.trim().length < 3 ? { title: t('send.titleNeeded') } : {}),
  }
  if (!Object.keys(errors.value).length) go('check')
}

const sent = ref<Sent | null>(null)
async function send() {
  const answer = await submit(() =>
    $fetch<{ transfer: Sent }>('/api/transfers' as string, { method: 'POST', body: { ...form, amount: form.amount.replace(/\s/g, ''), externalName: form.externalName || undefined } }),
  )
  if (!answer) return
  sent.value = answer.transfer
  if (remember.value && !known.value && !own.value) {
    await $fetch<unknown>('/api/beneficiaries' as string, { method: 'POST', body: { name: form.externalName, iban: fullIban.value } }).catch(() => undefined)
  }
  go('done')
  await Promise.all([refresh(), refreshSaved()])
}

function restart() {
  Object.assign(form, { destinationIban: '', externalName: '', title: '', amount: '' })
  sent.value = null
  typing.value = remember.value = false
  search.value = ''
  go('who')
}

const titles = computed(() => ({ who: t('send.who'), amount: t('send.howMuch'), check: t('send.check'), done: t('send.done') }))
const steps: Step[] = ['who', 'amount', 'check']
</script>

<template>
  <div class="page flow">
    <header>
      <div v-if="step !== 'done'" class="progress">
        <UiButton v-if="step !== 'who'" variant="quiet" size="sm" icon="arrow-left" @click="go(step === 'check' ? 'amount' : 'who')">{{ t('ui.back') }}</UiButton>
        <span class="small muted">{{ t('send.step', { n: steps.indexOf(step) + 1, total: 3 }) }}</span>
        <span class="dots" aria-hidden="true"><i v-for="(name, index) in steps" :key="name" :class="{ on: index <= steps.indexOf(step) }" /></span>
      </div>
      <h1 v-if="step !== 'done'" ref="heading" tabindex="-1">{{ titles[step] }}</h1>
    </header>

    <section v-if="step === 'who'" class="panel">
      <UiInput v-model="search" type="search" icon="search" size="lg" clearable :placeholder="t('send.search')" :aria-label="t('send.search')" />

      <button type="button" class="person new" :aria-expanded="typing" @click="typing = !typing">
        <span class="disc"><AppIcon name="plus" :size="20" /></span><span class="text"><span class="strong">{{ t('send.new') }}</span><span class="small muted">{{ t('send.newText') }}</span></span><AppIcon :name="typing ? 'arrow-up' : 'chevron-right'" :size="18" class="go" />
      </button>
      <form v-if="typing" class="form typed" @submit.prevent="acceptTyped">
        <UiField :label="t('send.name')" :error="errors.externalName"><UiInput v-model="form.externalName" maxlength="120" autocomplete="off" /></UiField>
        <UiField :label="t('send.number')" :error="errors.destinationIban" :hint="bank ? t('send.bank', { bank }) : t('send.numberHint')"><UiInput v-model="form.destinationIban" numeric autocomplete="off" autocapitalize="characters" spellcheck="false" /></UiField>
        <UiCheckbox v-model="remember" :label="t('send.remember')" />
        <UiButton type="submit" size="xl" block>{{ t('ui.next') }}</UiButton>
      </form>

      <template v-if="ownList.length > 1 || (needle && ownList.length)">
        <h2 class="list-name">{{ t('send.own') }}</h2>
        <ul>
          <li v-for="account in ownList" :key="account.id"><button type="button" class="person" @click="choose(account.iban)"><MerchantMark :name="account.name" :icon="account.type === 'SAVINGS' ? 'piggy-bank' : 'wallet'" /><span class="text"><span class="strong clip">{{ ts(account.name) }}</span><span class="small muted num">{{ money(account.balanceCents, account.currency) }}</span></span><AppIcon name="chevron-right" :size="18" class="go" /></button></li>
        </ul>
      </template>
      <template v-if="savedList.length">
        <h2 class="list-name">{{ t('nav.recipients') }}</h2>
        <ul>
          <li v-for="recipient in savedList" :key="recipient.id"><button type="button" class="person" @click="choose(recipient.iban, recipient.name)"><MerchantMark :name="recipient.name" person /><span class="text"><span class="strong clip">{{ ts(recipient.name) }}</span><span class="small muted clip">{{ recipient.bankName ? `${recipient.bankName}, ` : '' }}<span class="num">•••• {{ recipient.iban.slice(-4) }}</span></span></span><AppIcon name="chevron-right" :size="18" class="go" /></button></li>
        </ul>
      </template>
      <EmptyState v-if="needle && !savedList.length && !ownList.length" icon="users" :title="t('search.none')" compact />
    </section>

    <form v-else-if="step === 'amount'" class="panel form" @submit.prevent="review">
      <div class="target">
        <MerchantMark :name="targetName" :person="!own" :icon="own ? 'wallet' : undefined" />
        <span class="text"><span class="strong clip">{{ ts(targetName) }}</span><span class="small muted num clip">{{ group(fullIban) }}</span></span>
        <UiButton variant="quiet" size="sm" @click="go('who')">{{ t('send.change') }}</UiButton>
      </div>
      <UiField :label="t('send.amount')" :error="errors.amount">
        <template #default="{ id }"><span class="big" :class="{ bad: errors.amount }"><input :id="id" v-model="form.amount" class="num" inputmode="decimal" autocomplete="off" placeholder="0" :aria-invalid="Boolean(errors.amount)"><span>{{ source?.currency }}</span></span></template>
      </UiField>
      <UiField :label="t('send.from')" :error="errors.sourceAccountId"><UiSelect v-model="form.sourceAccountId" :options="options" /></UiField>
      <UiField :label="t('entry.title')" :error="errors.title"><UiInput v-model="form.title" maxlength="140" autocomplete="off" /></UiField>
      <UiButton type="submit" size="xl" block>{{ t('send.review') }}</UiButton>
    </form>

    <section v-else-if="step === 'check'" class="panel form">
      <p class="sum num">{{ money(cents ?? 0, source?.currency) }}</p>
      <dl class="facts">
        <div><dt>{{ t('send.to') }}</dt><dd><span class="strong">{{ ts(targetName) }}</span><br><span class="num wrap">{{ group(fullIban) }}</span><template v-if="bank"><br><span class="small muted">{{ bank }}</span></template></dd></div>
        <div><dt>{{ t('send.from') }}</dt><dd>{{ ts(source?.name) }}</dd></div>
        <div><dt>{{ t('entry.title') }}</dt><dd>{{ ts(form.title) }}</dd></div>
        <div><dt>{{ t('send.arrives') }}</dt><dd>{{ t('send.now') }}</dd></div>
        <div><dt>{{ t('send.balanceAfter') }}</dt><dd class="num">{{ money(BigInt(source?.balanceCents ?? 0) - (cents ?? 0n), source?.currency) }}</dd></div>
      </dl>
      <FormAlert v-if="formError || Object.keys(errors).length" :text="formError || ts(Object.values(errors)[0])" />
      <UiButton size="xl" block icon="send" :loading="submitting" @click="send">{{ t('send.confirm', { amount: money(cents ?? 0, source?.currency) }) }}</UiButton>
      <p class="small muted centre">{{ t('demo.note') }}</p>
    </section>

    <section v-else-if="sent" class="panel form done">
      <span class="tick"><AppIcon name="check" :size="30" :stroke-width="2.5" /></span>
      <h1 ref="heading" tabindex="-1">{{ t('send.done') }}</h1>
      <p class="sum num">{{ money(sent.amountCents, sent.currency) }}</p>
      <p class="muted">{{ t('send.doneTo', { name: ts(targetName) }) }}<br><span class="small">{{ dateTime(sent.createdAt) }}, <span class="num">{{ sent.reference }}</span></span></p>
      <div class="proof"><h2>{{ t('ledger.title') }}</h2><LedgerLines :transfer-id="sent.id" /></div>
      <div class="ends"><UiButton size="xl" @click="restart">{{ t('send.another') }}</UiButton><UiButton size="xl" variant="secondary" to="/dashboard">{{ t('send.toOverview') }}</UiButton></div>
    </section>
  </div>
</template>

<style scoped>
.flow { max-width: 560px; margin-inline: auto; gap: 16px; }
.progress { display: flex; align-items: center; gap: 10px; min-height: 40px; }
.progress .btn { margin-left: -10px; }
.dots { display: flex; gap: 4px; margin-left: auto; }
.dots i { width: 28px; height: 4px; border-radius: 2px; background: var(--fill-hover); }
.dots .on { background: var(--brand); }
.person { display: flex; align-items: center; gap: 12px; width: calc(100% + 20px); min-height: 60px; margin-inline: -10px; padding: 8px 10px; border-radius: var(--r-tile); }
.person:hover { background: var(--ground); }
.new { margin-top: 12px; }
.disc { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 50%; background: var(--brand-tint); color: var(--brand-ink); }
.text { display: grid; flex: 1; min-width: 0; }
.go { color: var(--ink-3); }
.typed { padding: 12px 0 20px; border-bottom: 1px solid var(--line); }
.list-name { margin: 20px 0 4px; color: var(--ink-2); font-size: var(--t-14); font-weight: 500; letter-spacing: 0; }
.target { display: flex; align-items: center; gap: 12px; padding: 12px; border-radius: var(--r-tile); background: var(--ground); }
.big { display: flex; min-width: 0; align-items: baseline; gap: 10px; padding: 6px 16px; border: 1px solid var(--line-strong); border-radius: var(--r-tile); }
.big:focus-within { border-color: var(--brand); box-shadow: 0 0 0 1px var(--brand); }
.big.bad { border-color: var(--alert); }
.big input { flex: 1; width: 100%; min-width: 0; height: 64px; padding: 0; border: 0; background: none; font-size: var(--t-40); font-weight: 600; letter-spacing: -0.03em; }
.big input:focus { outline: none; }
.big input::placeholder { color: var(--ink-3); }
.big span { color: var(--ink-2); font-size: var(--t-20); font-weight: 500; }
.sum { font-size: var(--t-40); font-weight: 600; letter-spacing: -0.035em; line-height: 1.1; text-align: center; }
.wrap { white-space: normal; }
.centre { text-align: center; }
.done { justify-items: center; padding-top: 36px; text-align: center; }
.tick { display: grid; place-items: center; width: 64px; height: 64px; border-radius: 50%; background: var(--brand); color: var(--on-brand); animation: pop var(--slow) var(--ease); }
.proof { width: 100%; padding: 16px 18px; border-radius: var(--r-tile); background: var(--ground); text-align: left; }
.ends { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; width: 100%; }
@keyframes pop { from { opacity: 0; transform: scale(0.6); } }
@media (max-width: 480px) { .ends { grid-template-columns: minmax(0, 1fr); } .sum, .big input { font-size: 2.125rem; } }
</style>
