<!-- Home page: what NeoBank is, a transfer running through it, and the app itself in pictures. -->
<script setup lang="ts">
import { CARD_DESIGNS, type CardDesign } from '~~/shared/cardDesigns'
import type { PageContent } from '~~/shared/pageContent'

interface HomeContent extends PageContent {
  second: string
  enterAs: string
  overview: { title: string; text: string; alt: string }
  cards: { title: string; text: string }
  spending: { title: string; text: string; alt: string }
  phone: { title: string; text: string; alts: [string, string, string] }
  tools: { title: string; text: string }
  build: { title: string; text: string; rows: Array<[string, string]>; link: string }
}

definePageMeta({ layout: 'site' })
const { t, locale, link } = useI18n()
const { enter, entering } = useDemoEntry()
const text = await loadContent<HomeContent>('home', locale.value)
usePublicSeo('home', text, { app: true })
const design = ref<CardDesign>('coral')
const tools = ['iban', 'account', 'budget', 'elixir'] as const
</script>

<template>
  <div class="home">
    <section class="hero">
      <h1>{{ text.h1 }}</h1>
      <p class="lead">{{ text.lead }}</p>
      <div class="actions">
        <UiButton size="xl" :loading="entering === 'customer'" @click="enter('customer')">{{ t('site.open') }}</UiButton>
        <UiButton size="xl" variant="secondary" :loading="entering === 'admin'" @click="enter('admin')">{{ text.second }}</UiButton>
      </div>
      <p class="small muted">{{ text.enterAs }}</p>
      <TransferDemo class="run" />
    </section>

    <section class="part">
      <header class="say"><h2>{{ text.overview.title }}</h2><p>{{ text.overview.text }}</p></header>
      <ProductShot name="overview" :alt="text.overview.alt" :width="1440" :height="900" />
    </section>

    <section class="part two">
      <header class="say"><h2>{{ text.cards.title }}</h2><p>{{ text.cards.text }}</p>
        <div class="swatches" role="radiogroup" :aria-label="t('cards.design')">
          <button v-for="name in CARD_DESIGNS" :key="name" type="button" role="radio" :aria-checked="design === name" :aria-label="t(`design.${name}`)" :class="{ on: design === name }" @click="design = name"><BankCard mini :design="name" /></button>
        </div>
      </header>
      <BankCard :design="design" last4="4291" holder="Anna Kowalska" :kind="t('cards.debit')" expiry="11/27" class="large-card" />
    </section>

    <section class="part two flip">
      <header class="say"><h2>{{ text.spending.title }}</h2><p>{{ text.spending.text }}</p></header>
      <ProductShot name="spending" :alt="text.spending.alt" :width="1120" :height="840" />
    </section>

    <section class="part">
      <header class="say"><h2>{{ text.phone.title }}</h2><p>{{ text.phone.text }}</p></header>
      <div class="phones" tabindex="0" role="region" :aria-label="text.phone.title"><ProductShot v-for="(name, index) in ['phone-home', 'phone-send', 'phone-history']" :key="name" phone :name="name" :alt="text.phone.alts[index]!" :width="390" :height="800" /></div>
    </section>

    <section class="part split">
      <header class="say"><h2>{{ text.tools.title }}</h2><p>{{ text.tools.text }}</p></header>
      <ul class="tools"><li v-for="key in tools" :key="key"><NuxtLink :to="link(key)"><span><span class="strong">{{ t(`site.${key}`) }}</span><span class="muted">{{ t(`site.${key}Text`) }}</span></span><AppIcon name="arrow-right" :size="20" /></NuxtLink></li></ul>
    </section>

    <section class="part split">
      <header class="say"><h2>{{ text.build.title }}</h2><p>{{ text.build.text }}</p><NuxtLink :to="link('nuxtPrisma')" class="lone">{{ text.build.link }}</NuxtLink></header>
      <dl class="facts"><div v-for="[name, value] in text.build.rows" :key="name"><dt>{{ name }}</dt><dd>{{ value }}</dd></div></dl>
    </section>

    <section class="part split">
      <header class="say"><h2>{{ t('site.questions') }}</h2></header>
      <FaqList :items="text.faq" />
    </section>
  </div>
</template>

<style scoped>
.home { max-width: 1200px; margin: 0 auto; padding: 0 24px 96px; }
.hero { display: grid; justify-items: center; padding-top: clamp(36px, 6vw, 72px); text-align: center; }
h1 { max-width: 17ch; font-size: clamp(2.25rem, 1.2rem + 4.4vw, 4rem); font-weight: 600; letter-spacing: -0.045em; line-height: 1.02; }
.lead { max-width: 52ch; margin: 20px 0 24px; color: var(--ink-2); font-size: clamp(1.0625rem, 1rem + 0.4vw, 1.25rem); line-height: 1.45; text-wrap: pretty; }
.actions { justify-content: center; margin-bottom: 12px; }
.run { width: 100%; margin-top: clamp(28px, 4vw, 48px); }
.part { margin-top: clamp(72px, 9vw, 128px); }
.say h2 { font-size: clamp(1.625rem, 1.2rem + 1.7vw, 2.5rem); letter-spacing: -0.035em; line-height: 1.12; }
.say p { max-width: 54ch; margin: 12px 0 28px; color: var(--ink-2); font-size: 1.0625rem; line-height: 1.55; }
.two { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); gap: clamp(32px, 6vw, 88px); align-items: center; }
.flip { grid-template-columns: minmax(0, 6fr) minmax(0, 5fr); }
.flip .say { order: 2; }
.large-card { max-width: 500px; margin-inline: auto; border-radius: 24px; }
.swatches { display: grid; grid-template-columns: repeat(6, minmax(0, 64px)); gap: 6px; }
.swatches button { display: grid; place-items: center; width: 100%; height: 52px; border-radius: 12px; }
.swatches button:hover { background: var(--fill); }
.swatches .on { box-shadow: inset 0 0 0 2px var(--brand); background: var(--brand-tint); }
.swatches .bank-card { width: min(48px, 84%); }
.phones { display: grid; grid-template-columns: repeat(3, minmax(0, 300px)); justify-content: center; gap: clamp(16px, 4vw, 56px); padding: clamp(24px, 4vw, 56px); border-radius: 28px; background: var(--ground); }
.split { display: grid; grid-template-columns: minmax(0, 4fr) minmax(0, 7fr); gap: 24px clamp(32px, 6vw, 88px); }
.tools a { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 76px; padding: 12px 0; border-bottom: 1px solid var(--line); color: var(--ink); text-decoration: none; }
.tools a > span { display: grid; }
.tools .strong { font-size: 1.125rem; }
.tools svg { flex-shrink: 0; color: var(--ink-3); transition: transform var(--fast); }
.tools a:hover svg { color: var(--brand-ink); transform: translateX(4px); }
@media (max-width: 860px) { .two, .flip, .split { grid-template-columns: minmax(0, 1fr); gap: 20px; } .flip .say { order: 0; } .say p { margin-bottom: 16px; } }
@media (max-width: 700px) { .phones { grid-template-columns: repeat(3, 72%); justify-content: start; margin-inline: -16px; padding: 24px 16px; overflow-x: auto; border-radius: 0; scroll-snap-type: x mandatory; } .phones > * { scroll-snap-align: center; } }
@media (max-width: 480px) { .home { padding: 0 16px 64px; } .hero .actions { width: 100%; } .hero .actions > * { flex: 1 1 100%; } }
</style>
