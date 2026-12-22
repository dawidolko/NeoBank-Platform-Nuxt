// Which ledger the "Show the ledger" drawer is currently displaying.
export function useLedger() {
  const target = useState<{ kind: 'transfer' | 'account'; id: string } | null>('ledger:target', () => null)

  return {
    target,
    openTransfer: (id: string) => { target.value = { kind: 'transfer', id } },
    openAccount: (id: string) => { target.value = { kind: 'account', id } },
    close: () => { target.value = null },
  }
}
