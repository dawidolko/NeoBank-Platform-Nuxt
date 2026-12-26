/* Picks the language of the first render and loads its messages before anything is drawn. */
import { matchSitePage, pickLocale } from '~~/shared/site'

export default defineNuxtPlugin(async () => {
  const locale = useState('locale', () => {
    const site = matchSitePage(useRequestURL().pathname)
    if (site) return site.locale
    if (useRequestURL().pathname.startsWith('/pl/')) return 'pl'

    return useLocaleCookie().value ?? pickLocale(useRequestHeaders(['accept-language'])['accept-language'])
  })

  await loadLocale(locale.value as 'en' | 'pl')
})
