/* The ledger entries behind one transfer. */
import { requireUser } from '../../../utils/auth'
import { requireUuidParam } from '../../../utils/validation'
import { serializeBigInt } from '../../../utils/serialize'
import { withDomainErrors } from '../../../utils/http'
import { viewTransfer } from '../../../services/ledgerView'

export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  const id = requireUuidParam(getRouterParam(event, 'id'), 'Transaction')

  return serializeBigInt({ transfers: await withDomainErrors(() => viewTransfer(user, id)) })
})
