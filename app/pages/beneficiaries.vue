<!-- Saved recipients: search, send, add and remove. -->
<script setup lang="ts">
import { inspectPolishAccount, toIban } from '~~/shared/polishAccount'

interface Recipient { id: string; name: string; iban: string; bankName: string | null }

const { t, ts } = useI18n()
const { iban: group, maskIban } = useFormat()
const toast = useToast()
useAppTitle(() => t('nav.recipients'))

const { data, error, refresh } = await useFetch<{ beneficiaries: Recipient[] }>('/api/beneficiaries' as string, { headers: useApiHeaders() })
const all = computed(() => data.value?.beneficiaries ?? [])
const search = ref('')
const shown = computed(() => {
  const needle = search.value.trim().toLocaleLowerCase()

  return all.value.filter((recipient) => `${ts(recipient.name)} ${recipient.iban} ${recipient.bankName ?? ''}`.toLocaleLowerCase().includes(needle.replace(/\s/g, '')) || ts(recipient.name).toLocaleLowerCase().includes(needle))
})

const adding = ref(false)
const form = reactive({ name: '', iban: '', bankName: '' })
const { errors, submitting, formError, submit, clear } = useFormErrors()
const bank = computed(() => inspectPolishAccount(form.iban).bank)
function start() {
  clear()
  Object.assign(form, { name: '', iban: '', bankName: '' })
  adding.value = true
}
async function add() {
  const ok = await submit(() => $fetch<unknown>('/api/beneficiaries' as string, { method: 'POST', body: { name: form.name, iban: toIban(form.iban), bankName: form.bankName || bank.value || undefined } }))
  if (!ok) return
  toast.success(t('recipients.saved'), form.name.trim())
  adding.value = false
  await refresh()
}

const removing = ref<Recipient | null>(null)
async function remove() {
  await $fetch<unknown>(`/api/beneficiaries/${removing.value!.id}` as string, { method: 'DELETE' }).then(
    () => toast.success(t('recipients.removed')),
    (failure) => toast.error(t('error.generic'), extractApiError(failure).message),
  )
  removing.value = null
  await refresh()
}
</script>

<template>
  <div class="page">
    <header class="page-head"><h1>{{ t('nav.recipients') }}</h1><UiButton icon="plus" @click="start">{{ t('recipients.add') }}</UiButton></header>
    <FormAlert v-if="error" :text="t('error.generic')" />
    <section class="panel">
      <UiInput v-if="all.length > 3" v-model="search" type="search" icon="search" size="lg" clearable class="search" :placeholder="t('send.search')" :aria-label="t('send.search')" />
      <ul v-if="shown.length" class="list">
        <li v-for="recipient in shown" :key="recipient.id">
          <MerchantMark :name="recipient.name" person :size="44" />
          <span class="text"><span class="strong clip">{{ ts(recipient.name) }}</span><span class="small muted number"><span class="long">{{ group(recipient.iban) }}</span><span class="short">{{ maskIban(recipient.iban) }}</span></span><span v-if="recipient.bankName" class="small muted clip">{{ recipient.bankName }}</span></span>
          <UiButton :to="`/transfer?to=${recipient.iban}`" size="md" variant="secondary">{{ t('nav.sendShort') }}<span class="sr-only">: {{ ts(recipient.name) }}</span></UiButton>
          <UiIconButton icon="trash" size="md" :label="t('recipients.remove', { name: ts(recipient.name) })" @click="removing = recipient" />
        </li>
      </ul>
      <EmptyState v-else-if="all.length" icon="search" :title="t('search.none')" compact />
      <EmptyState v-else icon="users" :title="t('recipients.empty')" :text="t('recipients.emptyText')"><UiButton variant="secondary" @click="start">{{ t('recipients.add') }}</UiButton></EmptyState>
    </section>

    <UiDialog :open="adding" :title="t('recipients.add')" @close="adding = false">
      <form id="recipient" class="form" @submit.prevent="add">
        <FormAlert v-if="formError" :text="formError" />
        <UiField :label="t('send.name')" :error="errors.name"><UiInput v-model="form.name" data-autofocus maxlength="120" autocomplete="off" /></UiField>
        <UiField :label="t('send.number')" :error="errors.iban" :hint="bank ? t('send.bank', { bank }) : t('send.numberHint')"><UiInput v-model="form.iban" numeric autocomplete="off" spellcheck="false" /></UiField>
        <UiField v-if="!bank" :label="t('recipients.bank')" optional :error="errors.bankName"><UiInput v-model="form.bankName" maxlength="120" /></UiField>
      </form>
      <template #footer><UiButton variant="secondary" size="xl" @click="adding = false">{{ t('ui.cancel') }}</UiButton><UiButton type="submit" form="recipient" size="xl" :loading="submitting">{{ t('ui.save') }}</UiButton></template>
    </UiDialog>
    <ConfirmDialog :open="Boolean(removing)" :title="t('recipients.removeAsk')" :description="removing ? ts(removing.name) : ''" :confirm-label="t('ui.remove')" danger @confirm="remove" @cancel="removing = null" />
  </div>
</template>

<style scoped>
.search { max-width: 460px; margin-bottom: 8px; }
.list li { display: flex; align-items: center; gap: 12px; min-height: 76px; padding: 10px 0; }
.list li + li { border-top: 1px solid var(--line); }
.text { display: grid; flex: 1; min-width: 0; }
.short { display: none; }
@media (max-width: 560px) { .long { display: none; } .short { display: inline; } }
.number { font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
</style>
