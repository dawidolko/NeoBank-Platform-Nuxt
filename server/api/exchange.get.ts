/* The demonstration exchange rates. */
import { requireUser } from '../utils/auth'
import { DEMO_RATES } from '../utils/fx'
import { serializeBigInt } from '../utils/serialize'

export default defineEventHandler((event) => {
  requireUser(event)

  return serializeBigInt({ rates: DEMO_RATES })
})
