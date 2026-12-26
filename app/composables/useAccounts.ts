/* The customer's accounts, and the same list as options of an account picker. */
export interface BankAccount {
  id: string
  name: string
  iban: string
  type: string
  status: string
  currency: string
  balanceCents: string
  overdraftCents: string
  lowBalanceCents: string | null
  createdAt: string
}

export async function useAccounts() {
  const { ts } = useI18n()
  const { money, maskIban } = useFormat()
  const { data, refresh, pending, error } = await useFetch<{ accounts: BankAccount[] }>('/api/accounts' as string, { headers: useApiHeaders() })

  const accounts = computed(() => data.value?.accounts ?? [])
  const active = computed(() => accounts.value.filter((account) => account.status === 'ACTIVE'))
  const toOptions = (list: BankAccount[]) =>
    list.map((account) => ({ value: account.id, label: ts(account.name), hint: maskIban(account.iban), detail: money(account.balanceCents, account.currency) }))

  return { accounts, active, options: computed(() => toOptions(active.value)), toOptions, refresh, pending, error }
}
