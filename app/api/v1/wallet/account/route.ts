import { requireProfile } from '@/lib/api/guard'
import { ApiError, handle, methodNotAllowed, ok } from '@/lib/api/response'
import { allowAttempt } from '@/lib/admin/rate-limit'
import { paystackEmail } from '@/lib/server/payments'
import { ensureFundingAccount } from '@/lib/server/wallet'

export const dynamic = 'force-dynamic'

// "Get my account number": creates the buyer's Paystack account number for
// wallet top-ups (once; later calls return the same one). Money transferred
// to it is added to the wallet automatically.
export const POST = handle(async (request) => {
  const { user, profile } = await requireProfile(request, { roles: ['buyer'] })
  if (!profile.walletAccount && !(await allowAttempt(`wallet-account:${user.uid}`, 5, 60))) {
    throw new ApiError('rate_limited', 'Too many tries. Try again in an hour.')
  }
  const account = await ensureFundingAccount(user.uid, profile, paystackEmail(user.uid, profile.email || user.email))
  return ok(account, 'Your wallet account number')
})

export { methodNotAllowed as GET, methodNotAllowed as PUT, methodNotAllowed as PATCH, methodNotAllowed as DELETE }
