/* Budgets with what has been spent this month. */
import { requireUser } from '../../utils/auth'
import { serializeBigInt } from '../../utils/serialize'
import { listBudgets } from '../../services/budgets'

export default defineEventHandler(async (event) => serializeBigInt({ budgets: await listBudgets(requireUser(event).id) }))
