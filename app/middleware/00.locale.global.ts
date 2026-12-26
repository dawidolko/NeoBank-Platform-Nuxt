/* Keeps the language in step with the address: site pages have one per language, the app follows the last one
   seen. */
import { matchSitePage } from '~~/shared/site'

export default defineNuxtRouteMiddleware(async (to) => {
  const site = matchSitePage(to.path)
  if (!site) return

  const { locale } = useI18n()
  await loadLocale(site.locale)
  locale.value = site.locale

  if (import.meta.client) useLocaleCookie().value = site.locale
})
