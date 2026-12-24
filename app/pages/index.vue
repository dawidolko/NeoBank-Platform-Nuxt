<!--
  Home page: what NeoBank is, a transfer running through it, everyday situations on real photos, and the app in pictures.
  Somebody who is signed in goes to their own screen, everybody else to the shared demo.
-->
<script setup lang="ts">
import { CARD_DESIGNS, type CardDesign } from '~~/shared/cardDesigns'
import type { PageContent } from '~~/shared/pageContent'

interface HomeContent extends PageContent {
  second: string
  enterAs: string
  photo: { alt: string; text: string }
  tiles: { title: string; text: string; open: string; list: Array<{ key: string; to: string; title: string; text: string; alt: string }> }
  overview: { title: string; text: string; alt: string }
  cards: { title: string; text: string }
  spending: { title: string; text: string; alt: string }
  phone: { title: string; text: string; steps: Array<{ title: string; text: string; alt: string }> }
  tools: { title: string; text: string }
  build: { title: string; text: string; rows: Array<[string, string]>; link: string }
}

definePageMeta({ layout: 'site' })
const { t, locale, link } = useI18n()
const { user } = useAuth()
const { enter, entering } = useDemoEntry()
const text = await loadContent<HomeContent>('home', locale.value)
usePublicSeo('home', text, { app: true })
const design = ref<CardDesign>('river')
const tools = ['iban', 'account', 'budget', 'elixir'] as const
const shots = ['phone-send', 'phone-amount', 'phone-check'] as const

const visit = (screen: string) => (user.value ? navigateTo(screen) : enter('customer', screen))
</script>

<template>
  <div class="home">
    <section class="hero">
      <div class="frame">
        <div class="words">
          <h1>{{ text.h1 }}</h1>
          <p class="lead">{{ text.lead }}</p>
          <div class="actions">
            <UiButton size="xl" class="go" :loading="entering === 'customer'" @click="enter('customer')">{{ t('site.open') }}</UiButton>
            <UiButton size="xl" variant="secondary" class="other" :loading="entering === 'admin'" @click="enter('admin')">{{ text.second }}</UiButton>
          </div>
          <p class="small note">{{ text.enterAs }}</p>
        </div>
        <figure class="photo">
          <img src="/photos/coffee.webp" srcset="/photos/coffee-s.webp 720w, /photos/coffee.webp 1140w" sizes="(max-width: 900px) 100vw, 560px" :alt="text.photo.alt" width="1140" height="855" fetchpriority="high">
          <figcaption>{{ text.photo.text }}</figcaption>
        </figure>
      </div>
    </section>
    <div class="frame"><TransferDemo class="run" /></div>

    <section class="part frame">
      <header class="say"><h2>{{ text.tiles.title }}</h2><p>{{ text.tiles.text }}</p></header>
      <ul class="tiles">
        <li v-for="tile in text.tiles.list" :key="tile.key" :class="`at-${tile.key}`">
          <button type="button" :disabled="Boolean(entering)" @click="visit(tile.to)">
            <img :src="`/photos/${tile.key}.webp`" :srcset="`/photos/${tile.key}-s.webp 720w, /photos/${tile.key}.webp 1280w`" :sizes="['exchange', 'goals', 'budgets'].includes(tile.key) ? '(max-width: 700px) 100vw, 740px' : '(max-width: 700px) 50vw, 400px'" :alt="tile.alt" loading="lazy" decoding="async">
            <span class="plate"><span class="name display">{{ tile.title }}</span><span>{{ tile.text }}</span></span>
            <span class="sr-only">{{ text.tiles.open }}</span>
          </button>
        </li>
      </ul>
    </section>

    <section class="part frame">
      <header class="say"><h2>{{ text.overview.title }}</h2><p>{{ text.overview.text }}</p></header>
      <ProductShot name="overview" :alt="text.overview.alt" :width="1440" :height="900" />
    </section>

    <section class="part frame">
      <header class="say"><h2>{{ text.phone.title }}</h2><p>{{ text.phone.text }}</p></header>
      <ol class="steps">
        <li v-for="(item, index) in text.phone.steps" :key="item.title">
          <span class="big display" aria-hidden="true">{{ index + 1 }}</span>
          <div><h3 class="display">{{ item.title }}</h3><p class="muted">{{ item.text }}</p></div>
          <ProductShot phone :name="shots[index]!" :alt="item.alt" :width="390" :height="640" />
        </li>
      </ol>
    </section>

    <section class="cards">
      <div class="frame two">
        <header><h2>{{ text.cards.title }}</h2><p>{{ text.cards.text }}</p>
          <div class="swatches" role="radiogroup" :aria-label="t('cards.design')">
            <button v-for="name in CARD_DESIGNS" :key="name" type="button" role="radio" :aria-checked="design === name" :aria-label="t(`design.${name}`)" :class="{ on: design === name }" @click="design = name"><BankCard mini :design="name" /></button>
          </div>
        </header>
        <BankCard :design="design" last4="4291" holder="Anna Kowalska" :kind="t('cards.debit')" expiry="11/27" class="large-card" />
      </div>
    </section>

    <section class="part frame">
      <header class="say"><h2>{{ text.spending.title }}</h2><p>{{ text.spending.text }}</p></header>
      <ProductShot name="spending" :alt="text.spending.alt" :width="1120" :height="840" />
    </section>

    <section class="part frame split">
      <header><h2>{{ text.tools.title }}</h2><p>{{ text.tools.text }}</p></header>
      <ul class="tools"><li v-for="key in tools" :key="key"><NuxtLink :to="link(key)"><span class="strong">{{ t(`site.${key}`) }}</span><span class="muted">{{ t(`site.${key}Text`) }}</span></NuxtLink></li></ul>
    </section>

    <section class="part frame split">
      <header><h2>{{ text.build.title }}</h2><p>{{ text.build.text }}</p><NuxtLink :to="link('nuxtPrisma')" class="lone">{{ text.build.link }}</NuxtLink></header>
      <dl class="facts"><div v-for="[name, value] in text.build.rows" :key="name"><dt>{{ name }}</dt><dd>{{ value }}</dd></div></dl>
    </section>

    <section class="part frame split last">
      <header><h2>{{ t('site.questions') }}</h2></header>
      <FaqList :items="text.faq" />
    </section>
  </div>
</template>

<style scoped>
.frame { max-width: var(--page); margin-inline: auto; padding-inline: 24px; }
.part { padding-top: clamp(48px, 5.4vw, 76px); }
.last { padding-bottom: clamp(48px, 5.4vw, 76px); }
h2 { font-family: var(--display); font-size: clamp(1.625rem, 1.1rem + 1.9vw, 2.625rem); font-weight: 700; letter-spacing: -0.05em; word-spacing: 0.08em; line-height: 1.04; }

.hero { background: var(--black); color: var(--on-black); }
.hero .frame { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); gap: 32px; }
.words { padding: clamp(40px, 5vw, 72px) 0 132px; }
h1 { font-size: clamp(2rem, 1.05rem + 3.3vw, 3.75rem); letter-spacing: -0.055em; line-height: 1; text-wrap: balance; }
.lead { max-width: 50ch; margin: 24px 0 26px; color: var(--on-black-2); font-size: clamp(1.0625rem, 1rem + 0.3vw, 1.1875rem); line-height: 1.5; }
.go { background: var(--green-on-black); color: var(--on-black); }
.go:hover { background: #007557; }
.other { box-shadow: inset 0 0 0 1px var(--on-black); color: var(--on-black); }
.other:hover { background: var(--on-black); color: var(--black); }
.hero :deep(:focus-visible) { outline-color: var(--on-black); }
.note { margin-top: 14px; color: var(--on-black-2); }
.photo { position: relative; min-height: 100%; }
.photo img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.photo figcaption { position: absolute; right: 0; bottom: 84px; max-width: 26ch; padding: 10px 14px; background: var(--on-black); color: var(--black); font-size: var(--t-14); font-weight: 600; line-height: 1.35; }
.run { position: relative; margin-top: -60px; }

.say { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); gap: 12px 32px; align-items: end; margin-bottom: 28px; }
.say p, .split header p { color: var(--ink-2); font-size: 1.0625rem; line-height: 1.5; }

.tiles { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); grid-auto-rows: 250px; gap: 8px; }
.at-exchange { grid-column: span 6; grid-row: span 2; }
.at-goals { grid-column: span 6; }
.at-split, .at-cards { grid-column: span 3; }
.at-standing { grid-column: span 5; }
.at-budgets { grid-column: span 7; }
.tiles button { position: relative; display: block; width: 100%; height: 100%; overflow: hidden; background: var(--fill); }
.tiles img { width: 100%; height: 100%; object-fit: cover; transition: transform var(--slow) var(--ease); }
.tiles button:hover img { transform: scale(1.03); }
.tiles button:focus-visible { outline-width: 3px; outline-offset: 3px; }
.plate { position: absolute; bottom: 0; left: 0; display: grid; gap: 4px; max-width: calc(100% - 24px); padding: 12px 16px 13px; background: var(--on-black); color: var(--black); font-size: var(--t-14); line-height: 1.35; transition: background-color var(--fast); }
.tiles button:hover .plate { background: var(--green-on-black); color: var(--on-black); }
.plate .name { font-size: 1.1875rem; line-height: 1.1; }
.at-exchange .plate { padding: 18px 22px 20px; font-size: var(--t-15); }
.at-exchange .name { font-size: clamp(1.5rem, 2.6vw, 2.25rem); }
.at-budgets img { object-position: 50% 62%; }

.steps { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px 32px; }
.steps li { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 20px 16px; align-content: start; }
.big { color: var(--surface); font-size: 5.25rem; line-height: 0.86; paint-order: stroke fill; -webkit-text-stroke: 4px var(--ink); }
.steps h3 { font-size: 1.25rem; }
.steps p { margin-top: 6px; line-height: 1.45; }
.steps .shot { grid-column: 1 / -1; }

.cards { margin-top: clamp(48px, 5.4vw, 76px); padding-block: clamp(40px, 5vw, 68px); background: var(--black); color: var(--on-black); }
.two { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); gap: 32px; align-items: center; }
.cards header p { max-width: 50ch; margin: 16px 0 26px; color: var(--on-black-2); font-size: 1.0625rem; line-height: 1.55; }
.swatches { display: grid; grid-template-columns: repeat(6, minmax(0, 72px)); gap: 6px; }
.swatches button { display: grid; place-items: center; width: 100%; height: 56px; }
.swatches button:hover { background: #1c2020; }
.swatches button:focus-visible { outline-color: var(--on-black); }
.swatches .on, .swatches .on:hover { background: var(--on-black); }
.swatches .bank-card { width: min(52px, 84%); }

.split { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 20px 32px; }
.split header p { max-width: 40ch; margin-top: 14px; }
.split .lone { margin-top: 8px; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; }
.tools { border-top: 2px solid var(--ink); }
.tools a { display: grid; grid-template-columns: minmax(0, 4fr) minmax(0, 6fr); gap: 2px 20px; align-items: baseline; padding: 17px 0; border-bottom: 1px solid var(--line); color: var(--ink); text-decoration: none; }
.tools a:hover { background: var(--ink); box-shadow: -14px 0 0 var(--ink), 14px 0 0 var(--ink); color: var(--ground); }
.tools a:hover .muted { color: inherit; }
.tools .strong { font-size: 1.125rem; }
.facts, .last :deep(.faq) { border-top: 2px solid var(--ink); }

@media (max-width: 900px) {
  .hero .frame, .say, .two, .split { grid-template-columns: minmax(0, 1fr); }
  .hero .frame { gap: 0; }
  .words { padding: 32px 0 28px; }
  .photo { min-height: 0; height: 280px; margin-inline: -24px; }
  .steps { grid-template-columns: minmax(0, 1fr); gap: 36px; }
  .steps .shot { max-width: 420px; }
  .tiles { grid-auto-rows: 220px; }
}
@media (max-width: 700px) {
  .tiles { grid-auto-rows: 190px; }
  .at-exchange, .at-goals, .at-standing, .at-budgets { grid-column: 1 / -1; grid-row: auto; }
  .at-split, .at-cards { grid-column: span 6; }
  .at-split .plate, .at-cards .plate { right: 0; max-width: none; padding: 10px 12px; font-size: var(--t-13); }
  .plate .name { font-size: 1rem; }
  .at-exchange .plate { padding: 12px 16px 13px; font-size: var(--t-14); }
  .at-exchange .name { font-size: 1.1875rem; }
  .tools a { grid-template-columns: minmax(0, 1fr); }
}
@media (max-width: 480px) {
  .frame { padding-inline: 16px; }
  .photo { height: 236px; margin-inline: -16px; }
  .hero .actions > * { flex: 1 1 100%; }
  .say { margin-bottom: 20px; }
}
</style>
