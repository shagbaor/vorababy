import { requireUser } from '@/lib/api/auth'
import { ApiError, handle, methodNotAllowed, ok } from '@/lib/api/response'
import { adminAuth } from '@/lib/firebase/admin'

export const dynamic = 'force-dynamic'

// Android SMS sign-up fallback. When a phone cannot pass Google's app check,
// the app opens /app-auth/phone, where the person confirms their number with
// the website's SMS sign-in. That page sends its fresh ID token here and gets
// back a custom token for the same account, which the app signs in with.
// Only a phone sign-in from the last 5 minutes is exchanged, and only for the
// same user.
export const POST = handle(async (request) => {
  const user = await requireUser(request)
  const provider = (user.claims.firebase as { sign_in_provider?: string } | undefined)?.sign_in_provider
  if (provider !== 'phone' || !user.phone) throw new ApiError('forbidden', 'Confirm your phone number first')
  if (!user.authTime || Date.now() / 1000 - user.authTime > 5 * 60) throw new ApiError('unauthenticated', 'This sign-in is too old. Start again.')
  const customToken = await adminAuth().createCustomToken(user.uid)
  return ok({ customToken }, 'Signed in')
})

export { methodNotAllowed as GET, methodNotAllowed as PUT, methodNotAllowed as PATCH, methodNotAllowed as DELETE }
