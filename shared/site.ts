// Every page of the public site in both languages: routes, sitemap, hreflang and menus all read this list.
export const LOCALES = ['en', 'pl'] as const
export type Locale = (typeof LOCALES)[number]

export const SITE_URL = 'https://neobank.dawidolko.pl'

interface SitePage {
  en: string
  pl: string
  /** Day the text last changed; goes to the sitemap. Leave out to keep the page out of search. */
  updated?: string
}

export const SITE_PAGES = {
  home: { en: '/', pl: '/pl', updated: '2026-12-24' },
  features: { en: '/features', pl: '/pl/funkcje', updated: '2026-12-24' },
  security: { en: '/security', pl: '/pl/bezpieczenstwo', updated: '2026-12-24' },
  ledger: { en: '/how-the-ledger-works', pl: '/pl/jak-dziala-ksiega', updated: '2026-12-24' },
  iban: { en: '/iban-checker', pl: '/pl/sprawdz-iban', updated: '2026-12-24' },
  account: { en: '/polish-bank-account-checker', pl: '/pl/sprawdz-numer-konta', updated: '2026-12-24' },
  budget: { en: '/household-budget-planner', pl: '/pl/budzet-domowy', updated: '2026-12-24' },
  elixir: { en: '/guide/elixir-transfer-times', pl: '/pl/poradnik/przelewy-elixir', updated: '2026-12-24' },
  bookkeeping: {
    en: '/guide/double-entry-bookkeeping',
    pl: '/pl/poradnik/podwojny-zapis-ksiegowy',
    updated: '2026-12-24',
  },
  nuxtPrisma: { en: '/guide/nuxt-prisma-example', pl: '/pl/poradnik/nuxt-prisma-przyklad', updated: '2026-12-24' },
  login: { en: '/login', pl: '/pl/logowanie' },
  register: { en: '/register', pl: '/pl/rejestracja' },
} as const satisfies Record<string, SitePage>

export type SitePageKey = keyof typeof SITE_PAGES

const trim = (path: string) => (path.length > 1 ? path.replace(/\/+$/, '') : path)

/** The site page behind a path, or null for a page of the signed-in app. */
export function matchSitePage(path: string): { key: SitePageKey; locale: Locale } | null {
  const wanted = trim(path)

  for (const key of Object.keys(SITE_PAGES) as SitePageKey[]) {
    for (const locale of LOCALES) {
      if (SITE_PAGES[key][locale] === wanted) return { key, locale }
    }
  }

  return null
}

/** First supported language of an Accept-Language header. */
export function pickLocale(header: string | undefined): Locale {
  for (const part of (header ?? '').toLowerCase().split(',')) {
    const code = part.trim().slice(0, 2)
    if ((LOCALES as readonly string[]).includes(code)) return code as Locale
  }

  return 'en'
}

export function buildSitemap(): string {
  const urls = (Object.values(SITE_PAGES) as SitePage[])
    .filter((page) => page.updated)
    .flatMap((page) => LOCALES.map((locale) => ({ page, locale })))
    .map(
      ({ page, locale }) =>
        `  <url>\n    <loc>${SITE_URL}${page[locale]}</loc>\n    <lastmod>${page.updated}</lastmod>\n` +
        [...LOCALES.map((code) => [code, page[code]]), ['x-default', page.en]]
          .map(([code, path]) => `    <xhtml:link rel="alternate" hreflang="${code}" href="${SITE_URL}${path}"/>\n`)
          .join('') +
        '  </url>',
    )

  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
    `${urls.join('\n')}\n</urlset>\n`
  )
}
