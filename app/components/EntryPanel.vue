<!-- Details of the booking that was clicked, beside the page it was clicked on. -->
<script setup lang="ts">
import type { FullEntry } from './EntryDetails.vue'

const { t } = useI18n()
const { entryId } = usePanels()
const route = useRoute()
const entry = ref<FullEntry | null>(null)
const failed = ref(false)

async function load() {
  failed.value = false
  if (!entryId.value) return
  const answer = await $fetch<{ entry: FullEntry }>(`/api/transactions/${entryId.value}` as string).catch(() => null)
  if (answer) entry.value = answer.entry
  else failed.value = true
}

watch(entryId, (id) => {
  if (!id) return
  entry.value = null
  load()
})

/** The lists behind the panel show the category too. */
const changed = () => Promise.all([load(), refreshNuxtData()])

const again = computed(() => {
  const transfer = entry.value?.transfer
  const iban = transfer?.externalIban ?? transfer?.destinationAccount?.iban
  if (!iban || entry.value?.direction !== 'DEBIT' || transfer?.cardId) return ''

  return `/transfer?to=${iban}&title=${encodeURIComponent(transfer!.title)}`
})

watch(() => route.fullPath, () => { entryId.value = null })
</script>

<template>
  <UiDialog :open="Boolean(entryId)" :title="t('entry.panel')" kind="side" @close="entryId = null">
    <FormAlert v-if="failed" :text="t('error.generic')" />
    <EntryDetails v-else-if="entry" :entry="entry" editable @change="changed" />
    <SkeletonRows v-else :rows="6" />
    <template v-if="entry" #footer>
      <UiButton variant="secondary" icon="file" size="xl" :to="`/transactions/${entry.id}`">{{ t('entry.confirmation') }}</UiButton>
      <UiButton v-if="again" size="xl" icon="repeat" :to="again">{{ t('entry.again') }}</UiButton>
    </template>
  </UiDialog>
</template>
