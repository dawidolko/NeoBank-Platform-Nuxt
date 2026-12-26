/* Sitemap built from the list of site pages, with both languages of each. */
import { buildSitemap } from '~~/shared/site'

export default defineEventHandler((event) => {
  setHeader(event, 'content-type', 'application/xml; charset=utf-8')
  setHeader(event, 'cache-control', 'public, max-age=3600')
  return buildSitemap()
})
