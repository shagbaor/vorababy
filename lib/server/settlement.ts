import 'server-only'
import { FieldValue } from 'firebase-admin/firestore'
import { ApiError } from '@/lib/api/response'
import { db } from '@/lib/firebase/admin'
import type { OrderDraft } from '@/lib/server/cart'
import { notify } from '@/lib/server/notify'
import { paystack } from '@/lib/server/paystack'
import { getSettings } from '@/lib/server/settings'

// How money moves (agreed with Paystack):
// - Sellers are Paystack subaccounts. At the moment a buyer pays, Paystack
//   splits the payment: each seller's share (items minus commission) goes to
//   that seller's subaccount and is settled to their bank by Paystack. The
//   rest (commission, delivery and service fees) is Vorapicks' revenue.
// - Nothing is held pending delivery. Buyers may keep a spend-only wallet
//   (wallet.ts); when they pay from it there is no Paystack charge to split,
//   so Vorapicks transfers each seller's share to their bank straight away.
// - Riders are independent contractors paid by Vorapicks from its own funds,
//   by bank transfer, once a delivery is completed.
// - Refunds go back to the buyer's card or account through Paystack Refunds.

type PayoutAccount = { bankCode: string; bankName: string; accountNumber: string; accountName: string; recipientCode?: string; subaccountCode?: string }

async function commissionPercent() {
  return Math.round((await getSettings()).commissionRate * 10_000) / 100
}

// Creates or updates the seller's subaccount from their payout account.
export async function syncSellerSubaccount(uid: string, account: PayoutAccount, email?: string | null) {
  const store = await db().collection('stores').doc(uid).get()
  const input = {
    businessName: (store.get('name') as string | undefined) ?? account.accountName,
    bankCode: account.bankCode,
    accountNumber: account.accountNumber,
    percentageCharge: await commissionPercent(),
  }
  if (account.subaccountCode) {
    await paystack.updateSubaccount(account.subaccountCode, input)
    return account.subaccountCode
  }
  const created = await paystack.createSubaccount({ ...input, email, uid })
  return created.subaccount_code
}

// Subaccount codes for the stores in a checkout, creating any that are missing.
async function subaccountsFor(storeIds: string[]) {
  const users = await db().getAll(...storeIds.map((id) => db().collection('users').doc(id)))
  const codes = new Map<string, string>()
  for (const user of users) {
    const account = user.get('payoutAccount') as PayoutAccount | undefined
    const store = await db().collection('stores').doc(user.id).get()
    const name = (store.get('name') as string | undefined) ?? 'This shop'
    if (!account) throw new ApiError('conflict', `${name} cannot take payments yet. Remove it from your cart or try later.`)
    let code = account.subaccountCode
    if (!code) {
      code = await syncSellerSubaccount(user.id, account, user.get('email') as string | undefined)
      await user.ref.update({ 'payoutAccount.subaccountCode': code })
    }
    codes.set(user.id, code)
  }
  return codes
}

// The Paystack split for one checkout payment: each seller gets exactly their
// payout for their order at the point of payment.
export async function checkoutSplit(drafts: OrderDraft[], reference: string, totalKobo: number) {
  const codes = await subaccountsFor([...new Set(drafts.map((d) => d.storeId))])
  const shares = new Map<string, number>()
  // With a reward, part of the seller's share is paid by Vorapicks after delivery.
  for (const d of drafts) shares.set(codes.get(d.storeId)!, (shares.get(codes.get(d.storeId)!) ?? 0) + d.sellerPayoutKobo - (d.rewardTopUpKobo ?? 0))
  const sellerTotal = [...shares.values()].reduce((n, v) => n + v, 0)
  if (sellerTotal > totalKobo) throw new ApiError('validation_failed', 'This promo code cannot be used on this order', { promoCode: 'Not valid for this order' })
  const split = await paystack.createSplit({ name: `Vorapicks ${reference}`, shares: [...shares].map(([subaccount, shareKobo]) => ({ subaccount, shareKobo })) })
  return split.split_code
}

// ---- Rider pay -------------------------------------------------------------
// orders/{id}.riderPayoutStatus: awaiting_account | processing | paid | failed

const MAX_ATTEMPTS = 5

export async function payRider(orderId: string) {
  const ref = db().collection('orders').doc(orderId)
  const claim = await db().runTransaction(async (tx) => {
    const order = await tx.get(ref)
    const o = order.data()
    if (!o?.riderId || o.status !== 'completed') return null
    if (['processing', 'paid'].includes(o.riderPayoutStatus)) return null
    const attempts = ((o.riderPayoutAttempts as number | undefined) ?? 0) + 1
    if (attempts > MAX_ATTEMPTS) return null
    const rider = await tx.get(db().collection('users').doc(o.riderId))
    const account = rider.get('payoutAccount') as PayoutAccount | undefined
    const amountKobo = (o.riderPayKobo as number) + ((o.riderBonusKobo as number | undefined) ?? 0)
    if (!account?.recipientCode) {
      tx.update(ref, { riderPayoutStatus: 'awaiting_account', riderPayoutKobo: amountKobo })
      return null
    }
    const reference = `vp-rider-${orderId.toLowerCase()}-${attempts}`
    tx.update(ref, { riderPayoutStatus: 'processing', riderPayoutAttempts: attempts, riderPayoutRef: reference, riderPayoutKobo: amountKobo })
    tx.set(db().collection('riderPayouts').doc(reference), {
      riderId: o.riderId,
      orderId,
      amountKobo,
      account: { bankName: account.bankName, accountNumberLast4: account.accountNumber.slice(-4) },
      status: 'processing',
      createdAt: FieldValue.serverTimestamp(),
    })
    return { reference, amountKobo, recipientCode: account.recipientCode, riderId: o.riderId as string }
  })
  if (!claim) return
  try {
    await paystack.transfer({ amountKobo: claim.amountKobo, recipientCode: claim.recipientCode, reference: claim.reference, reason: `Vorapicks delivery ${orderId}` })
  } catch (error) {
    console.error('Rider payout failed to start', orderId, error)
    await settleRiderPayout(claim.reference, 'failed')
  }
}

export async function settleRiderPayout(reference: string, outcome: 'success' | 'failed' | 'reversed') {
  const payoutRef = db().collection('riderPayouts').doc(reference)
  const payout = await db().runTransaction(async (tx) => {
    const snapshot = await tx.get(payoutRef)
    if (!snapshot.exists || snapshot.get('status') !== 'processing') return null
    const p = snapshot.data()!
    const paid = outcome === 'success'
    tx.update(payoutRef, { status: paid ? 'paid' : 'failed', settledAt: FieldValue.serverTimestamp() })
    tx.update(db().collection('orders').doc(p.orderId), {
      riderPayoutStatus: paid ? 'paid' : 'failed',
      ...(paid ? { riderPaidAt: FieldValue.serverTimestamp() } : { flagged: true, flagReason: 'Rider payment failed; it will be retried' }),
    })
    return { ...p, paid } as FirebaseFirestore.DocumentData & { paid: boolean }
  })
  if (payout?.paid) {
    await notify(payout.riderId, 'payout', 'Delivery paid', `₦${(payout.amountKobo / 100).toLocaleString()} for ${payout.orderId} was sent to ${payout.account.bankName} ••${payout.account.accountNumberLast4}.`, { orderId: payout.orderId })
  }
}

// Run by the cron: retries failed payouts and pays riders who have since added a bank account.
export async function retryRiderPayouts() {
  const due = await db().collection('orders').where('riderPayoutStatus', 'in', ['failed', 'awaiting_account']).limit(50).get()
  let paid = 0
  for (const d of due.docs) {
    await payRider(d.id).catch((error) => console.error('Rider payout retry', d.id, error))
    paid += 1
  }
  return paid
}

// ---- Reward top-ups --------------------------------------------------------
// When a buyer uses a Vorapicks Rewards free item, they pay less than the
// seller's share, so the Paystack split gives the seller what it can and
// Vorapicks transfers the rest once the order is completed.
// orders/{id}.rewardTopUpStatus: due | awaiting_account | processing | paid | failed

export async function payRewardTopUp(orderId: string) {
  const ref = db().collection('orders').doc(orderId)
  const claim = await db().runTransaction(async (tx) => {
    const o = (await tx.get(ref)).data()
    if (!o || o.status !== 'completed' || !(o.rewardTopUpKobo > 0)) return null
    if (['processing', 'paid'].includes(o.rewardTopUpStatus)) return null
    const attempts = ((o.rewardTopUpAttempts as number | undefined) ?? 0) + 1
    if (attempts > MAX_ATTEMPTS) return null
    const seller = await tx.get(db().collection('users').doc(o.storeId))
    const account = seller.get('payoutAccount') as PayoutAccount | undefined
    if (!account?.recipientCode) {
      tx.update(ref, { rewardTopUpStatus: 'awaiting_account' })
      return null
    }
    const reference = `vp-reward-${orderId.toLowerCase()}-${attempts}`
    tx.update(ref, { rewardTopUpStatus: 'processing', rewardTopUpAttempts: attempts, rewardTopUpRef: reference })
    tx.set(db().collection('sellerTopUps').doc(reference), {
      sellerId: o.storeId,
      orderId,
      amountKobo: o.rewardTopUpKobo,
      account: { bankName: account.bankName, accountNumberLast4: account.accountNumber.slice(-4) },
      status: 'processing',
      createdAt: FieldValue.serverTimestamp(),
    })
    return { reference, amountKobo: o.rewardTopUpKobo as number, recipientCode: account.recipientCode }
  })
  if (!claim) return
  try {
    await paystack.transfer({ amountKobo: claim.amountKobo, recipientCode: claim.recipientCode, reference: claim.reference, reason: `Vorapicks reward ${orderId}` })
  } catch (error) {
    console.error('Reward top-up failed to start', orderId, error)
    await settleRewardTopUp(claim.reference, 'failed')
  }
}

export async function settleRewardTopUp(reference: string, outcome: 'success' | 'failed' | 'reversed') {
  const topUpRef = db().collection('sellerTopUps').doc(reference)
  const done = await db().runTransaction(async (tx) => {
    const snapshot = await tx.get(topUpRef)
    if (!snapshot.exists || snapshot.get('status') !== 'processing') return null
    const t = snapshot.data()!
    const paid = outcome === 'success'
    tx.update(topUpRef, { status: paid ? 'paid' : 'failed', settledAt: FieldValue.serverTimestamp() })
    tx.update(db().collection('orders').doc(t.orderId), {
      rewardTopUpStatus: paid ? 'paid' : 'failed',
      ...(paid ? { rewardTopUpPaidAt: FieldValue.serverTimestamp() } : { flagged: true, flagReason: 'Reward payment to the seller failed; it will be retried' }),
    })
    return { ...t, paid } as FirebaseFirestore.DocumentData & { paid: boolean }
  })
  if (done?.paid) {
    await notify(done.sellerId, 'payout', 'Reward order paid', `₦${(done.amountKobo / 100).toLocaleString()} for ${done.orderId} (a customer's free item, paid by Vorapicks) was sent to ${done.account.bankName} ••${done.account.accountNumberLast4}.`, { orderId: done.orderId })
  }
}

// Run by the cron: retries failed top-ups and pays sellers who have since added a bank account.
export async function retryRewardTopUps() {
  const due = await db().collection('orders').where('rewardTopUpStatus', 'in', ['due', 'failed', 'awaiting_account']).limit(50).get()
  let n = 0
  for (const d of due.docs) {
    if (d.get('status') !== 'completed') continue
    await payRewardTopUp(d.id).catch((error) => console.error('Reward top-up retry', d.id, error))
    n += 1
  }
  return n
}

// ---- Seller share of wallet orders -----------------------------------------
// An order paid from a buyer's wallet: the seller's share (minus any reward
// part, paid after delivery as above) is sent by transfer as soon as the order
// is placed, the same moment a card or transfer payment would be split.
// orders/{id}.sellerShareStatus: due | awaiting_account | processing | paid | failed | cancelled

export async function paySellerShare(orderId: string) {
  const ref = db().collection('orders').doc(orderId)
  const claim = await db().runTransaction(async (tx) => {
    const o = (await tx.get(ref)).data()
    if (!o || o.settlement !== 'transfer' || o.status === 'cancelled') return null
    if (!['due', 'failed', 'awaiting_account'].includes(o.sellerShareStatus)) return null
    const attempts = ((o.sellerShareAttempts as number | undefined) ?? 0) + 1
    if (attempts > MAX_ATTEMPTS) return null
    const amountKobo = (o.sellerPayoutKobo as number) - ((o.rewardTopUpKobo as number | undefined) ?? 0)
    if (amountKobo <= 0) {
      tx.update(ref, { sellerShareStatus: 'paid', sellerShareKobo: 0 })
      return null
    }
    const seller = await tx.get(db().collection('users').doc(o.storeId))
    const account = seller.get('payoutAccount') as PayoutAccount | undefined
    if (!account?.recipientCode) {
      tx.update(ref, { sellerShareStatus: 'awaiting_account', sellerShareKobo: amountKobo })
      return null
    }
    const reference = `vp-sale-${orderId.toLowerCase()}-${attempts}`
    tx.update(ref, { sellerShareStatus: 'processing', sellerShareAttempts: attempts, sellerShareRef: reference, sellerShareKobo: amountKobo })
    tx.set(db().collection('sellerTransfers').doc(reference), {
      sellerId: o.storeId,
      orderId,
      amountKobo,
      account: { bankName: account.bankName, accountNumberLast4: account.accountNumber.slice(-4) },
      status: 'processing',
      createdAt: FieldValue.serverTimestamp(),
    })
    return { reference, amountKobo, recipientCode: account.recipientCode }
  })
  if (!claim) return
  try {
    await paystack.transfer({ amountKobo: claim.amountKobo, recipientCode: claim.recipientCode, reference: claim.reference, reason: `Vorapicks order ${orderId}` })
  } catch (error) {
    console.error('Seller share transfer failed to start', orderId, error)
    await settleSellerShare(claim.reference, 'failed')
  }
}

export async function settleSellerShare(reference: string, outcome: 'success' | 'failed' | 'reversed') {
  const transferRef = db().collection('sellerTransfers').doc(reference)
  const done = await db().runTransaction(async (tx) => {
    const snapshot = await tx.get(transferRef)
    if (!snapshot.exists || snapshot.get('status') !== 'processing') return null
    const t = snapshot.data()!
    const paid = outcome === 'success'
    tx.update(transferRef, { status: paid ? 'paid' : 'failed', settledAt: FieldValue.serverTimestamp() })
    tx.update(db().collection('orders').doc(t.orderId), {
      sellerShareStatus: paid ? 'paid' : 'failed',
      ...(paid ? { sellerSharePaidAt: FieldValue.serverTimestamp() } : { flagged: true, flagReason: 'Payment to the seller failed; it will be retried' }),
    })
    return { ...t, paid } as FirebaseFirestore.DocumentData & { paid: boolean }
  })
  if (done?.paid) {
    await notify(done.sellerId, 'payout', 'Order paid', `₦${(done.amountKobo / 100).toLocaleString()} for ${done.orderId} was sent to ${done.account.bankName} ••${done.account.accountNumberLast4}.`, { orderId: done.orderId })
  }
}

// Run by the cron: retries failed transfers and pays sellers who have since added a bank account.
export async function retrySellerShares() {
  const due = await db().collection('orders').where('sellerShareStatus', 'in', ['due', 'failed', 'awaiting_account']).limit(50).get()
  let n = 0
  for (const d of due.docs) {
    await paySellerShare(d.id).catch((error) => console.error('Seller share retry', d.id, error))
    n += 1
  }
  return n
}

// ---- Refunds ---------------------------------------------------------------

// Sends money back to the card or account the buyer paid with.
export async function refundToBuyer(paymentRef: string, amountKobo?: number) {
  await paystack.refund(paymentRef, amountKobo)
}
