// Head tags and structured data for the pages search engines may index.
export const SITE_URL = 'https://neobank.dawidolko.pl'

interface PublicSeo {
  path: string
  title: string
  description: string
  /** Name of the generated 1200x630 picture in public/og, without extension. */
  image?: string
  /** Breadcrumb label; omit on the home page. */
  crumb?: string
  /** Only pass questions whose answers are visible on the page. */
  faqs?: ReadonlyArray<{ q: string; a: string }>
  app?: boolean
}

export function usePublicSeo({ path, title, description, image = 'home', crumb, faqs, app }: PublicSeo) {
  const url = `${SITE_URL}${path}`
  const picture = `${SITE_URL}/og/${image}.jpg`
  const author = { '@type': 'Person', name: 'Dawid Olko', url: 'https://dawidolko.pl' }

  useSeoMeta({
    title,
    description,
    robots: 'index, follow',
    ogTitle: title,
    ogDescription: description,
    ogUrl: url,
    ogType: 'website',
    ogSiteName: 'NeoBank',
    ogImage: picture,
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogImageAlt: title,
    twitterCard: 'summary_large_image',
    twitterTitle: title,
    twitterDescription: description,
    twitterImage: picture,
  })

  const graph: object[] = [
    { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, name: 'NeoBank', url: `${SITE_URL}/`, inLanguage: 'en', author },
    { '@type': 'WebPage', name: title, description, url, inLanguage: 'en', isPartOf: { '@id': `${SITE_URL}/#website` } },
  ]

  if (app) {
    graph.push({
      '@type': 'WebApplication',
      name: 'NeoBank',
      url: `${SITE_URL}/`,
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'Any',
      description: 'A demonstration bank with a double-entry ledger. It holds no real money.',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: 0, priceCurrency: 'PLN' },
      author,
    })
  }

  if (crumb) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'NeoBank', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: crumb, item: url },
      ],
    })
  }

  if (faqs?.length) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: faqs.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    })
  }

  useHead({
    link: [
      { rel: 'canonical', href: url },
      { rel: 'alternate', hreflang: 'en', href: url },
      { rel: 'alternate', hreflang: 'x-default', href: url },
    ],
    script: [{ type: 'application/ld+json', innerHTML: JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }) }],
  })
}
