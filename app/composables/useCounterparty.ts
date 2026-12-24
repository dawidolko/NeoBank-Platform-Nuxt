// Names the other side of a transfer the same way on every page.
interface PartyAccount {
  iban?: string
  name?: string
  own?: boolean
  exchange?: boolean
  user?: { firstName: string; lastName: string } | null
}

interface TransferLike {
  type: string
  title?: string
  externalName?: string | null
  externalIban?: string | null
  sourceAccount?: PartyAccount | null
  destinationAccount?: PartyAccount | null
}

/**
 * Resolves "who was the other party" for a transfer.
 *
 * Kept in one place because the customer statement, the dashboard row and the
 * admin ledger previously each had their own version with different fallbacks,
 * so the same transfer showed a different counterparty per screen.
 */
export function useCounterparty() {
  const { t, ts } = useI18n()

  function personName(account?: PartyAccount | null): string | null {
    if (!account?.user) return null

    return `${account.user.firstName} ${account.user.lastName}`
  }

  /** Counterparty as seen from one side of the ledger. */
  function forEntry(transfer: TransferLike, direction: 'DEBIT' | 'CREDIT'): string {
    // Older demo rows name the shop in the title and only the way of paying here.
    if (transfer.externalName) return ts(transfer.externalName === 'Card payment' && transfer.title ? transfer.title : transfer.externalName)

    const other = direction === 'CREDIT' ? transfer.sourceAccount : transfer.destinationAccount
    if (other?.exchange) return t('nav.exchange')
    if (other?.own && other.name) return ts(other.name)
    const named = personName(other)
    if (named) return named
    if (other?.name) return ts(other.name)

    if (transfer.type === 'DEPOSIT') return t('party.incoming')
    if (transfer.type === 'WITHDRAWAL') return t('party.cash')
    if (transfer.type === 'INTERNAL') {
      return direction === 'CREDIT' ? t('party.fromOwn') : t('party.toOwn')
    }

    return t('party.external')
  }

  /** Bank-wide view: label one specific side of the transfer. */
  function forSide(
    account: PartyAccount | null | undefined,
    fallbackName?: string | null,
    fallbackIban?: string | null,
  ): string {
    const named = personName(account)

    if (named) return named
    if (fallbackName) return ts(fallbackName)
    if (fallbackIban) return `•••• ${fallbackIban.slice(-4)}`

    return t('party.external')
  }

  return { forEntry, forSide }
}
