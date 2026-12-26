/* The caller's cards with today's spending. */
import { requireUser } from '../../utils/auth'
import { serializeBigInt } from '../../utils/serialize'
import { listCards } from '../../services/cards'

export default defineEventHandler(async (event) => serializeBigInt({ cards: await listCards(requireUser(event).id) }))
