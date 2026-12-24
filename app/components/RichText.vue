<!-- One line of text with links written as [words](page or address) and `code`. -->
<script setup lang="ts">
import { SITE_PAGES, type SitePageKey } from '~~/shared/site'
import { NuxtLink } from '#components'

const props = defineProps<{ text: string }>()
const { link } = useI18n()

const parts = computed(() =>
  props.text.split(/(\[[^\]]+\]\([^)]+\)|`[^`]+`|\*\*[^*]+\*\*)/).filter(Boolean).map((part) => {
    const found = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
    if (found) {
      const target = found[2]!
      const inside = target in SITE_PAGES

      return { kind: inside ? 'page' : 'out', text: found[1]!, to: inside ? link(target as SitePageKey) : target }
    }
    if (part.startsWith('`')) return { kind: 'code', text: part.slice(1, -1), to: '' }
    if (part.startsWith('**')) return { kind: 'strong', text: part.slice(2, -2), to: '' }

    return { kind: 'text', text: part, to: '' }
  }),
)
</script>

<template><template v-for="(part, index) in parts" :key="index"><NuxtLink v-if="part.kind === 'page'" :to="part.to">{{ part.text }}</NuxtLink><a v-else-if="part.kind === 'out'" :href="part.to" target="_blank" rel="noopener">{{ part.text }}</a><code v-else-if="part.kind === 'code'">{{ part.text }}</code><strong v-else-if="part.kind === 'strong'">{{ part.text }}</strong><template v-else>{{ part.text }}</template></template></template>
