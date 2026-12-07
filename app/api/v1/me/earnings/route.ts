import { z } from 'zod'
import { pageQuery, paginate, parseQuery, requireProfile } from '@/lib/api/guard'
import { handle, methodNotAllowed, ok } from '@/lib/api/response'
import { earningsFor } from '@/lib/server/earnings'

export const dynamic = 'force-dynamic'

// GET /me/earnings?status=all|paid|processing|failed: sellers' and riders'
// earnings statement. Totals count only money already sent to their bank.
export const GET = handle(async (request) => {
  const caller = await requireProfile(request, { roles: ['seller', 'rider'] })
  const query = parseQuery(request, pageQuery.extend({ status: z.enum(['all', 'paid', 'processing', 'failed']).default('all') }))
  const { lines, ...summary } = await earningsFor(caller)
  const filtered = lines.filter((l) =>
    query.status === 'all' ? true : query.status === 'processing' ? l.status === 'processing' || l.status === 'pending' : l.status === query.status,
  )
  return ok({ ...summary, ...paginate(filtered, query) }, 'Earnings loaded')
})

export { methodNotAllowed as POST, methodNotAllowed as PUT, methodNotAllowed as PATCH, methodNotAllowed as DELETE }
