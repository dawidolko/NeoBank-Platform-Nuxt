/* The card designs a customer can choose from. The drawings live in app/components/BankCard.vue. */
export const CARD_DESIGNS = ['river', 'ink', 'mint', 'grid', 'paper', 'coral'] as const
export type CardDesign = (typeof CARD_DESIGNS)[number]
