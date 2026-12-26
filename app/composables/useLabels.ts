/* Names of enum values from the API in the page's language. */
import type { MessageKey } from '~/locales/en'

export function useLabels() {
  const { t } = useI18n()
  const label = (group: string, value: string) => t(`${group}.${value}` as MessageKey)

  return {
    category: (value: string) => label('category', value),
    status: (value: string) => label('status', value),
    accountType: (value: string) => label('accountType', value),
    transferType: (value: string) => label('transferType', value),
    currencyName: (value: string) => label('currency', value),
  }
}
