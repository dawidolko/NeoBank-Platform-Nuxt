/* Long texts of the public pages: one file per page and language, loaded only when that page is shown. */
import type { PageContent } from '~~/shared/pageContent'
import type { SitePageKey } from '~~/shared/site'

const files = import.meta.glob<{ default: PageContent }>('../content/*.ts')

export async function loadContent<T extends PageContent = PageContent>(key: SitePageKey, locale: string): Promise<T> {
  const file = files[`../content/${key}.${locale}.ts`]
  if (!file) throw createError({ statusCode: 404, fatal: true })

  return (await file()).default as T
}
