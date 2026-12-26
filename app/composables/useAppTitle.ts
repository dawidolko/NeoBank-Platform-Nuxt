/* Browser title of a page inside the bank; none of them belong in a search engine. */
export function useAppTitle(title: () => string) {
  useSeoMeta({ title: () => `${title()} | NeoBank`, robots: 'noindex' })
}
