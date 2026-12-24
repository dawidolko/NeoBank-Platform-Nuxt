<!-- A real screenshot of the app in the page's language and theme; the hidden one is never downloaded. -->
<script setup lang="ts">
defineProps<{ name: string; alt: string; width: number; height: number; phone?: boolean }>()
const { locale } = useI18n()
</script>

<template>
  <span class="shot" :class="{ phone }">
    <img v-for="theme in ['light', 'dark']" :key="theme" :class="theme" :src="`/screens/${name}-${locale}-${theme}.webp`" :alt="alt" :width="width" :height="height" loading="lazy" decoding="async">
  </span>
</template>

<style scoped>
.shot { display: block; overflow: hidden; border-radius: 16px; box-shadow: 0 0 0 1px var(--line), var(--shadow-2); }
.phone { border-radius: 26px; }
img { width: 100%; height: auto; }
.dark { display: none; }
:root[data-theme='dark'] .dark { display: block; }
:root[data-theme='dark'] .light { display: none; }
@media (prefers-color-scheme: dark) { :root:not([data-theme='light']) .dark { display: block; } :root:not([data-theme='light']) .light { display: none; } }
</style>
