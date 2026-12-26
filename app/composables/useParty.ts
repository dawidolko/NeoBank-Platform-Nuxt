/* How the other side of a booking is shown: its name, and an icon when it is not a person or a shop. */
import type { IconName } from '~/utils/icons'
import type { EntryLike } from '~/components/EntryRow.vue'

export function useParty(entry: () => EntryLike) {
  const { ts } = useI18n()
  const { forEntry } = useCounterparty()

  return computed(() => {
    const { transfer, direction } = entry()
    const other = direction === 'CREDIT' ? transfer.sourceAccount : transfer.destinationAccount
    const own = transfer.type === 'INTERNAL' && other?.own
    const icon: IconName | undefined = own || other?.exchange ? 'repeat' : transfer.type === 'DEPOSIT' && !transfer.externalName ? 'plus' : undefined

    return {
      name: transfer.type === 'DEPOSIT' && !transfer.externalName ? ts(transfer.title) : forEntry(transfer, direction as 'DEBIT' | 'CREDIT'),
      icon,
      person: Boolean(other?.user) && !own && !transfer.externalName,
    }
  })
}
