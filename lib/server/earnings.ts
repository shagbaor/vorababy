import 'server-only'
import { toIso, type Caller } from '@/lib/api/guard'
import { db } from '@/lib/firebase/admin'
import { presentPayout } from '@/lib/server/accounts'
import { riderPayLine } from '@/lib/server/rider-pay'

// The Earnings page for sellers and riders: a statement of money already sent
// to their bank, never a balance. Sellers are paid by Paystack's split at the
// moment the buyer pays (plus, for a reward order, Vorapicks' transfer of the
// free item's value). Riders are paid by Vorapicks by transfer after each
// completed delivery.

export type PayoutStatus = 'paid' | 'processing' | 'pending' | 'failed' | 'refunded'

export type PayoutLine = {
  id: string
  kind: 'sale' | 'reward' | 'delivery'
  orderId: string
  title: string
  subtitle: string
  amountKobo: number
  status: PayoutStatus
  // Shown on the detail sheet.
  note: string | null
  grossKobo: number | null
  commissionKobo: number | null
  bonusKobo: number | null
  bankName: string | null
  accountNumberLast4: string | null
  reference: string | null
  at: string | null
}

type Account = { bankName: string; accountNumberLast4: string } | null
type Doc = FirebaseFirestore.QueryDocumentSnapshot

const millis = (v: unknown) => (v as { toMillis?: () => number } | undefined)?.toMillis?.() ?? 0

function sellerLines(orders: Doc[], topUps: Map<string, FirebaseFirestore.DocumentData>, account: Account): PayoutLine[] {
  const lines: PayoutLine[] = []
  for (const d of orders) {
    const o = d.data()
    const orderId = (o.orderNumber as string | undefined) ?? d.id
    const refunded = o.paymentStatus === 'refunded' || o.escrowStatus === 'refunded'
    const legacyHeld = !o.paymentStatus && o.escrowStatus === 'held'
    const topUpKobo = (o.rewardTopUpKobo as number | undefined) ?? 0
    const splitKobo = (o.sellerPayoutKobo as number) - topUpKobo
    const status: PayoutStatus = refunded ? 'refunded' : legacyHeld ? 'processing' : 'paid'
    lines.push({
      id: `sale-${d.id}`,
      kind: 'sale',
      orderId,
      title: `Order ${orderId}`,
      subtitle: `${o.itemCount ?? 0} item${o.itemCount === 1 ? '' : 's'} · ${String(o.buyerName ?? 'Customer').split(' ')[0]}`,
      amountKobo: splitKobo,
      status,
      note: refunded
        ? 'This order was cancelled and the customer was refunded, so this amount was returned through Paystack.'
        : legacyHeld
          ? 'Paid out once the delivery is confirmed (an order from before split payments).'
          : 'Paid to you by Paystack the moment the customer paid. Paystack settles it to your bank on its normal schedule, usually the next working day.',
      grossKobo: o.subtotalKobo ?? null,
      commissionKobo: o.commissionKobo ?? null,
      bonusKobo: null,
      bankName: account?.bankName ?? null,
      accountNumberLast4: account?.accountNumberLast4 ?? null,
      reference: o.paymentRef ?? null,
      at: toIso(o.createdAt),
    })
    if (topUpKobo > 0) {
      const t = o.rewardTopUpRef ? topUps.get(o.rewardTopUpRef) : undefined
      const s = o.rewardTopUpStatus as string | null
      const rStatus: PayoutStatus = s === 'cancelled' || (refunded && s !== 'paid') ? 'refunded' : s === 'paid' ? 'paid' : s === 'processing' ? 'processing' : s === 'failed' || s === 'awaiting_account' ? 'failed' : 'pending'
      lines.push({
        id: `reward-${d.id}`,
        kind: 'reward',
        orderId,
        title: `Order ${orderId} · reward`,
        subtitle: "Customer's reward discount, paid by Vorapicks",
        amountKobo: topUpKobo,
        status: rStatus,
        note:
          rStatus === 'paid'
            ? 'Vorapicks paid you the reward discount the customer used, so you get your full share.'
            : rStatus === 'pending'
              ? 'Vorapicks sends this as soon as the customer has paid.'
              : s === 'awaiting_account'
                ? 'Add your bank account to receive this. We send it automatically once you do.'
                : rStatus === 'failed'
                  ? "The transfer didn't go through. We retry automatically."
                  : rStatus === 'refunded'
                    ? 'The order was cancelled, so this is not due.'
                    : 'On its way to your bank.',
        grossKobo: null,
        commissionKobo: null,
        bonusKobo: null,
        bankName: t?.account?.bankName ?? account?.bankName ?? null,
        accountNumberLast4: t?.account?.accountNumberLast4 ?? account?.accountNumberLast4 ?? null,
        reference: o.rewardTopUpRef ?? null,
        at: toIso(o.rewardTopUpPaidAt ?? o.completedAt ?? o.createdAt),
      })
    }
  }
  return lines
}

function riderLines(orders: Doc[], payouts: Map<string, FirebaseFirestore.DocumentData>, account: Account): PayoutLine[] {
  return orders
    .filter((d) => ['delivered', 'completed'].includes(d.get('status')))
    .map((d) => {
      const o = d.data()
      const line = riderPayLine(d)
      const orderId = (o.orderNumber as string | undefined) ?? d.id
      const p = o.riderPayoutRef ? payouts.get(o.riderPayoutRef) : undefined
      const status = line.status as PayoutStatus
      const area = [o.address?.area, o.address?.city].filter(Boolean).join(', ')
      return {
        id: `delivery-${d.id}`,
        kind: 'delivery' as const,
        orderId,
        title: `Delivery ${orderId}`,
        subtitle: [o.storeName, area].filter(Boolean).join(' → ') || 'Delivery',
        amountKobo: line.amountKobo,
        status,
        note:
          status === 'paid'
            ? 'Vorapicks sent this to your bank after the delivery was completed.'
            : status === 'pending'
              ? 'Paid as soon as the customer confirms the delivery.'
              : o.riderPayoutStatus === 'awaiting_account'
                ? 'Add your bank account to receive this. We send it automatically once you do.'
                : status === 'failed'
                  ? "The transfer didn't go through. We retry automatically."
                  : 'On its way to your bank.',
        grossKobo: null,
        commissionKobo: null,
        bonusKobo: (o.riderBonusKobo as number | undefined) || null,
        bankName: p?.account?.bankName ?? account?.bankName ?? null,
        accountNumberLast4: p?.account?.accountNumberLast4 ?? account?.accountNumberLast4 ?? null,
        reference: o.riderPayoutRef ?? null,
        at: toIso(o.riderPaidAt ?? o.completedAt ?? o.deliveredAt),
      }
    })
}

export async function earningsFor(caller: Caller) {
  const uid = caller.user.uid
  const seller = caller.profile.role === 'seller'
  const account = presentPayout(caller.profile)
  const [orders, transfers] = await Promise.all([
    db().collection('orders').where(seller ? 'storeId' : 'riderId', '==', uid).get(),
    db().collection(seller ? 'sellerTopUps' : 'riderPayouts').where(seller ? 'sellerId' : 'riderId', '==', uid).get(),
  ])
  const byRef = new Map(transfers.docs.map((t) => [t.id, t.data()]))
  const lines = (seller ? sellerLines(orders.docs, byRef, account) : riderLines(orders.docs, byRef, account)).sort((a, b) => (b.at ?? '').localeCompare(a.at ?? ''))

  // Lagos days (UTC+1), weeks starting Monday.
  const now = new Date(Date.now() + 60 * 60 * 1000)
  const startOfDay = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) - 60 * 60 * 1000
  const startOfWeek = startOfDay - ((now.getUTCDay() + 6) % 7) * 86_400_000
  const startOfMonth = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1) - 60 * 60 * 1000
  const paid = lines.filter((l) => l.status === 'paid')
  const since = (from: number) => paid.filter((l) => l.at && Date.parse(l.at) >= from).reduce((n, l) => n + l.amountKobo, 0)
  const sum = (s: PayoutStatus) => lines.filter((l) => l.status === s).reduce((n, l) => n + l.amountKobo, 0)

  return {
    role: seller ? 'seller' : 'rider',
    payoutAccount: account,
    todayKobo: since(startOfDay),
    weekKobo: since(startOfWeek),
    monthKobo: since(startOfMonth),
    allTimeKobo: since(0),
    processingKobo: sum('processing'),
    pendingKobo: sum('pending'),
    failedKobo: sum('failed'),
    counts: {
      all: lines.length,
      paid: paid.length,
      processing: lines.filter((l) => l.status === 'processing' || l.status === 'pending').length,
      failed: lines.filter((l) => l.status === 'failed').length,
    },
    howPaid: seller
      ? 'Paid straight to your bank by Paystack each time a customer pays.'
      : 'Paid straight to your bank by Vorapicks after each completed delivery.',
    lines,
  }
}
