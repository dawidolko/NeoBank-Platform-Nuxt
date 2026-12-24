// One-click sign-in with the demo accounts that are published on the public pages.
export const DEMO_ACCOUNTS = {
  customer: { email: 'anna.kowalska@example.com', password: 'Customer12345!', target: '/dashboard' },
  admin: { email: 'admin@neobank.dev', password: 'Admin12345!', target: '/admin' },
} as const

export function useDemoEntry() {
  const { login } = useAuth()
  const { t } = useI18n()
  const toast = useToast()
  const entering = useState<keyof typeof DEMO_ACCOUNTS | null>('demo:entering', () => null)

  async function enter(role: keyof typeof DEMO_ACCOUNTS) {
    if (entering.value) return
    entering.value = role

    try {
      const account = DEMO_ACCOUNTS[role]
      await login(account.email, account.password)
      await navigateTo(account.target)
    } catch (error) {
      toast.error(t('demo.failed'), extractApiError(error, t('error.generic')).message)
    } finally {
      entering.value = null
    }
  }

  return { enter, entering }
}
