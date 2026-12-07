import 'server-only'
import { FieldValue, Timestamp, type Transaction } from 'firebase-admin/firestore'
import { ApiError } from '@/lib/api/response'
import { toIso } from '@/lib/api/guard'
import { db } from '@/lib/firebase/admin'
import type { OrderDraft, DeliverySlot } from '@/lib/server/cart'
import { HANDOFF_MAX_TRIES, handoffCode } from '@/lib/server/handoff'
import { notify } from '@/lib/server/notify'
import { payRewardTopUp, payRider, refundToBuyer } from '@/lib/server/settlement'
import { announceProgress } from '@/lib/server/rewards'
import { loadWallets } from '@/lib/server/wallet'

// Orders (orders/{orderNumber}): one per store, created only once paid.
//
// status:       placed → confirmed → preparing → ready_for_pickup → out_for_delivery → delivered → completed
//               (cancelled, disputed on the side)
// paymentStatus: paid → refunded (money sent back to the buyer's card or account,
//               or to their wallet if they paid from it)
// Sellers are paid by Paystack's split at the moment of payment, and riders by
// Vorapicks once the delivery is completed (see settlement.ts). Older orders
// may still carry an `escrowStatus` from before.

export const STEPS = [
  { status: 'placed', label: 'Order Placed', detail: 'Your order has been received' },
  { status: 'confirmed', label: 'Order Confirmed', detail: 'Seller confirmed your order' },
  { status: 'preparing', label: 'Being Prepared', detail: 'Seller is preparing your items' },
  { status: 'ready_for_pickup', label: 'Ready for Pickup', detail: 'Order packed and ready' },
  { status: 'out_for_delivery', label: 'Out for Delivery', detail: 'Dispatch rider is on the way' },
  { status: 'delivered', label: 'Delivered', detail: 'Order delivered successfully' },
] as const

export type OrderStatus = (typeof STEPS)[number]['status'] | 'completed' | 'cancelled' | 'disputed'

const ACTIVE = new Set(['placed', 'confirmed', 'preparing', 'ready_for_pickup', 'out_for_delivery', 'delivered', 'disputed'])

export function stepOf(status: OrderStatus) {
  const index = status === 'completed' ? STEPS.length - 1 : STEPS.findIndex((s) => s.status === status)
  return index >= 0 ? { index: index + 1, of: STEPS.length, label: STEPS[index].label } : null
}

export type BuyerInfo = { uid: string; name: string; phone: string }
export type PlacementContext = {
  buyer: BuyerInfo
  address: Record<string, unknown> & { location: { lat: number; lng: number } }
  deliverySlot: DeliverySlot
  note: string | null
  paymentMethod: 'card' | 'bank_transfer' | 'split' | 'wallet'
  paymentRef: string | null
  promoCode: string | null
  splitId?: string
  // 'split' when Paystack split the payment to the sellers' subaccounts;
  // 'transfer' when it was paid from the buyer's wallet and Vorapicks sends
  // each seller's share by transfer (settlement.ts, paySellerShare).
  settlement?: 'split' | 'transfer' | 'none'
}

// Reads needed before placing (Firestore wants all reads first).
export async function readForPlacement(tx: Transaction, drafts: OrderDraft[]) {
  const productIds = [...new Set(drafts.flatMap((d) => d.lines.map((l) => l.productId)))]
  const [products, counter] = await Promise.all([
    productIds.length ? tx.getAll(...productIds.map((id) => db().collection('products').doc(id))) : [],
    tx.get(db().collection('meta').doc('counters')),
  ])
  const stock = new Map(products.map((p) => [p.id, p.exists && ['published', 'custom'].includes(p.get('status')) ? ((p.get('stock') as number) ?? 0) : 0]))
  const shortages = drafts.flatMap((d) => d.lines.filter((l) => (stock.get(l.productId) ?? 0) < l.quantity).map((l) => l.name))
  return { shortages, counter: (counter.get(`orders${new Date().getFullYear()}`) as number | undefined) ?? 0 }
}

// Writes the orders, takes the stock and counts the sale. Returns the order ids.
export function writeOrders(tx: Transaction, prepared: Awaited<ReturnType<typeof readForPlacement>>, drafts: OrderDraft[], ctx: PlacementContext) {
  const year = new Date().getFullYear()
  const now = Timestamp.now()
  let n = prepared.counter
  const ids: string[] = []
  for (const d of drafts) {
    n += 1
    const id = `ORD-${year}-${String(n).padStart(4, '0')}`
    ids.push(id)
    tx.create(db().collection('orders').doc(id), {
      orderNumber: id,
      buyerId: ctx.buyer.uid,
      buyerName: ctx.buyer.name,
      buyerPhone: ctx.buyer.phone,
      storeId: d.storeId,
      storeName: d.storeName,
      storeType: d.storeType,
      storeAddress: d.storeAddress,
      storeLocation: d.storeLocation,
      riderId: null,
      items: d.lines.map((l) => ({ productId: l.productId, name: l.name, unit: l.unit, priceKobo: l.priceKobo, quantity: l.quantity, photoUrl: l.photoUrl })),
      productIds: d.lines.map((l) => l.productId),
      itemCount: d.itemCount,
      subtotalKobo: d.subtotalKobo,
      deliveryFeeKobo: d.deliveryFeeKobo,
      serviceFeeKobo: d.serviceFeeKobo,
      discountKobo: d.discountKobo,
      totalKobo: d.totalKobo,
      commissionKobo: d.commissionKobo,
      sellerPayoutKobo: d.sellerPayoutKobo,
      riderPayKobo: d.riderPayKobo,
      riderBonusKobo: 0,
      platformFeeKobo: d.platformFeeKobo,
      distanceKm: d.distanceKm,
      rewardId: d.rewardId ?? null,
      rewardKobo: d.rewardKobo ?? 0,
      rewardProductId: d.rewardProductId ?? null,
      rewardTopUpKobo: d.rewardTopUpKobo ?? 0,
      rewardTopUpStatus: d.rewardTopUpKobo ? 'due' : null,
      address: ctx.address,
      deliverySlot: ctx.deliverySlot,
      note: ctx.note,
      paymentMethod: ctx.paymentMethod,
      paymentRef: ctx.paymentRef,
      promoCode: ctx.promoCode,
      splitId: ctx.splitId ?? null,
      status: 'placed',
      paymentStatus: 'paid',
      settlement: ctx.settlement ?? 'none',
      sellerShareStatus: ctx.settlement === 'transfer' ? 'due' : null,
      timeline: [{ status: 'placed', at: now }],
      // Fields the admin app reads.
      amount: d.totalKobo / 100,
      flagged: false,
      createdAt: now,
      updatedAt: now,
    })
    for (const l of d.lines) {
      tx.update(db().collection('products').doc(l.productId), { stock: FieldValue.increment(-l.quantity), soldCount: FieldValue.increment(l.quantity) })
    }
    tx.update(db().collection('users').doc(ctx.buyer.uid), { totalOrders: FieldValue.increment(1), activeOrders: FieldValue.increment(1) })
  }
  tx.set(db().collection('meta').doc('counters'), { [`orders${year}`]: n }, { merge: true })
  if (ctx.promoCode) tx.set(db().collection('promoCodes').doc(ctx.promoCode), { usedCount: FieldValue.increment(1) }, { merge: true })
  return ids
}

export async function notifyNewOrders(orderIds: string[]) {
  const orders = await db().getAll(...orderIds.map((id) => db().collection('orders').doc(id)))
  await Promise.all(
    orders.map(async (o) => {
      await notify(o.get('storeId'), 'new_order', 'New order received', `${o.get('buyerName')} · ${o.get('itemCount')} item${o.get('itemCount') === 1 ? '' : 's'}`, { orderId: o.id })
      await notify(o.get('buyerId'), 'order_status', 'Order placed', `${o.id}: payment received. We will let you know when ${o.get('storeName')} confirms it.`, { orderId: o.id })
    }),
  )
}

// Moves an order along, checking who may do it and from which status.
export async function transition(
  orderId: string,
  check: (order: FirebaseFirestore.DocumentData) => void,
  to: OrderStatus,
  extra: Record<string, unknown> = {},
) {
  const ref = db().collection('orders').doc(orderId)
  const order = await db().runTransaction(async (tx) => {
    const snapshot = await tx.get(ref)
    if (!snapshot.exists) throw new ApiError('not_found', 'Order not found')
    const data = snapshot.data()!
    check(data)
    tx.update(ref, { status: to, timeline: FieldValue.arrayUnion({ status: to, at: Timestamp.now() }), updatedAt: FieldValue.serverTimestamp(), ...extra })
    return data
  })
  const step = STEPS.find((s) => s.status === to)
  if (step) await notify(order.buyerId, 'order_status', step.label, `${orderId}: ${step.detail}`, { orderId })
  return order
}

export function requireStatus(order: FirebaseFirestore.DocumentData, allowed: OrderStatus[], message?: string) {
  if (!allowed.includes(order.status)) throw new ApiError('conflict', message ?? `This order is ${String(order.status).replace(/_/g, ' ')}`)
}

// Whether the buyer's money is still with the order (not refunded).
export function isPaid(o: FirebaseFirestore.DocumentData) {
  return o.paymentStatus ? o.paymentStatus === 'paid' : o.escrowStatus === 'held'
}

// Completes a delivered order: the buyer entered the handoff code, the
// delivery was confirmed automatically after a while, or an admin closed it.
// The seller was already paid at checkout; the rider is paid now.
export async function completeOrder(orderId: string, by: { uid: string; role: 'buyer' | 'admin' | 'system' }) {
  const ref = db().collection('orders').doc(orderId)
  const order = await db().runTransaction(async (tx) => {
    const snapshot = await tx.get(ref)
    if (!snapshot.exists) throw new ApiError('not_found', 'Order not found')
    const o = snapshot.data()!
    if (o.status === 'completed') throw new ApiError('conflict', 'This order is already completed')
    if (o.status === 'cancelled') throw new ApiError('conflict', 'This order was cancelled')
    if (by.role === 'buyer') {
      if (o.buyerId !== by.uid) throw new ApiError('not_found', 'Order not found')
      requireStatus(o, ['delivered'], 'You can confirm once the rider marks the order delivered')
    }
    const now = Timestamp.now()
    const platformFeeKobo = o.riderId ? o.platformFeeKobo : o.platformFeeKobo + o.riderPayKobo
    tx.update(ref, {
      status: 'completed',
      completedAt: now,
      completedBy: by.uid,
      // Older orders paid before the Paystack split need their seller paid by hand.
      ...(o.escrowStatus === 'held' ? { escrowStatus: 'closed', sellerPayoutStatus: 'manual', flagged: true, flagReason: 'Older order: pay the seller manually' } : {}),
      timeline: FieldValue.arrayUnion({ status: 'completed', at: now }),
      // The admin app reads these for earnings.
      releasedAt: now,
      platformFee: platformFeeKobo / 100,
      updatedAt: now,
    })
    tx.update(db().collection('users').doc(o.buyerId), { activeOrders: FieldValue.increment(-1) })
    if (o.riderId) tx.update(db().collection('riders').doc(o.riderId), { activeOrderId: null, tripCount: FieldValue.increment(1) })
    return o
  })
  if (order.riderId) await payRider(orderId).catch((error) => console.error('Rider payout', orderId, error))
  if (order.rewardTopUpKobo > 0) await payRewardTopUp(orderId).catch((error) => console.error('Reward top-up', orderId, error))
  await announceProgress(order.buyerId, orderId)
}

// Cancels or refunds an order: the money goes back to the card or account the
// buyer paid with, through Paystack. Stock goes back on the shelf if the
// order never left the shop.
export async function refundOrder(orderId: string, by: { uid: string; role: 'buyer' | 'seller' | 'admin' | 'system' }, reason: string) {
  const ref = db().collection('orders').doc(orderId)
  const order = await db().runTransaction(async (tx) => {
    const snapshot = await tx.get(ref)
    if (!snapshot.exists) throw new ApiError('not_found', 'Order not found')
    const o = snapshot.data()!
    if (!isPaid(o)) throw new ApiError('conflict', 'This order has already been refunded')
    // Wallet orders are refunded to the wallet (read before any write).
    const viaWallet = o.paymentMethod === 'wallet'
    const wallets = viaWallet ? await loadWallets(tx, [o.buyerId]) : null
    const shipped = ['out_for_delivery', 'delivered', 'completed', 'disputed'].includes(o.status)
    if (!shipped) {
      for (const item of o.items as { productId: string; quantity: number }[]) {
        tx.update(db().collection('products').doc(item.productId), { stock: FieldValue.increment(item.quantity), soldCount: FieldValue.increment(-item.quantity) })
      }
    }
    const viaPaystack = Boolean(o.paymentRef) && ['card', 'bank_transfer'].includes(o.paymentMethod)
    const now = Timestamp.now()
    // A wallet order's seller share not yet sent is not sent; one already sent
    // is flagged so the team can settle it with the seller.
    const shareUnsent = ['due', 'failed', 'awaiting_account'].includes(o.sellerShareStatus)
    const shareSent = viaWallet && ['processing', 'paid'].includes(o.sellerShareStatus)
    tx.update(ref, {
      paymentStatus: 'refunded',
      ...(o.escrowStatus ? { escrowStatus: 'refunded' } : {}),
      refundStatus: viaWallet ? 'refunded' : viaPaystack ? 'processing' : 'manual',
      ...(viaWallet || viaPaystack ? {} : { flagged: true, flagReason: 'Refund the buyer manually (older order)' }),
      ...(shareUnsent ? { sellerShareStatus: 'cancelled' } : {}),
      ...(shareSent ? { flagged: true, flagReason: 'Refunded to the buyer\'s wallet after the seller was paid: recover it from the seller' } : {}),
      status: 'cancelled',
      cancelReason: reason,
      cancelledBy: by.role,
      refundedAt: now,
      platformFee: 0,
      timeline: FieldValue.arrayUnion({ status: 'cancelled', at: now }),
      updatedAt: now,
    })
    if (o.status !== 'completed') tx.update(db().collection('users').doc(o.buyerId), { activeOrders: FieldValue.increment(-1) })
    if (o.riderId && o.status !== 'completed') tx.update(db().collection('riders').doc(o.riderId), { activeOrderId: null })
    wallets?.apply([{ uid: o.buyerId, amountKobo: o.totalKobo, kind: 'refund', description: `Refund for ${orderId}`, orderId }])
    return { ...o, viaPaystack, viaWallet } as FirebaseFirestore.DocumentData & { viaPaystack: boolean; viaWallet: boolean }
  })
  if (order.viaPaystack) {
    try {
      await refundToBuyer(order.paymentRef, order.totalKobo)
    } catch (error) {
      console.error('Paystack refund failed', orderId, error)
      await ref.update({ refundStatus: 'failed', flagged: true, flagReason: 'Paystack refund failed: refund the buyer manually' })
    }
  }
  const amount = `₦${(order.totalKobo / 100).toLocaleString()}`
  await notify(
    order.buyerId,
    'order_status',
    'Order cancelled',
    `${orderId}: ${order.viaWallet ? `${amount} is back in your Vorapicks wallet.` : order.viaPaystack ? `${amount} is being refunded to the card or account you paid with.` : `our team will refund ${amount} to you.`} ${reason}`,
    { orderId },
  )
  if (by.role !== 'seller') await notify(order.storeId, 'order_status', 'Order cancelled', `${orderId} was cancelled and refunded. ${reason}`, { orderId })
  if (order.riderId && order.status !== 'completed') await notify(order.riderId, 'order_status', 'Delivery cancelled', `${orderId} was cancelled.`, { orderId })
}

type Viewer = 'buyer' | 'seller' | 'rider'

export function presentOrder(id: string, o: FirebaseFirestore.DocumentData, viewer: Viewer, rider?: FirebaseFirestore.DocumentData | null) {
  const base = {
    id,
    orderNumber: o.orderNumber ?? id,
    status: o.status as OrderStatus,
    step: stepOf(o.status),
    paymentStatus: isPaid(o) ? 'paid' : 'refunded',
    itemCount: o.itemCount,
    items: o.items,
    deliverySlot: o.deliverySlot,
    note: o.note ?? null,
    timeline: (o.timeline ?? []).map((t: { status: string; at: unknown }) => ({ status: t.status, at: toIso(t.at) })),
    createdAt: toIso(o.createdAt),
    deliveredAt: toIso(o.deliveredAt),
    cancelReason: o.cancelReason ?? null,
    store: { id: o.storeId, name: o.storeName, type: o.storeType, address: o.storeAddress, location: o.storeLocation },
    tracking: o.tracking ? { ...o.tracking, updatedAt: toIso(o.tracking.updatedAt) } : null,
  }
  const riderInfo = o.riderId
    ? { id: o.riderId, name: o.riderName ?? null, phone: o.riderPhone ?? null, vehicle: o.riderVehicle ?? null, rating: rider?.rating ?? null }
    : null

  if (viewer === 'buyer') {
    return {
      ...base,
      subtotalKobo: o.subtotalKobo,
      deliveryFeeKobo: o.deliveryFeeKobo,
      serviceFeeKobo: o.serviceFeeKobo,
      discountKobo: o.discountKobo,
      totalKobo: o.totalKobo,
      paymentMethod: o.paymentMethod,
      address: o.address,
      rider: riderInfo,
      canCancel: o.status === 'placed' && isPaid(o),
      canConfirm: ['out_for_delivery', 'delivered'].includes(o.status) && !o.handoffLocked,
      handoffAttemptsLeft: Math.max(0, HANDOFF_MAX_TRIES - ((o.handoffFailedAttempts as number | undefined) ?? 0)),
      handoffLocked: Boolean(o.handoffLocked),
      canReview: ['delivered', 'completed'].includes(o.status) && !o.reviewedAt,
      canReport: ['delivered', 'completed', 'out_for_delivery'].includes(o.status) && !o.disputeId && isPaid(o),
      refundStatus: o.refundStatus ?? null,
      disputeId: o.disputeId ?? null,
    }
  }
  const firstName = String(o.buyerName ?? '').split(' ')[0]
  const area = [o.address?.area, o.address?.city].filter(Boolean).join(', ')
  if (viewer === 'seller') {
    return {
      ...base,
      buyer: { name: o.buyerName, area },
      subtotalKobo: o.subtotalKobo,
      commissionKobo: o.commissionKobo,
      payoutKobo: o.sellerPayoutKobo,
      rider: riderInfo,
      handoffCode: o.riderId ? handoffCode(o.orderNumber ?? id) : null,
      readyAt: toIso(o.readyAt),
      riderAssignedAt: toIso(o.assignedAt),
      riderArrivedAt: toIso(o.riderArrivedAt),
      pickedUpAt: toIso(o.pickedUpAt),
    }
  }
  return {
    ...base,
    buyer: { name: firstName, phone: o.riderId ? o.buyerPhone : null, address: o.address },
    payKobo: o.riderPayKobo,
    bonusKobo: o.riderBonusKobo ?? 0,
    distanceKm: o.distanceKm,
    payoutStatus: o.riderPayoutStatus ?? null,
    handoffCode: handoffCode(o.orderNumber ?? id),
  }
}

export function isActive(status: string) {
  return ACTIVE.has(status)
}
