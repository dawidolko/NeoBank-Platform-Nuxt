<!-- Root component: the layout outlet, messages and the update notice. -->
<script setup lang="ts">
const { locale } = useI18n()
useHead({ htmlAttrs: { lang: locale } })
</script>

<template>
  <div>
    <NuxtLoadingIndicator color="var(--brand)" :height="2" />
    <NuxtRouteAnnouncer />
    <NuxtLayout><NuxtPage /></NuxtLayout>
    <ToastHost />
    <UpdateNotice />
  </div>
</template>
