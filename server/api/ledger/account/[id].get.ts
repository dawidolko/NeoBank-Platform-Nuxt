/* An account balance proved against its entries. */
import { requireUser } from '../../../utils/auth'
import { requireUuidParam } from '../../../utils/validation'
import { serializeBigInt } from '../../../utils/serialize'
import { withDomainErrors } from '../../../utils/http'
import { viewAccount } from '../../../services/ledgerView'

export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  const id = requireUuidParam(getRouterParam(event, 'id'), 'Account')

  return serializeBigInt({ account: await withDomainErrors(() => viewAccount(user.id, id)) })
})
