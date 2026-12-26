/* Head tags and structured data for the pages search engines may index. */
import { LOCALES, SITE_PAGES, SITE_URL, type SitePageKey } from '~~/shared/site'

interface SeoText { title: string; description: string; h1: string; faq?: ReadonlyArray<{ q: string; a: string }> }

const plain = (text: string) => text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[`*]/g, '')

export function usePublicSeo(page: SitePageKey, text: SeoText, options: { app?: boolean } = {}) {
  const { locale, t } = useI18n()
  const { title, description } = text
  const lang = locale.value
  const url = `${SITE_URL}${SITE_PAGES[page][lang]}`
  const picture = `${SITE_URL}/og/${page}-${lang}.jpg`
  const indexed = 'updated' in SITE_PAGES[page]

  useSeoMeta({
    title,
    description,
    robots: indexed ? 'index, follow, max-image-preview:large' : 'noindex, follow',
    ogTitle: title,
    ogDescription: description,
    ogUrl: url,
    ogType: 'website',
    ogSiteName: 'NeoBank',
    ogLocale: lang === 'pl' ? 'pl_PL' : 'en_GB',
    ogLocaleAlternate: [lang === 'pl' ? 'en_GB' : 'pl_PL'],
    ...(indexed
      ? { ogImage: picture, ogImageWidth: 1200, ogImageHeight: 630, ogImageAlt: text.h1, twitterCard: 'summary_large_image' as const, twitterImage: picture }
      : {}),
  })

  const site = `${SITE_URL}/#website`
  const author = { '@type': 'Person', '@id': 'https://dawidolko.pl/#person', name: 'Dawid Olko', url: 'https://dawidolko.pl' }
  const graph: object[] = [
    { '@type': 'WebSite', '@id': site, name: 'NeoBank', url: `${SITE_URL}/`, inLanguage: [...LOCALES], author },
    {
      '@type': 'WebPage', '@id': url, name: title, description, url, inLanguage: lang, isPartOf: { '@id': site }, primaryImageOfPage: picture,
      ...(indexed ? { dateModified: (SITE_PAGES[page] as { updated: string }).updated } : {}),
    },
  ]

  if (options.app) {
    graph.push({
      '@type': 'WebApplication', name: page === 'home' ? 'NeoBank' : text.h1, url, applicationCategory: 'FinanceApplication', operatingSystem: 'Any', inLanguage: lang,
      browserRequirements: 'JavaScript', description, isAccessibleForFree: true, offers: { '@type': 'Offer', price: 0, priceCurrency: 'PLN' }, author,
    })
  }
  if (page !== 'home') {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'NeoBank', item: `${SITE_URL}${SITE_PAGES.home[lang]}` },
        { '@type': 'ListItem', position: 2, name: t(`site.${page}` as never), item: url },
      ],
    })
  }
  if (text.faq?.length) {
    graph.push({ '@type': 'FAQPage', mainEntity: text.faq.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: plain(a) } })) })
  }

  useHead({
    link: [
      { rel: 'canonical', href: url },
      ...(indexed
        ? [...LOCALES.map((code) => ({ rel: 'alternate' as const, hreflang: code as string, href: `${SITE_URL}${SITE_PAGES[page][code]}` })), { rel: 'alternate' as const, hreflang: 'x-default', href: `${SITE_URL}${SITE_PAGES[page].en}` }]
        : []),
    ],
    script: indexed ? [{ type: 'application/ld+json', innerHTML: JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c') }] : [],
  })
}
