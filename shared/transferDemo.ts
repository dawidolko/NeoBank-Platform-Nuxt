// The small ledger behind the transfer shown on the public pages: two accounts and the entries between them.
export interface DemoEntry { n: number; account: 'anna' | 'piotr'; cents: number; after: number }
export interface DemoBooks { anna: number; piotr: number; entries: DemoEntry[] }

export const DEMO_OPENING: DemoBooks = { anna: 482_035, piotr: 125_400, entries: [] }

/** Moves money and writes both sides; an impossible amount leaves the books untouched. */
export function bookTransfer(books: DemoBooks, from: 'anna' | 'piotr', cents: number): DemoBooks {
  if (!Number.isInteger(cents) || cents <= 0 || cents > books[from]) return books

  const to = from === 'anna' ? 'piotr' : 'anna'
  const after = { ...books, [from]: books[from] - cents, [to]: books[to] + cents }
  const n = (books.entries.at(-1)?.n ?? 0) + 1

  return {
    ...after,
    entries: [...books.entries, { n, account: from, cents: -cents, after: after[from] }, { n, account: to, cents, after: after[to] }],
  }
}

export const sumOfEntries = (books: DemoBooks) => books.entries.reduce((sum, entry) => sum + entry.cents, 0)
