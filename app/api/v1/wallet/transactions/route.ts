import { requireProfile } from '@/lib/api/guard'
import { handle, methodNotAllowed, ok } from '@/lib/api/response'
import { walletTransactions } from '@/lib/server/wallet'

export const dynamic = 'force-dynamic'

// Wallet history, newest first: top-ups, order payments and refunds.
export const GET = handle(async (request) => {
  const { user } = await requireProfile(request, { roles: ['buyer'] })
  const limit = Math.min(Math.max(Number(new URL(request.url).searchParams.get('limit')) || 50, 1), 100)
  const items = await walletTransactions(user.uid, limit)
  return ok({ items, nextCursor: null }, `${items.length} transaction${items.length === 1 ? '' : 's'}`)
})

export { methodNotAllowed as POST, methodNotAllowed as PUT, methodNotAllowed as PATCH, methodNotAllowed as DELETE }
