/* Requests the caller received and sent. */
import { requireUser } from '../../utils/auth'
import { serializeBigInt } from '../../utils/serialize'
import { listRequests } from '../../services/paymentRequests'

export default defineEventHandler(async (event) => serializeBigInt(await listRequests(requireUser(event))))
