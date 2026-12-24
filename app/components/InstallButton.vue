<!-- Installs the site as an app where the browser allows it; hidden everywhere else. -->
<script setup lang="ts">
interface InstallEvent extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }

const { t } = useI18n()
const event = shallowRef<InstallEvent | null>(null)

function keep(raw: Event) {
  raw.preventDefault()
  event.value = raw as InstallEvent
}
const drop = () => { event.value = null }

async function install() {
  await event.value?.prompt()
  drop()
}

onMounted(() => {
  window.addEventListener('beforeinstallprompt', keep)
  window.addEventListener('appinstalled', drop)
})
onBeforeUnmount(() => {
  window.removeEventListener('beforeinstallprompt', keep)
  window.removeEventListener('appinstalled', drop)
})
</script>

<template>
  <UiButton v-if="event" variant="secondary" icon="download" @click="install">{{ t('pwa.install') }}</UiButton>
</template>
