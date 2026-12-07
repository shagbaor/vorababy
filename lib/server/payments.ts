import 'server-only'
import { randomBytes } from 'node:crypto'
import { FieldValue, Timestamp } from 'firebase-admin/firestore'
import { ApiError } from '@/lib/api/response'
import { db } from '@/lib/firebase/admin'
import type { OrderDraft } from '@/lib/server/cart'
import { notify } from '@/lib/server/notify'
import { notifyNewOrders, readForPlacement, writeOrders, type PlacementContext } from '@/lib/server/orders'
import { paystack, type Authorization, type Transaction } from '@/lib/server/paystack'
import { checkoutSplit, paySellerShare, refundToBuyer } from '@/lib/server/settlement'
import { creditCardTopUp, loadWallets } from '@/lib/server/wallet'

// Card and bank-transfer payments through Paystack (payments/{reference}).
// Checkout payments are split by Paystack at the point of payment: each
// seller's share goes to their subaccount, the rest is Vorapicks' revenue
// (see settlement.ts). Orders are placed once Paystack confirms the money
// arrived, either by webhook or when the app asks for the payment's status.
// Both paths end in `finalizePayment`, which is safe to run more than once.

// split_share is no longer offered; late payments for it are refunded.
export type PaymentPurpose = 'checkout' | 'card_check' | 'top_up' | 'split_share'
export type PaymentMethod = 'card' | 'bank_transfer' | 'wallet'

export function newReference(prefix: string) {
  return `VP-${prefix}-${Date.now().toString(36)}-${randomBytes(4).toString('hex')}`.toUpperCase()
}

export function paystackEmail(uid: string, email: string | null | undefined) {
  return email && /@/.test(email) ? email : `${uid}@customers.vorapicks.com`
}

type StartInput = {
  uid: string
  email: string
  purpose: PaymentPurpose
  amountKobo: number
  method: PaymentMethod
  savedCardId?: string
  // The Vorapicks Rewards free item this checkout uses; held while it is pending.
  rewardId?: string | null
  // Saved with the payment so it can be completed later.
  checkout?: { drafts: OrderDraft[]; ctx: Omit<PlacementContext, 'paymentMethod' | 'paymentRef'> }
  splitId?: string
}

export async function startPayment(input: StartInput) {
  if (input.purpose === 'split_share') throw new ApiError('conflict', 'This payment type is no longer available')
  const reference = newReference(input.purpose === 'checkout' ? 'ORD' : input.purpose === 'top_up' ? 'TOP' : 'CRD')
  const ref = db().collection('payments').doc(reference)
  const metadata = { uid: input.uid, purpose: input.purpose, reference }
  const splitCode = input.checkout ? await checkoutSplit(input.checkout.drafts, reference, input.amountKobo) : undefined
  await ref.set({
    splitCode: splitCode ?? null,
    uid: input.uid,
    purpose: input.purpose,
    method: input.method,
    amountKobo: input.amountKobo,
    status: 'pending',
    checkout: input.checkout ?? null,
    splitId: input.splitId ?? null,
    rewardId: input.rewardId ?? null,
    orderIds: [],
    createdAt: FieldValue.serverTimestamp(),
  })

  if (input.method === 'bank_transfer') {
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000)
    const charge = await paystack.bankTransfer({ email: input.email, amountKobo: input.amountKobo, reference, metadata, expiresAt, splitCode })
    return {
      status: 'pending' as const,
      reference,
      bankName: charge.bank?.name ?? null,
      accountNumber: charge.account_number ?? null,
      accountName: charge.account_name ?? null,
      amountKobo: input.amountKobo,
      expiresAt: charge.account_expires_at ?? expiresAt.toISOString(),
    }
  }

  if (input.savedCardId) {
    const card = await db().collection('users').doc(input.uid).collection('cards').doc(input.savedCardId).get()
    if (!card.exists) throw new ApiError('validation_failed', 'Card not found', { savedCardId: 'Choose a saved card' })
    const charge = await paystack.chargeAuthorization({ email: input.email, amountKobo: input.amountKobo, reference, authorizationCode: card.get('authorizationCode'), metadata, splitCode })
    if (charge.status === 'success') return { ...(await finalizePayment(reference, charge)), reference }
    if (charge.status === 'failed') {
      await ref.update({ status: 'failed', failureReason: 'Card declined' })
      throw new ApiError('payment_required', 'Your card was declined. Try another card or payment method.')
    }
    return { status: 'pending' as const, reference, authorizationUrl: charge.authorization_url ?? null, accessCode: null }
  }

  const init = await paystack.initialize({ email: input.email, amountKobo: input.amountKobo, reference, metadata, channels: ['card'], splitCode })
  return { status: 'pending' as const, reference, authorizationUrl: init.authorization_url, accessCode: init.access_code }
}

// Pay from the buyer's spend-only wallet: no Paystack charge, so the orders
// are placed at once and each seller's share is sent to their bank by
// transfer (settlement.ts, paySellerShare).
export async function payFromWallet(input: {
  uid: string
  amountKobo: number
  rewardId?: string | null
  checkout: { drafts: OrderDraft[]; ctx: Omit<PlacementContext, 'paymentMethod' | 'paymentRef'> }
}) {
  const reference = newReference('WAL')
  const paymentRef = db().collection('payments').doc(reference)
  const ids = await db().runTransaction(async (t) => {
    const prepared = await readForPlacement(t, input.checkout.drafts)
    const wallets = await loadWallets(t, [input.uid])
    if (prepared.shortages.length) throw new ApiError('conflict', `${prepared.shortages.join(', ')} sold out. Update your cart and try again.`)
    if (wallets.balance(input.uid) < input.amountKobo) {
      throw new ApiError('payment_required', `Your wallet has ₦${(wallets.balance(input.uid) / 100).toLocaleString()}. Add money or pay by card or transfer.`)
    }
    const orderIds = writeOrders(t, prepared, input.checkout.drafts, { ...input.checkout.ctx, paymentMethod: 'wallet', paymentRef: reference, settlement: 'transfer' })
    wallets.apply([{ uid: input.uid, amountKobo: -input.amountKobo, kind: 'order_payment', description: `Order ${orderIds.join(', ')}`, orderId: orderIds[0], reference }])
    const bought = input.checkout.drafts.flatMap((d) => d.lines.map((l) => l.productId))
    t.set(db().collection('carts').doc(input.uid), { items: Object.fromEntries(bought.map((id) => [id, FieldValue.delete()])), promoCode: null }, { merge: true })
    t.set(paymentRef, {
      uid: input.uid,
      purpose: 'checkout',
      method: 'wallet',
      amountKobo: input.amountKobo,
      status: 'success',
      rewardId: input.rewardId ?? null,
      orderIds,
      createdAt: FieldValue.serverTimestamp(),
      completedAt: FieldValue.serverTimestamp(),
    })
    return orderIds
  })
  await notifyNewOrders(ids)
  for (const id of ids) await paySellerShare(id).catch((error) => console.error('Seller share', id, error))
  return { status: 'success' as const, reference, orderIds: ids }
}

function saveCard(uid: string, auth: Authorization | undefined) {
  if (!auth?.reusable || auth.channel !== 'card') return null
  return async () => {
    const cards = db().collection('users').doc(uid).collection('cards')
    const existing = await cards.get()
    await cards.doc(auth.signature).set(
      {
        authorizationCode: auth.authorization_code,
        brand: auth.brand ?? auth.card_type,
        last4: auth.last4,
        expMonth: Number(auth.exp_month),
        expYear: Number(auth.exp_year),
        bank: auth.bank ?? null,
        isDefault: existing.empty || existing.docs.every((d) => d.id === auth.signature && d.get('isDefault')),
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    )
  }
}

// Completes a payment Paystack reports as successful. Idempotent.
export async function finalizePayment(reference: string, tx: Transaction) {
  const ref = db().collection('payments').doc(reference)
  if (tx.status !== 'success') {
    if (['failed', 'abandoned', 'reversed'].includes(tx.status)) await ref.update({ status: 'failed', failureReason: tx.status })
    const current = await ref.get()
    return { status: (current.get('status') as string) ?? 'pending', orderIds: (current.get('orderIds') as string[]) ?? [] }
  }

  let after: (() => Promise<void>) | null = null
  const result = await db().runTransaction(async (t) => {
    const snapshot = await t.get(ref)
    if (!snapshot.exists) throw new ApiError('not_found', 'Payment not found')
    const p = snapshot.data()!
    if (p.status === 'success') return { status: 'success', orderIds: p.orderIds as string[], already: true }
    if (tx.amount < p.amountKobo || tx.currency !== 'NGN') {
      t.update(ref, { status: 'failed', failureReason: `Paid ${tx.amount} ${tx.currency}, expected ${p.amountKobo} NGN` })
      return { status: 'failed', orderIds: [], already: false }
    }

    if (p.purpose === 'checkout') {
      const prepared = await readForPlacement(t, p.checkout.drafts)
      if (prepared.shortages.length) {
        // Sold out while paying: the whole payment goes back to the buyer's card or account.
        t.update(ref, { status: 'refunded', refundReason: 'sold_out', paystack: { channel: tx.channel }, completedAt: FieldValue.serverTimestamp() })
        after = async () => {
          await refundToBuyer(reference)
          await notify(p.uid, 'payment', 'Order not placed', `${prepared.shortages.join(', ')} sold out while you were paying. ₦${(p.amountKobo / 100).toLocaleString()} is being refunded to your ${tx.channel === 'card' ? 'card' : 'account'}.`)
        }
        return { status: 'refunded', orderIds: [], already: false }
      }
      const settlement = tx.split?.split_code || p.splitCode ? 'split' : 'none'
      const ids = writeOrders(t, prepared, p.checkout.drafts, { ...p.checkout.ctx, paymentMethod: p.method, paymentRef: reference, settlement })
      // Bought items leave the cart.
      const bought = p.checkout.drafts.flatMap((d: OrderDraft) => d.lines.map((l) => l.productId))
      t.set(db().collection('carts').doc(p.uid), { items: Object.fromEntries(bought.map((id: string) => [id, FieldValue.delete()])), promoCode: null }, { merge: true })
      t.update(ref, { status: 'success', orderIds: ids, paystack: { channel: tx.channel, splitCode: tx.split?.split_code ?? null }, completedAt: FieldValue.serverTimestamp() })
      after = () => notifyNewOrders(ids)
      return { status: 'success', orderIds: ids, already: false }
    }

    if (p.purpose === 'card_check') {
      // The ₦50 card check is refunded straight away; the card stays saved.
      t.update(ref, { status: 'success', paystack: { channel: tx.channel }, completedAt: FieldValue.serverTimestamp() })
      after = () => refundToBuyer(reference).catch((error) => console.error('Card check refund failed', reference, error))
      return { status: 'success', orderIds: [], already: false }
    }

    if (p.purpose === 'top_up') {
      // Card top-up of a buyer's spend-only wallet.
      const wallets = await loadWallets(t, [p.uid])
      t.update(ref, { status: 'success', paystack: { channel: tx.channel }, completedAt: FieldValue.serverTimestamp() })
      creditCardTopUp(t, wallets, p.uid, p.amountKobo, reference)
      after = () => notify(p.uid, 'payment', 'Wallet topped up', `₦${(p.amountKobo / 100).toLocaleString()} was added to your Vorapicks wallet.`)
      return { status: 'success', orderIds: [], already: false }
    }

    // Split-the-bill shares are no longer offered.
    t.update(ref, { status: 'refunded', refundReason: 'discontinued', paystack: { channel: tx.channel }, completedAt: FieldValue.serverTimestamp() })
    after = () => refundToBuyer(reference).catch((error) => console.error('Refund failed', reference, error))
    return { status: 'refunded', orderIds: [], already: false }
  })

  if (!result.already) {
    const owner = (await ref.get()).get('uid') as string
    await saveCard(owner, tx.authorization)?.()
    if (after) await (after as () => Promise<void>)()
  }
  return { status: result.status, orderIds: result.orderIds }
}

// GET /payments/{reference}: asks Paystack if the webhook hasn't arrived yet.
export async function paymentStatus(uid: string, reference: string) {
  const ref = db().collection('payments').doc(reference)
  const snapshot = await ref.get()
  if (!snapshot.exists || snapshot.get('uid') !== uid) throw new ApiError('not_found', 'Payment not found')
  if (snapshot.get('status') === 'pending') {
    try {
      return { reference, ...(await finalizePayment(reference, await paystack.verify(reference))) }
    } catch (error) {
      if (error instanceof ApiError) throw error
      console.error('Paystack verify failed', error)
    }
  }
  const current = await ref.get()
  return { reference, status: current.get('status') as string, orderIds: (current.get('orderIds') as string[]) ?? [] }
}

export { Timestamp }
