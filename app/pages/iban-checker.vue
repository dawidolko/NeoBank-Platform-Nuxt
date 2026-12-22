<!-- Free IBAN checker and formatter: runs entirely in the browser. -->
<script setup lang="ts">
import { IBAN_REGISTRY, inspectIban } from '~~/shared/ibanRegistry'

definePageMeta({ layout: 'public' })

const faqs = [
  { q: 'Is my IBAN sent anywhere?', a: 'No. The check runs in your browser; the number never leaves your device.' },
  { q: 'Does a valid IBAN mean the account exists?', a: 'No. The checksum only catches typing mistakes. Whether an account exists and who owns it can only be confirmed by the bank.' },
  { q: 'How does mod-97 work?', a: 'Move the first four characters to the end, replace every letter with a number from 10 for A to 35 for Z, and divide by 97. A well-formed IBAN leaves a remainder of 1.' },
  { q: 'How long is a Polish IBAN?', a: 'A Polish IBAN has 28 characters: PL, two check digits and 24 digits.' },
]

usePublicSeo({
  path: '/iban-checker',
  title: 'IBAN checker and formatter, free | NeoBank',
  description: 'Check and format any IBAN in your browser: country length, mod-97 checksum step by step and the expected check digits. Nothing is sent.',
  image: 'iban',
  crumb: 'IBAN checker',
  faqs,
})

const value = ref('PL61 1090 1014 0000 0712 1981 2874')
const report = computed(() => inspectIban(value.value))
const copied = ref(false)
const countries = Object.entries(IBAN_REGISTRY).sort((a, b) => a[1].name.localeCompare(b[1].name))

async function copy() {
  await navigator.clipboard.writeText(report.value.iban).then(
    () => { copied.value = true; setTimeout(() => { copied.value = false }, 2000) },
    () => useToast().error('Could not copy', 'Your browser blocked clipboard access.'),
  )
}
</script>

<template>
  <div>
    <header class="page-hero vault">
      <div class="container">
        <nav class="crumbs" aria-label="Breadcrumb"><NuxtLink to="/">NeoBank</NuxtLink><span aria-hidden="true">/</span><span>IBAN checker</span></nav>
        <h1>IBAN checker and formatter</h1>
        <p>Paste an account number to check its length and checksum. Everything runs on your device.</p>
      </div>
    </header>

    <div class="container prose">
      <section class="card tool" aria-label="Check an IBAN">
        <label class="field-label" for="iban">IBAN</label>
        <input id="iban" v-model="value" class="input big mono" autocomplete="off" spellcheck="false" autocapitalize="characters">
        <div class="verdict" :class="report.valid ? 'good' : 'bad'" role="status">
          <AppIcon :name="report.valid ? 'check-circle' : 'alert-circle'" :size="22" />
          <span>{{ report.valid ? `Valid ${report.country} IBAN` : report.problem }}</span>
        </div>
        <dl v-if="report.numeric">
          <div><dt>Print format</dt><dd class="mono">{{ report.grouped }}</dd></div>
          <div><dt>Country and length</dt><dd>{{ report.country ?? 'Unknown' }}, {{ report.iban.length }} of {{ report.expectedLength ?? '?' }}</dd></div>
          <div><dt>As a number, first four moved to the end</dt><dd class="mono">{{ report.numeric }}</dd></div>
          <div><dt>Remainder after dividing by 97</dt><dd class="mono">{{ report.remainder }}</dd></div>
          <div v-if="report.expectedCheckDigits && !report.valid"><dt>Check digits that would pass</dt><dd class="mono">{{ report.expectedCheckDigits }}</dd></div>
        </dl>
        <button class="btn btn-secondary" type="button" @click="copy">
          <AppIcon :name="copied ? 'check' : 'copy'" :size="16" /> {{ copied ? 'Copied' : 'Copy without spaces' }}
        </button>
      </section>

      <h2>How the mod-97 check works</h2>
      <ol>
        <li>Check that the length matches the country.</li>
        <li>Move the country code and the two check digits to the end.</li>
        <li>Replace each letter with a number: A is 10, B is 11, up to Z at 35.</li>
        <li>Take the result modulo 97. A valid IBAN gives exactly 1.</li>
      </ol>
      <p>The number is far too large for an ordinary integer, so compute it one digit at a time:</p>
      <pre tabindex="0"><code>let remainder = 0
for (const digit of numeric) {
  remainder = (remainder * 10 + Number(digit)) % 97
}</code></pre>
      <p>This catches every single mistyped character and almost every swap of two neighbours. It does not prove the account exists.</p>

      <h2>IBAN length by country</h2>
      <p>
        Source: <a href="https://www.swift.com/standards/data-standards/iban" rel="noopener">SWIFT IBAN Registry</a>, the official register for ISO 13616.
        The registry changes from time to time, so confirm there before relying on it.
      </p>
      <div class="scroll" tabindex="0" role="region" aria-label="IBAN lengths">
        <table class="table">
          <caption class="visually-hidden">IBAN length by country</caption>
          <thead><tr><th scope="col">Country</th><th scope="col">Code</th><th scope="col" class="align-right">Characters</th></tr></thead>
          <tbody>
            <tr v-for="[code, country] in countries" :key="code"><th scope="row">{{ country.name }}</th><td>{{ code }}</td><td class="align-right money">{{ country.length }}</td></tr>
          </tbody>
        </table>
      </div>

      <h2>Questions</h2>
      <div class="faq">
        <details v-for="faq in faqs" :key="faq.q"><summary>{{ faq.q }}</summary><p>{{ faq.a }}</p></details>
      </div>
      <p>Next: <NuxtLink to="/how-the-ledger-works">see what happens to the money</NuxtLink> after an IBAN is accepted.</p>
    </div>
  </div>
</template>

<style scoped>
.tool { display: flex; flex-direction: column; gap: var(--space-3); align-items: flex-start; }
.big { min-height: 56px; font-size: clamp(1rem, 3.6vw, 1.4rem); }
.verdict { display: flex; gap: var(--space-2); align-items: flex-start; font-weight: var(--weight-semibold); }
.verdict.good { color: var(--success); }
.verdict.bad { color: var(--danger); }
.tool dl { width: 100%; margin: 0; }
.tool dl div { padding: var(--space-2) 0; border-top: 1px solid var(--border); }
.tool dt { font-size: var(--text-xs); color: var(--text-muted); }
.tool dd { margin: 0; overflow-wrap: anywhere; }
.scroll { max-height: 420px; overflow: auto; border: 1px solid var(--border); border-radius: var(--radius); background: var(--surface); }
</style>
