/* Translate domain errors and money parsing into the HTTP shape the forms render. */
import { createError } from 'h3'
import { TransferError } from '../services/transfers'
import { parseAmountToCents, type CurrencyCode } from './money'

export function parseMoney(input: string, currency: CurrencyCode, field = 'amount'): bigint {
  try {
    return parseAmountToCents(input, currency)
  } catch (error) {
    throw createError({
      statusCode: 422,
      statusMessage: 'Validation failed',
      data: { errors: { [field]: (error as Error).message } },
    })
  }
}

export async function withDomainErrors<T>(action: () => Promise<T>): Promise<T> {
  try {
    return await action()
  } catch (error) {
    if (error instanceof TransferError) {
      throw createError({
        statusCode: error.statusCode,
        statusMessage: error.message,
        data: { errors: { form: error.message } },
      })
    }

    throw error
  }
}
