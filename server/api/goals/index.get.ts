/* The caller's savings goals with their rules. */
import { requireUser } from '../../utils/auth'
import { serializeBigInt } from '../../utils/serialize'
import { listGoals } from '../../services/goals'

export default defineEventHandler(async (event) => serializeBigInt({ goals: await listGoals(requireUser(event).id) }))
