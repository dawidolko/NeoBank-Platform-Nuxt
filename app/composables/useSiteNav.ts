/* Groups of the public site's menu, shared by the header, the phone menu and the footer. */
import type { SitePageKey } from '~~/shared/site'

export function useSiteNav() {
  const { t, link } = useI18n()
  const entry = (key: SitePageKey) => ({ key, to: link(key), label: t(`site.${key}` as never), text: t(`site.${key}Text` as never) })

  return computed(() => [
    { id: 'product', label: t('site.product'), links: (['features', 'ledger', 'security'] as const).map(entry) },
    { id: 'tools', label: t('site.tools'), links: (['iban', 'account', 'budget', 'elixir'] as const).map(entry) },
    { id: 'guides', label: t('site.guides'), links: (['bookkeeping', 'nuxtPrisma'] as const).map(entry) },
  ])
}
