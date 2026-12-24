// Shape of a public page's text: blocks in order, questions, related pages and a closing invitation.
import type { SitePageKey } from './site'

export type Block =
  | { h2: string }
  | { h3: string }
  | { p: string }
  | { ul: string[] }
  | { ol: string[] }
  | { note: string }
  | { code: string; lang?: string }
  | { table: { caption: string; head: string[]; rows: string[][]; numeric?: number[] } }
  | { shot: string; alt: string; caption?: string }

export interface PageContent {
  title: string
  description: string
  h1: string
  lead: string
  blocks: Block[]
  faq: Array<{ q: string; a: string }>
  related: SitePageKey[]
  /** Text of the closing invitation; the button opens the demo. */
  action?: { title: string; text: string; button: string; to?: string }
}
