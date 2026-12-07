import { NextResponse } from 'next/server'
import { finalizePayment } from '@/lib/server/payments'
import { validWebhookSignature, type Transaction } from '@/lib/server/paystack'
import { settleRewardTopUp, settleRiderPayout, settleSellerShare } from '@/lib/server/settlement'
import { creditTransferTopUp } from '@/lib/server/wallet'

export const dynamic = 'force-dynamic'

// Paystack calls this for every payment and transfer event. Set it in the
// Paystack dashboard: Settings → API Keys & Webhooks → Webhook URL =
// https://vorapicks.com/api/v1/paystack/webhook
export async function POST(request: Request) {
  const raw = await request.text()
  if (!validWebhookSignature(raw, request.headers.get('x-paystack-signature'))) {
    return NextResponse.json({ success: false, message: 'Invalid signature' }, { status: 401 })
  }
  const event = JSON.parse(raw) as { event: string; data: Record<string, unknown> }
  try {
    if (event.event === 'charge.success' && event.data.channel === 'dedicated_nuban') {
      // A transfer into a buyer's wallet account number.
      await creditTransferTopUp(event.data as unknown as Parameters<typeof creditTransferTopUp>[0])
    } else if (event.event === 'charge.success') {
      await finalizePayment(String(event.data.reference), event.data as unknown as Transaction)
    } else if (['transfer.success', 'transfer.failed', 'transfer.reversed'].includes(event.event)) {
      // Rider pay or a seller's reward top-up (after a completed delivery), or a
      // seller's share of an order paid from a buyer's wallet.
      const reference = String(event.data.reference)
      const outcome = event.event.split('.')[1] as 'success' | 'failed' | 'reversed'
      if (reference.startsWith('vp-reward-')) await settleRewardTopUp(reference, outcome)
      else if (reference.startsWith('vp-sale-')) await settleSellerShare(reference, outcome)
      else await settleRiderPayout(reference, outcome)
    }
  } catch (error) {
    // A non-2xx makes Paystack retry later.
    console.error(`Paystack webhook ${event.event} failed`, error)
    return NextResponse.json({ success: false, message: 'Not processed' }, { status: 500 })
  }
  return NextResponse.json({ success: true, message: 'Received' })
}
