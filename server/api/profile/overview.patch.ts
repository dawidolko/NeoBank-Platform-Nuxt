/* Saves the customer's own order of the overview blocks. */
import { prisma } from '../../utils/prisma'
import { requireUser } from '../../utils/auth'
import { overviewLayoutSchema, parseOrThrow } from '../../utils/validation'
import { normalizeLayout } from '../../../shared/overview'

export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  const layout = normalizeLayout(parseOrThrow(overviewLayoutSchema, await readBody(event)))

  await prisma.user.update({ where: { id: user.id }, data: { overviewLayout: { ...layout } } })

  return { layout }
})
