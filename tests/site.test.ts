/* Public pages: addresses, sitemap, and long texts that fit search results and link to pages that exist. */
import { describe, expect, it } from 'vitest'
import type { PageContent } from '../shared/pageContent'
import { LOCALES, SITE_PAGES, buildSitemap, matchSitePage, pickLocale, type SitePageKey } from '../shared/site'

const indexed = (Object.keys(SITE_PAGES) as SitePageKey[]).filter((key) => 'updated' in SITE_PAGES[key])
const read = async (key: string, locale: string) => (await import(`../app/content/${key}.${locale}.ts`)).default as PageContent

describe('addresses', () => {
  it('are unique and found in both languages', () => {
    const paths = Object.values(SITE_PAGES).flatMap((page) => [page.en, page.pl])
    expect(new Set(paths).size).toBe(paths.length)
    expect(matchSitePage('/pl/sprawdz-iban/')).toEqual({ key: 'iban', locale: 'pl' })
    expect(matchSitePage('/dashboard')).toBeNull()
  })

  it('picks the first language we speak', () => {
    expect(pickLocale('de-DE,pl;q=0.8,en;q=0.5')).toBe('pl')
    expect(pickLocale('fr')).toBe('en')
    expect(pickLocale(undefined)).toBe('en')
  })

  it('go to the sitemap in both languages, without sign-in pages', () => {
    const xml = buildSitemap()
    expect(xml.match(/<url>/g)).toHaveLength(indexed.length * 2)
    expect(xml).toContain('hreflang="x-default" href="https://neobank.dawidolko.pl/iban-checker"')
    expect(xml).not.toContain('/login')
  })
})

describe('texts', () => {
  it('have unique titles and descriptions that fit a search result', async () => {
    const seen = new Set<string>()
    for (const key of indexed) {
      for (const locale of LOCALES) {
        const page = await read(key, locale)
        expect(page.title.length, `${key}.${locale} ${page.title}`).toBeLessThan(60)
        expect(page.description.length, `${key}.${locale}`).toBeLessThan(155)
        expect(page.description.length, `${key}.${locale}`).toBeGreaterThan(90)
        for (const text of [page.title, page.description, page.h1]) {
          expect(seen.has(text), text).toBe(false)
          seen.add(text)
        }
        expect(JSON.stringify(page), `${key}.${locale}`).not.toContain('—')
      }
    }
  })

  it('have the same shape in both languages and link only to real pages', async () => {
    for (const key of indexed) {
      const [en, pl] = [await read(key, 'en'), await read(key, 'pl')]
      expect(pl.blocks.map((block) => Object.keys(block)[0]), key).toEqual(en.blocks.map((block) => Object.keys(block)[0]))
      expect(pl.faq.length, key).toBe(en.faq.length)
      for (const page of [en, pl]) {
        for (const [, target] of JSON.stringify(page).matchAll(/\]\(([^)]+)\)/g)) expect(target!.startsWith('https://') || target! in SITE_PAGES, target).toBe(true)
        for (const block of page.blocks) if ('table' in block) for (const row of block.table.rows) expect(row).toHaveLength(block.table.head.length)
      }
    }
  })
})
