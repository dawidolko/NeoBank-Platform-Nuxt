// Interface language: the current locale, its messages and the matching page addresses.
import { SITE_PAGES, matchSitePage, type Locale, type SitePageKey } from '~~/shared/site'
import type { MessageKey } from '~/locales/en'
import { translateServerText } from '~~/shared/serverText'

type Messages = Record<MessageKey, string>
type Params = Record<string, string | number>

export const LOCALE_COOKIE = 'neobank-lang'

/* Language files are constants, so sharing them between requests on the server is safe. */
const loaded: Partial<Record<Locale, Messages>> = {}
const loaders: Record<Locale, () => Promise<{ default: Messages }>> = {
  en: () => import('~/locales/en'),
  pl: () => import('~/locales/pl'),
}

export async function loadLocale(locale: Locale) {
  loaded[locale] ??= (await loaders[locale]()).default
}

export const useLocaleCookie = () =>
  useCookie<Locale | null>(LOCALE_COOKIE, { maxAge: 31_536_000, sameSite: 'lax', path: '/' })

export function useI18n() {
  const locale = useState<Locale>('locale', () => 'en')

  function t(key: MessageKey, params: Params = {}): string {
    const text = loaded[locale.value]?.[key] ?? key

    return text.replace(/\{(\w+)\}/g, (whole, name: string) => String(params[name] ?? whole))
  }

  /** Plural forms are written "one|other" in English and "one|few|many" in Polish. */
  function tn(key: MessageKey, count: number, params: Params = {}): string {
    const forms = t(key, { n: count, ...params }).split('|')
    const rule = new Intl.PluralRules(locale.value).select(count)
    const index = rule === 'one' ? 0 : rule === 'few' ? 1 : forms.length - 1

    return forms[index] ?? forms[0]!
  }

  /** Text that comes from the API or the database in English. */
  const ts = (text: string | null | undefined) => translateServerText(text ?? '', locale.value)

  const link = (key: SitePageKey) => SITE_PAGES[key][locale.value]

  /** Same page in the other language. The full load keeps the panel script and the head in step. */
  function switchLocale(next: Locale) {
    useLocaleCookie().value = next
    const page = matchSitePage(window.location.pathname)
    const target = page ? SITE_PAGES[page.key][next] : window.location.pathname

    nextTick(() => {
      if (target === window.location.pathname) window.location.reload()
      else window.location.assign(target + window.location.search)
    })
  }

  return { locale, t, tn, ts, link, switchLocale }
}
