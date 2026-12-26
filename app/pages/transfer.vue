<!--
  Sending money in three steps: to whom, how much, and a last look before it goes.
  Numbers are compared without spaces, because people paste them in groups. A whole account number typed into the
  search belongs to someone new, and a wrong one is named as soon as the field is left.
  choose: Moving to one's own account must not start from that same account.
-->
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
const digits = computed(() => needle.value.replace(/[\s-]/g, ''))
const ownList = computed(() => active.value.filter((account) => !needle.value || ts(account.name).toLocaleLowerCase().includes(needle.value) || (digits.value.length > 2 && account.iban.toLowerCase().includes(digits.value))))
const savedList = computed(() => recipients.value.filter((recipient) => !needle.value || ts(recipient.name).toLocaleLowerCase().includes(needle.value) || (digits.value.length > 2 && recipient.iban.toLowerCase().includes(digits.value))))
const unknownNumber = computed(() => /^([a-z]{2}\d{2}[a-z\d]{10,}|\d{10,})$/.test(digits.value) && !ownList.value.length && !savedList.value.length)
function useNumber() {
  form.destinationIban = search.value.trim().toUpperCase()
  search.value = ''
  typing.value = true
  checkNumber()
}

const typedNumber = computed(() => inspectIban(fullIban.value))
const numberProblem = () => (typedNumber.value.valid ? '' : t(`iban.problem.${typedNumber.value.problem}` as never, { n: typedNumber.value.expectedLength ?? 0, have: typedNumber.value.iban.length }))
function checkNumber() {
  const { destinationIban: _, ...rest } = errors.value
  errors.value = form.destinationIban.trim() && !typedNumber.value.valid ? { ...rest, destinationIban: numberProblem() } : rest
}
watch(() => typedNumber.value.valid, (valid) => { if (valid) checkNumber() })

function go(next: Step) {
  step.value = next
  clear()
  nextTick(() => heading.value?.focus())
}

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
  const report = typedNumber.value
  errors.value = {
    ...(report.valid ? {} : { destinationIban: numberProblem() }),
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
const stepNames = computed(() => [t('send.stepWho'), t('send.amount'), t('send.stepCheck')])
const place = computed(() => steps.indexOf(step.value))
</script>

<template>
  <div class="page flow">
    <header v-if="step !== 'done'">
      <h1 ref="heading" tabindex="-1">{{ titles[step] }}</h1>
      <ol class="steps" :aria-label="t('send.step', { n: place + 1, total: 3 })">
        <li v-for="(name, index) in stepNames" :key="name" :class="{ on: index === place, past: index < place }" :aria-current="index === place ? 'step' : undefined">
          <button v-if="index < place" type="button" @click="go(steps[index]!)"><AppIcon name="check" :size="16" />{{ name }}<span class="sr-only">: {{ t('send.change') }}</span></button>
          <span v-else><span class="n">{{ index + 1 }}</span>{{ name }}</span>
        </li>
      </ol>
    </header>

    <section v-if="step === 'who'" class="panel">
      <UiInput v-model="search" type="search" icon="search" size="lg" clearable :placeholder="t('send.search')" :aria-label="t('send.search')" @keydown.enter="unknownNumber && useNumber()" />
      <div v-if="unknownNumber" class="fresh"><p>{{ t('send.unknown') }}</p><UiButton size="md" @click="useNumber">{{ t('send.useNumber') }}</UiButton></div>

      <button type="button" class="person new" :aria-expanded="typing" @click="typing = !typing">
        <span class="disc"><AppIcon name="plus" :size="20" /></span><span class="text"><span class="strong">{{ t('send.new') }}</span><span class="small muted">{{ t('send.newText') }}</span></span><AppIcon :name="typing ? 'chevron-down' : 'chevron-right'" :size="18" class="go" />
      </button>
      <form v-if="typing" class="form typed" @submit.prevent="acceptTyped">
        <UiField :label="t('send.name')" :error="errors.externalName"><UiInput v-model="form.externalName" maxlength="120" autocomplete="off" /></UiField>
        <UiField :label="t('send.number')" :error="errors.destinationIban" :good="typedNumber.valid" :hint="typedNumber.valid ? [t('send.valid'), bank ? t('send.bank', { bank }) : ''].filter(Boolean).join(' ') : t('send.numberHint')"><UiInput v-model="form.destinationIban" numeric autocomplete="off" autocapitalize="characters" spellcheck="false" @blur="checkNumber" /></UiField>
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
      <EmptyState v-if="needle && !unknownNumber && !savedList.length && !ownList.length" icon="users" :title="t('search.none')" compact />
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
      <p class="sum display">{{ money(cents ?? 0, source?.currency) }}</p>
      <dl class="facts">
        <div><dt>{{ t('send.to') }}</dt><dd><span class="strong">{{ ts(targetName) }}</span><br><span class="num wrap">{{ group(fullIban) }}</span><template v-if="bank"><br><span class="small muted">{{ bank }}</span></template></dd></div>
        <div><dt>{{ t('send.from') }}</dt><dd>{{ ts(source?.name) }}</dd></div>
        <div><dt>{{ t('entry.title') }}</dt><dd>{{ ts(form.title) }}</dd></div>
        <div><dt>{{ t('send.arrives') }}</dt><dd>{{ t('send.now') }}</dd></div>
        <div><dt>{{ t('send.balanceAfter') }}</dt><dd class="num">{{ money(BigInt(source?.balanceCents ?? 0) - (cents ?? 0n), source?.currency) }}</dd></div>
      </dl>
      <FormAlert v-if="formError || Object.keys(errors).length" :text="formError || ts(Object.values(errors)[0])" />
      <UiButton size="xl" block icon="send" :loading="submitting" @click="send">{{ t('send.confirm', { amount: money(cents ?? 0, source?.currency) }) }}</UiButton>
      <p class="small muted">{{ t('demo.note') }}</p>
    </section>

    <section v-else-if="sent" class="panel form done">
      <span class="tick"><AppIcon name="check" :size="30" :stroke-width="2.5" /></span>
      <h1 ref="heading" tabindex="-1">{{ t('send.done') }}</h1>
      <p class="sum display">{{ money(sent.amountCents, sent.currency) }}</p>
      <p class="muted">{{ t('send.doneTo', { name: ts(targetName) }) }}<br><span class="small">{{ dateTime(sent.createdAt) }}, <span class="num">{{ sent.reference }}</span></span></p>
      <div class="proof"><h2>{{ t('ledger.title') }}</h2><LedgerLines :transfer-id="sent.id" /></div>
      <div class="ends"><UiButton size="xl" @click="restart">{{ t('send.another') }}</UiButton><UiButton size="xl" variant="secondary" to="/dashboard">{{ t('send.toOverview') }}</UiButton></div>
    </section>

    <aside v-if="step === 'who' || step === 'amount'" class="so-far" :aria-label="t('send.soFar')">
      <h2>{{ t('send.soFar') }}</h2>
      <dl class="facts">
        <div><dt>{{ t('send.to') }}</dt><dd>{{ step === 'amount' ? ts(targetName) : t('send.notYet') }}</dd></div>
        <div><dt>{{ t('send.amount') }}</dt><dd class="num">{{ cents ? money(cents, source?.currency) : t('send.notYet') }}</dd></div>
        <div><dt>{{ t('send.from') }}</dt><dd>{{ ts(source?.name) }}</dd></div>
        <div><dt>{{ t('send.available') }}</dt><dd class="num">{{ money(available, source?.currency) }}</dd></div>
        <div v-if="cents && cents <= available"><dt>{{ t('send.balanceAfter') }}</dt><dd class="num">{{ money(BigInt(source?.balanceCents ?? 0) - cents, source?.currency) }}</dd></div>
      </dl>
      <p class="small muted">{{ t('demo.note') }}</p>
    </aside>
  </div>
</template>

<style scoped>
.flow { grid-template-columns: minmax(0, 640px) minmax(0, 340px); justify-content: start; align-items: start; }
.flow > header { grid-column: 1; }
.flow > .panel { grid-column: 1; }
.so-far { grid-column: 2; grid-row: 1 / span 2; margin-top: 52px; padding: 16px 20px; border: 1px solid var(--line); background: var(--surface); }
.so-far .facts { margin: 6px 0; font-size: var(--t-14); }
.steps { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); margin-top: 14px; border: 1px solid var(--line-strong); background: var(--surface); font-size: var(--t-14); font-weight: 600; }
.steps li + li { border-left: 1px solid var(--line-strong); }
.steps li > * { display: flex; align-items: center; gap: 8px; width: 100%; min-height: 44px; padding: 0 12px; }
.steps li:not(.on, .past) { color: var(--ink-2); }
.steps .n { font-family: var(--display); font-weight: 700; }
.steps .on { background: var(--ink); color: var(--ground); }
.steps button:hover { background: var(--fill); }
.steps svg { color: var(--brand-ink); }
.fresh { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 16px; margin-top: 12px; padding: 10px 12px; background: var(--fill); font-size: var(--t-14); }
.person { display: flex; align-items: center; gap: 12px; width: calc(100% + 20px); min-height: 54px; margin-inline: -10px; padding: 7px 10px; }
.person:hover { background: var(--ground); }
li + li > .person { border-top: 1px solid var(--line); }
.new { margin-top: 12px; }
.disc { display: grid; place-items: center; width: 40px; height: 40px; background: var(--brand); color: var(--on-brand); }
.text { display: grid; flex: 1; min-width: 0; }
.go { color: var(--ink-3); }
.typed { padding: 12px 0 20px; border-bottom: 1px solid var(--line); }
.list-name { margin: 20px 0 4px; font-size: var(--t-15); letter-spacing: 0; }
.target { display: flex; align-items: center; gap: 12px; padding: 12px; background: var(--ground); }
.big { display: flex; min-width: 0; align-items: baseline; gap: 10px; padding: 6px 16px; border: 1px solid var(--line-strong); }
.big:focus-within { border-color: var(--brand); box-shadow: 0 0 0 1px var(--brand); }
.big.bad { border-color: var(--alert); }
.big input { flex: 1; width: 100%; min-width: 0; height: 60px; padding: 0; border: 0; background: none; font-family: var(--display); font-size: 2rem; font-weight: 700; letter-spacing: -0.05em; }
.big input:focus { outline: none; }
.big input::placeholder { color: var(--ink-3); }
.big span { color: var(--ink-2); font-size: var(--t-20); font-weight: 500; }
.sum { padding: 6px 0; font-size: 2.125rem; }
.wrap { white-space: normal; }
.done { padding-top: 24px; }
.tick { display: grid; place-items: center; width: 48px; height: 48px; background: var(--brand); color: var(--on-brand); }
.proof { width: 100%; padding: 16px 18px; background: var(--ground); }
.ends { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; width: 100%; }
@media (max-width: 1200px) { .flow { grid-template-columns: minmax(0, 640px); } .so-far { display: none; } }
@media (max-width: 480px) { .ends { grid-template-columns: minmax(0, 1fr); } .sum, .big input { font-size: 1.625rem; } .steps li > * { gap: 6px; padding-inline: 8px; } }
</style>
