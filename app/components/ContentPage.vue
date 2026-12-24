<!-- Layout of an article or tool page: breadcrumb, heading, the tool, the text, questions and what to read next. -->
<script setup lang="ts">
import type { SitePageKey } from '~~/shared/site'

const props = defineProps<{ page: SitePageKey; tool?: boolean }>()
const { t, locale, link } = useI18n()
const { enter, entering } = useDemoEntry()
const content = await loadContent(props.page, locale.value)
usePublicSeo(props.page, content, { app: props.tool })

const slug = (text: string) => text.toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const headings = content.blocks.flatMap((block) => ('h2' in block ? [{ id: slug(block.h2), text: block.h2 }] : []))
</script>

<template>
  <article class="wrap">
    <header class="intro">
      <nav :aria-label="t('site.crumbs')" class="crumbs"><NuxtLink :to="link('home')">NeoBank</NuxtLink><AppIcon name="chevron-right" :size="14" /><span aria-current="page">{{ t(`site.${page}` as never) }}</span></nav>
      <h1>{{ content.h1 }}</h1>
      <p class="lead"><RichText :text="content.lead" /></p>
    </header>

    <div v-if="$slots.default" class="tool"><slot /></div>

    <div class="body" :class="{ plain: headings.length < 3 }">
      <nav v-if="headings.length > 2" class="toc" :aria-label="t('site.onPage')">
        <p class="strong">{{ t('site.onPage') }}</p>
        <ul><li v-for="heading in headings" :key="heading.id"><a :href="`#${heading.id}`">{{ heading.text }}</a></li><li v-if="content.faq.length"><a href="#faq">{{ t('site.questions') }}</a></li></ul>
      </nav>

      <div class="prose">
        <template v-for="(block, index) in content.blocks" :key="index">
          <h2 v-if="'h2' in block" :id="slug(block.h2)">{{ block.h2 }}</h2>
          <h3 v-else-if="'h3' in block">{{ block.h3 }}</h3>
          <p v-else-if="'p' in block"><RichText :text="block.p" /></p>
          <ul v-else-if="'ul' in block" class="dots"><li v-for="item in block.ul" :key="item"><RichText :text="item" /></li></ul>
          <ol v-else-if="'ol' in block" class="steps"><li v-for="item in block.ol" :key="item"><RichText :text="item" /></li></ol>
          <p v-else-if="'note' in block" class="note"><AppIcon name="info" :size="20" /><span><RichText :text="block.note" /></span></p>
          <pre v-else-if="'code' in block" tabindex="0"><code>{{ block.code }}</code></pre>
          <figure v-else-if="'shot' in block"><ProductShot :name="block.shot" :alt="block.alt" :width="1120" :height="840" /><figcaption v-if="block.caption">{{ block.caption }}</figcaption></figure>
          <div v-else-if="'table' in block" class="table-scroll" tabindex="0" role="region" :aria-label="block.table.caption">
            <table class="table">
              <caption>{{ block.table.caption }}</caption>
              <thead><tr><th v-for="(cell, at) in block.table.head" :key="at" scope="col" :class="{ right: block.table.numeric?.includes(at) }">{{ cell }}</th></tr></thead>
              <tbody><tr v-for="(row, line) in block.table.rows" :key="line"><template v-for="(cell, at) in row" :key="at"><th v-if="!at" scope="row"><RichText :text="cell" /></th><td v-else :class="{ right: block.table.numeric?.includes(at), num: block.table.numeric?.includes(at) }"><RichText :text="cell" /></td></template></tr></tbody>
            </table>
          </div>
        </template>

        <section v-if="content.faq.length" aria-labelledby="faq"><h2 id="faq">{{ t('site.questions') }}</h2><FaqList :items="content.faq" /></section>

        <aside v-if="content.action" class="act"><div><h2>{{ content.action.title }}</h2><p>{{ content.action.text }}</p></div><UiButton v-if="content.action.to" size="xl" :to="content.action.to">{{ content.action.button }}</UiButton><UiButton v-else size="xl" :loading="entering === 'customer'" @click="enter('customer')">{{ content.action.button }}</UiButton></aside>
      </div>
    </div>

    <section class="next" aria-labelledby="next"><h2 id="next">{{ t('site.next') }}</h2>
      <ul><li v-for="key in content.related" :key="key"><NuxtLink :to="link(key)"><span class="strong">{{ t(`site.${key}` as never) }}</span><span class="muted">{{ t(`site.${key}Text` as never) }}</span></NuxtLink></li></ul>
    </section>
  </article>
</template>

<style scoped>
.wrap { max-width: 1200px; margin: 0 auto; padding: 20px 24px 80px; }
.intro { max-width: 780px; }
.crumbs { display: flex; align-items: center; gap: 6px; min-height: 44px; color: var(--ink-2); font-size: var(--t-14); }
.crumbs a { display: inline-flex; align-items: center; min-height: 44px; color: inherit; }
h1 { margin-top: 12px; font-size: clamp(2rem, 1.3rem + 2.6vw, 3rem); font-weight: 600; letter-spacing: -0.035em; line-height: 1.08; }
.lead { margin-top: 16px; color: var(--ink-2); font-size: 1.1875rem; line-height: 1.5; }
.tool { margin-top: 32px; }
.body { display: grid; grid-template-columns: minmax(0, 720px) 240px; justify-content: space-between; gap: 64px; margin-top: 24px; }
.toc { position: sticky; top: 100px; order: 2; align-self: start; margin-top: 44px; font-size: var(--t-14); }
.toc a { display: block; padding: 6px 0; color: var(--ink-2); line-height: 1.35; }
.prose { min-width: 0; font-size: 1.0625rem; line-height: 1.65; }
.prose h2 { margin: 44px 0 12px; font-size: var(--t-24); letter-spacing: -0.02em; scroll-margin-top: 88px; }
.prose h3 { margin: 28px 0 8px; font-size: 1.1875rem; }
.prose p, .prose ul, .prose ol, .prose pre, .prose figure, .prose .table-scroll { margin: 14px 0; }
.prose :deep(a) { text-decoration: underline; text-decoration-color: color-mix(in srgb, currentcolor 35%, transparent); text-underline-offset: 3px; }
.dots li { position: relative; padding-left: 22px; }
.dots li::before { position: absolute; top: 0.72em; left: 4px; width: 6px; height: 6px; border-radius: 50%; background: var(--brand); content: ''; }
.steps { padding-left: 24px; list-style: decimal; }
.steps li::marker { color: var(--brand-ink); font-weight: 600; }
.dots li + li, .steps li + li { margin-top: 8px; }
.note { display: flex; gap: 12px; padding: 14px 16px; border-radius: var(--r-tile); background: var(--brand-tint); font-size: var(--t-15); line-height: 1.5; }
.note svg { margin-top: 1px; color: var(--brand-ink); }
.prose :deep(code) { font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; font-size: 0.875em; }
.prose :not(pre) > :deep(code) { padding: 2px 5px; border-radius: 5px; background: var(--fill); }
pre { padding: 16px 18px; overflow-x: auto; border-radius: var(--r-tile); background: var(--ground); line-height: 1.55; }
caption { padding-bottom: 8px; color: var(--ink-2); font-size: var(--t-14); text-align: left; }
.table { font-size: var(--t-15); line-height: 1.45; }
figcaption { margin-top: 8px; color: var(--ink-2); font-size: var(--t-14); }
.act { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px 32px; margin-top: 48px; padding: 24px; border-radius: 20px; background: var(--brand-tint); }
.act h2 { margin: 0; font-size: var(--t-20); }
.act p { max-width: 42ch; margin: 4px 0 0; font-size: var(--t-15); line-height: 1.45; }
.next { margin-top: 64px; padding-top: 32px; border-top: 1px solid var(--line); }
.next h2 { font-size: var(--t-20); }
.next ul { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 8px; margin: 12px -14px 0; }
.next a { display: grid; gap: 2px; padding: 14px; border-radius: var(--r-tile); color: var(--ink); text-decoration: none; }
.next a:hover { background: var(--ground); }
.next .muted { font-size: var(--t-14); }
@media (max-width: 1000px) { .body { grid-template-columns: minmax(0, 720px); } .toc { display: none; } }
@media (max-width: 480px) { .wrap { padding: 8px 16px 56px; } .lead { font-size: var(--t-17); } .prose { font-size: 1rem; } .prose h2 { font-size: 1.375rem; } .table { font-size: var(--t-14); } .table :is(th, td) { padding-right: 8px; white-space: normal; } .table :is(th, td):last-child { padding-right: 0; } .table .right { white-space: nowrap; } .table thead .right { white-space: normal; } }
</style>
