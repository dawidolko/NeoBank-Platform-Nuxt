/* The menu of the signed-in app, shared by the sidebar, the phone menu and the search. */
import type { IconName } from '~/utils/icons'

export interface NavLink { to: string; label: string; icon: IconName }

export function useAppNav() {
  const { t } = useI18n()
  const { isAdmin } = useAuth()

  const groups = computed<Array<{ label: string; links: NavLink[] }>>(() => [
    ...(isAdmin.value
      ? [{
          label: t('nav.admin'),
          links: [
            { to: '/admin', label: t('nav.adminHome'), icon: 'shield' },
            { to: '/admin/users', label: t('nav.adminUsers'), icon: 'user' },
            { to: '/admin/transactions', label: t('nav.adminTransfers'), icon: 'book' },
            { to: '/admin/audit', label: t('nav.adminAudit'), icon: 'clock' },
          ] as NavLink[],
        }]
      : []),
    {
      label: t('nav.money'),
      links: [
        { to: '/dashboard', label: t('nav.overview'), icon: 'home' },
        { to: '/accounts', label: t('nav.accounts'), icon: 'wallet' },
        { to: '/cards', label: t('nav.cards'), icon: 'credit-card' },
        { to: '/transactions', label: t('nav.activity'), icon: 'receipt' },
      ],
    },
    {
      label: t('nav.payments'),
      links: [
        { to: '/transfer', label: t('nav.send'), icon: 'send' },
        { to: '/requests', label: t('nav.requests'), icon: 'arrow-down-left' },
        { to: '/standing-orders', label: t('nav.standing'), icon: 'calendar-clock' },
        { to: '/beneficiaries', label: t('nav.recipients'), icon: 'users' },
        { to: '/exchange', label: t('nav.exchange'), icon: 'arrow-left-right' },
      ],
    },
    {
      label: t('nav.planning'),
      links: [
        { to: '/insights', label: t('nav.insights'), icon: 'chart-bar' },
        { to: '/budgets', label: t('nav.budgets'), icon: 'scale' },
        { to: '/goals', label: t('nav.goals'), icon: 'piggy-bank' },
        { to: '/statement', label: t('nav.statement'), icon: 'file' },
      ],
    },
  ])

  const route = useRoute()
  const isActive = (to: string) => route.path === to || (to !== '/admin' && route.path.startsWith(`${to}/`))

  return { groups, isActive }
}
