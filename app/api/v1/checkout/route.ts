import { z } from 'zod'
import { parseBody, requireProfile } from '@/lib/api/guard'
import { handle, methodNotAllowed, ok } from '@/lib/api/response'
import { deliverySchema, quoteCheckout } from '@/lib/server/checkout'
import { payFromWallet, paystackEmail, startPayment } from '@/lib/server/payments'

export const dynamic = 'force-dynamic'

// Place order / Pay by card or bank transfer through Paystack, or from the
// buyer's wallet. Returns what
// the app needs to finish paying; Paystack splits the payment between the
// sellers and Vorapicks at the moment it is made.
const schema = deliverySchema.extend({
  paymentMethod: z.enum(['card', 'bank_transfer', 'wallet'], { message: 'Pay by card, bank transfer or wallet' }),
  savedCardId: z.string().max(200).optional(),
})

export const POST = handle(async (request) => {
  const caller = await requireProfile(request, { roles: ['buyer'] })
  const body = await parseBody(request, schema)
  const quote = await quoteCheckout(caller, body)
  const ctx = {
    buyer: { uid: caller.user.uid, name: caller.profile.name, phone: caller.profile.phone || caller.user.phone || '' },
    address: quote.address,
    deliverySlot: body.deliverySlot,
    note: body.note ?? null,
    promoCode: quote.promo.code,
  }

  if (body.paymentMethod === 'wallet') {
    const placed = await payFromWallet({ uid: caller.user.uid, amountKobo: quote.totals.totalKobo, rewardId: quote.rewardId, checkout: { drafts: quote.drafts, ctx } })
    return ok({ ...placed, totalKobo: quote.totals.totalKobo }, 'Order placed', 201)
  }

  const payment = await startPayment({
    uid: caller.user.uid,
    email: paystackEmail(caller.user.uid, caller.profile.email || caller.user.email),
    purpose: 'checkout',
    amountKobo: quote.totals.totalKobo,
    method: body.paymentMethod,
    savedCardId: body.savedCardId,
    rewardId: quote.rewardId,
    checkout: { drafts: quote.drafts, ctx },
  })
  return ok({ ...payment, totalKobo: quote.totals.totalKobo }, payment.status === 'success' ? 'Order placed' : 'Complete the payment', payment.status === 'success' ? 201 : 200)
})

export { methodNotAllowed as GET, methodNotAllowed as PUT, methodNotAllowed as PATCH, methodNotAllowed as DELETE }
