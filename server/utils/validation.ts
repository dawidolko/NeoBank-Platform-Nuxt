// Zod schemas for every endpoint input.
import { z } from 'zod'
// Imported explicitly rather than relying on Nitro's auto-import: this module
// is also loaded directly by the Vitest suites, which run outside Nitro.
import { createError } from 'h3'
import { CARD_DESIGNS } from '../../shared/cardDesigns'
import { OVERVIEW_BLOCKS } from '../../shared/overview'
import { isValidIban } from './iban'

/** Reject the obvious throwaway passwords while keeping the rule explainable. */
const password = z
  .string()
  .min(10, 'Password must be at least 10 characters')
  .max(128, 'Password is too long')
  .refine((value) => /[a-z]/.test(value), 'Password must contain a lowercase letter')
  .refine((value) => /[A-Z]/.test(value), 'Password must contain an uppercase letter')
  .refine((value) => /\d/.test(value), 'Password must contain a digit')

export const registerSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Enter a valid email address')
    // Reserved for the bank's own records, such as the exchange treasury.
    .refine((value) => !value.endsWith('@neobank.invalid'), 'This address is reserved'),
  password,
  firstName: z.string().trim().min(2, 'First name is too short').max(60),
  lastName: z.string().trim().min(2, 'Last name is too short').max(60),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[\d\s-]{7,20}$/, 'Enter a valid phone number')
    .optional()
    .or(z.literal('').transform(() => undefined)),
})

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
})

export const amountSchema = z
  .string()
  .trim()
  .regex(/^\d+([.,]\d{1,2})?$/, 'Enter an amount like 120.50')

export const transferSchema = z.object({
  sourceAccountId: z.string().uuid('Select an account to send from'),
  destinationIban: z
    .string()
    .trim()
    .transform((value) => value.replace(/\s+/g, '').toUpperCase())
    .refine(isValidIban, 'Recipient IBAN is not valid'),
  amount: amountSchema,
  title: z.string().trim().min(3, 'Add a transfer title').max(140),
  externalName: z.string().trim().max(120).optional(),
})

export const depositSchema = z.object({
  accountId: z.string().uuid(),
  amount: amountSchema,
  title: z.string().trim().min(3).max(140).default('Deposit'),
})

export const profileUpdateSchema = z.object({
  firstName: z.string().trim().min(2, 'First name is too short').max(60),
  lastName: z.string().trim().min(2, 'Last name is too short').max(60),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[\d\s-]{7,20}$/, 'Enter a valid phone number')
    .optional()
    .or(z.literal('').transform(() => undefined)),
})

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password'),
    newPassword: password,
    confirmPassword: z.string().min(1, 'Repeat the new password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })


export const accountRenameSchema = z.object({
  name: z.string().trim().min(2, 'Give the account a name').max(60),
})

export const accountCreateSchema = z.object({
  name: z.string().trim().min(2, 'Give the account a name').max(60),
  type: z.enum(['CHECKING', 'SAVINGS', 'CREDIT']).default('CHECKING'),
  currency: z.enum(['PLN', 'EUR', 'USD', 'GBP']).default('PLN'),
})

export const beneficiarySchema = z.object({
  name: z.string().trim().min(2, 'Enter the recipient name').max(120),
  iban: z
    .string()
    .trim()
    .transform((value) => value.replace(/\s+/g, '').toUpperCase())
    .refine(isValidIban, 'IBAN is not valid'),
  bankName: z.string().trim().max(120).optional(),
})

export const adminUserQuerySchema = z.object({
  search: z.string().trim().max(140).optional(),
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(100).default(20),
})

export const adminTransferQuerySchema = z.object({
  search: z.string().trim().max(140).optional(),
  status: z.enum(['PENDING', 'COMPLETED', 'FAILED', 'REVERSED']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(100).default(25),
})

export const adminAuditQuerySchema = z.object({
  action: z.string().trim().max(80).optional(),
  entityType: z.string().trim().max(40).optional(),
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(100).default(30),
})

/** Path parameters are user input too — validate before they reach Prisma. */
export function requireUuidParam(value: string | undefined, label = 'Resource'): string {
  if (!value || !z.string().uuid().safeParse(value).success) {
    throw createError({ statusCode: 404, statusMessage: `${label} not found` })
  }

  return value
}

export const standingOrderSchema = z.object({
  sourceAccountId: z.string().uuid('Select an account to pay from'),
  destinationIban: z
    .string()
    .trim()
    .transform((value) => value.replace(/\s+/g, '').toUpperCase())
    .refine(isValidIban, 'Recipient IBAN is not valid'),
  recipientName: z.string().trim().min(2, 'Enter the recipient name').max(120),
  title: z.string().trim().min(3, 'Add a reference').max(140),
  amount: amountSchema,
  interval: z.enum(['WEEKLY', 'MONTHLY']).default('MONTHLY'),
  startsOn: z.string().date('Choose a start date'),
})

export const spendingQuerySchema = z.object({
  currency: z.enum(['PLN', 'EUR', 'USD', 'GBP']).optional(),
  days: z.coerce.number().int().min(7).max(365).default(90),
})

export const lowBalanceSchema = z.object({
  /** Null clears the alert. */
  amount: amountSchema.nullable(),
})

/** The filters of the transaction history and of its CSV file. */
export const historyFilterSchema = z.object({
  accountId: z.string().uuid().optional(),
  direction: z.enum(['IN', 'OUT']).optional(),
  category: z
    .enum([
      'GROCERIES', 'TRANSPORT', 'ENTERTAINMENT', 'SHOPPING', 'BILLS', 'HEALTH', 'TRAVEL', 'INCOME', 'TRANSFER', 'OTHER',
    ])
    .optional(),
  type: z.enum(['INTERNAL', 'EXTERNAL', 'DEPOSIT', 'WITHDRAWAL']).optional(),
  status: z.enum(['PENDING', 'COMPLETED', 'FAILED', 'REVERSED']).optional(),
  search: z.string().trim().max(140).optional(),
  /** A second spelling of the same search, for demo titles shown in translation. */
  searchAlt: z.string().trim().max(140).optional(),
  from: z.string().date().optional(),
  to: z.string().date().optional(),
})

export const transactionQuerySchema = historyFilterSchema.extend({
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(100).default(20),
})

/**
 * Parse a payload and translate a Zod failure into an H3 422 whose `data.errors`
 * maps field -> first message, which is the shape the forms render.
 */
export function parseOrThrow<T extends z.ZodTypeAny>(schema: T, payload: unknown): z.infer<T> {
  const result = schema.safeParse(payload)

  if (!result.success) {
    const errors: Record<string, string> = {}

    for (const issue of result.error.issues) {
      const key = issue.path.join('.') || 'form'
      errors[key] ??= issue.message
    }

    throw createError({
      statusCode: 422,
      statusMessage: 'Validation failed',
      data: { errors },
    })
  }

  return result.data
}

const uuid = (message: string) => z.string().uuid(message)
const currencyCode = z.enum(['PLN', 'EUR', 'USD', 'GBP'])
const email = z.string().trim().toLowerCase().email('Enter a valid email address')

export const goalSchema = z.object({
  name: z.string().trim().min(2, 'Name the goal').max(60),
  target: amountSchema,
  currency: currencyCode.default('PLN'),
})

export const ruleSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('ROUND_UP'),
    sourceAccountId: uuid('Select an account'),
    roundTo: z.enum(['1', '5', '10']),
  }),
  z.object({
    kind: z.literal('DEPOSIT_SHARE'),
    sourceAccountId: uuid('Select an account'),
    percent: z.coerce.number().int().min(1, 'From 1 to 50 percent').max(50, 'From 1 to 50 percent'),
  }),
])

export const budgetSchema = z.object({
  category: z.enum(['GROCERIES', 'TRANSPORT', 'ENTERTAINMENT', 'SHOPPING', 'BILLS', 'HEALTH', 'TRAVEL', 'OTHER']),
  currency: currencyCode.default('PLN'),
  limit: amountSchema,
})

export const cardControlsSchema = z.object({
  frozen: z.boolean().optional(),
  onlinePayments: z.boolean().optional(),
  /** Null removes the limit. */
  perPaymentLimit: amountSchema.nullable().optional(),
  dailyLimit: amountSchema.nullable().optional(),
  design: z.enum(CARD_DESIGNS).optional(),
  cancel: z.boolean().optional(),
})

export const virtualCardSchema = z.object({
  accountId: uuid('Select an account'),
  design: z.enum(CARD_DESIGNS).optional(),
})

export const overviewLayoutSchema = z.object({
  order: z.array(z.enum(OVERVIEW_BLOCKS)).max(OVERVIEW_BLOCKS.length),
  hidden: z.array(z.enum(OVERVIEW_BLOCKS)).max(OVERVIEW_BLOCKS.length),
})

/** TRANSFER is set by the ledger alone, so it cannot be chosen by hand. */
export const categoryChangeSchema = z.object({
  category: z.enum([
    'GROCERIES', 'TRANSPORT', 'ENTERTAINMENT', 'SHOPPING', 'BILLS', 'HEALTH', 'TRAVEL', 'INCOME', 'OTHER',
  ]),
})

export const cardPaymentSchema = z.object({
  merchant: z.string().trim().min(2).max(60),
  amount: amountSchema,
  online: z.boolean(),
})

export const exchangeSchema = z.object({
  fromAccountId: uuid('Select the account to sell from'),
  toAccountId: uuid('Select the account to receive into'),
  amount: amountSchema,
})

export const paymentRequestSchema = z.object({
  accountId: uuid('Select the account to be paid into'),
  amount: amountSchema,
  title: z.string().trim().min(3, 'Say what it is for').max(140),
  /** One address is a request; several split the amount with you. */
  emails: z.array(email).min(1, 'Add at least one email').max(10, 'Ten people at most'),
  split: z.boolean().default(false),
})

export const requestActionSchema = z.object({
  action: z.enum(['pay', 'decline', 'cancel']),
  accountId: uuid('Select an account to pay from').optional(),
})

export const statementQuerySchema = z
  .object({
    accountId: uuid('Select an account'),
    from: z.string().date(),
    to: z.string().date(),
  })
  .refine((data) => data.from <= data.to, { message: 'The first day is after the last one', path: ['from'] })

export const statementPdfSchema = z.intersection(statementQuerySchema, z.object({ lang: z.enum(['en', 'pl']).default('en') }))
