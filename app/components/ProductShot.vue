<!-- A real screenshot of the app in the page's language and theme; the hidden one is never downloaded.
     Phones get their own picture of the same screen, because a shrunk desktop screen cannot be read. -->
<script setup lang="ts">
defineProps<{ name: string; alt: string; width: number; height: number; phone?: boolean }>()
const { locale } = useI18n()
</script>

<template>
  <span class="shot" >
    <picture v-for="theme in ['light', 'dark']" :key="theme" :class="theme">
      <source v-if="!phone" media="(max-width: 600px)" :srcset="`/screens/${name}-${locale}-${theme}-s.webp`" width="390" height="440">
      <img :src="`/screens/${name}-${locale}-${theme}.webp`" :alt="alt" :width="width" :height="height" loading="lazy" decoding="async">
    </picture>
  </span>
</template>

<style scoped>
.shot { display: block; overflow: hidden; border: 1px solid var(--ink); }
picture { display: block; }
img { display: block; width: 100%; height: auto; }
.dark { display: none; }
:root[data-theme='dark'] .dark { display: block; }
:root[data-theme='dark'] .light { display: none; }
@media (prefers-color-scheme: dark) { :root:not([data-theme='light']) .dark { display: block; } :root:not([data-theme='light']) .light { display: none; } }
</style>
