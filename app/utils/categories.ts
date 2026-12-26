/* Icon of each spending category; the names are in the language files. */
import type { IconName } from './icons'

export const CATEGORY_ICONS: Record<string, IconName> = {
  GROCERIES: 'shopping-cart',
  TRANSPORT: 'car',
  ENTERTAINMENT: 'play',
  SHOPPING: 'shopping-bag',
  BILLS: 'receipt',
  HEALTH: 'heart',
  TRAVEL: 'plane',
  INCOME: 'arrow-down-left',
  TRANSFER: 'arrow-left-right',
  OTHER: 'tag',
}

export const SPENDING_CATEGORIES = ['GROCERIES', 'TRANSPORT', 'ENTERTAINMENT', 'SHOPPING', 'BILLS', 'HEALTH', 'TRAVEL', 'OTHER'] as const
