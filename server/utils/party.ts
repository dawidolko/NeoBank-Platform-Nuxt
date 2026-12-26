/* The two sides of a transfer as a customer may see them: own accounts by name, other people by their name only.
   showParties: Marks sides that belong to the viewer and drops owner ids and the private names of other
   people's accounts. */
interface Side { userId: string; system: boolean; name: string; iban: string; user: { firstName: string; lastName: string } }

export const PARTY = {
  select: { userId: true, system: true, iban: true, name: true, user: { select: { firstName: true, lastName: true } } },
} as const

export function showParties<T extends { transfer: { sourceAccount: Side | null; destinationAccount: Side | null } }>(viewerId: string, entry: T) {
  const side = (account: Side | null) => {
    if (!account) return null
    if (account.system) return { iban: account.iban, own: false, exchange: true }
    const own = account.userId === viewerId

    return { iban: account.iban, own, user: account.user, ...(own ? { name: account.name } : {}) }
  }

  return {
    ...entry,
    transfer: { ...entry.transfer, sourceAccount: side(entry.transfer.sourceAccount), destinationAccount: side(entry.transfer.destinationAccount) },
  }
}
