import { requireProfile } from '@/lib/api/guard'
import { handle, methodNotAllowed, ok } from '@/lib/api/response'
import { walletSummary } from '@/lib/server/wallet'

export const dynamic = 'force-dynamic'

// The buyer's spend-only wallet: balance, totals and the account number to
// top up by bank transfer (null until they ask for one).
export const GET = handle(async (request) => {
  const { user, profile } = await requireProfile(request, { roles: ['buyer'] })
  return ok(await walletSummary(user.uid, profile), 'Wallet loaded')
})

export { methodNotAllowed as POST, methodNotAllowed as PUT, methodNotAllowed as PATCH, methodNotAllowed as DELETE }
