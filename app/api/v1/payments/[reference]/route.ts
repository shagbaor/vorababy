import { requireProfile } from '@/lib/api/guard'
import { handle, methodNotAllowed, ok } from '@/lib/api/response'
import { paymentStatus } from '@/lib/server/payments'

export const dynamic = 'force-dynamic'

// Processing Payment → Payment Successful / Unsuccessful. Poll every 2 s.
// status: pending | success | failed | refunded (sold out while paying: refunded through Paystack)
export const GET = handle<{ params: Promise<{ reference: string }> }>(async (request, { params }) => {
  const { user } = await requireProfile(request)
  const result = await paymentStatus(user.uid, (await params).reference)
  const messages: Record<string, string> = {
    pending: 'Waiting for payment',
    success: 'Payment successful',
    failed: 'Payment unsuccessful',
    refunded: 'Some items sold out while you were paying, so your payment is being refunded'
  }
  return ok(result, messages[result.status] ?? 'Payment status')
})

export { methodNotAllowed as POST, methodNotAllowed as PUT, methodNotAllowed as PATCH, methodNotAllowed as DELETE }
