/* One-click entry to the shared demo accounts; the server picks the account, no password is kept here. It opens
   on the first screen, or on the one that was asked for. */
const DEMO_ROLES = {
  customer: { role: 'CUSTOMER', target: '/dashboard' },
  admin: { role: 'ADMIN', target: '/admin' },
} as const

export function useDemoEntry() {
  const { enterDemo } = useAuth()
  const { t } = useI18n()
  const toast = useToast()
  const entering = useState<keyof typeof DEMO_ROLES | null>('demo:entering', () => null)

  async function enter(who: keyof typeof DEMO_ROLES, screen?: string) {
    if (entering.value) return
    entering.value = who

    try {
      const { role, target } = DEMO_ROLES[who]
      await enterDemo(role)
      await navigateTo(screen ?? target)
    } catch (error) {
      toast.error(t('demo.failed'), extractApiError(error, t('error.generic')).message)
    } finally {
      entering.value = null
    }
  }

  return { enter, entering }
}
