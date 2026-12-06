import 'server-only'
import { FieldValue, Timestamp, type Transaction } from 'firebase-admin/firestore'
import { ApiError } from '@/lib/api/response'
import { toIso, type Caller } from '@/lib/api/guard'
import { adminAuth, db } from '@/lib/firebase/admin'
import type { OrderDraft } from '@/lib/server/cart'
import { notify } from '@/lib/server/notify'
import { notifyNewOrders, readForPlacement, writeOrders, type PlacementContext } from '@/lib/server/orders'
import { getSettings } from '@/lib/server/settings'
import { refundToBuyer } from '@/lib/server/settlement'

// Split the bill (splits/{id}). The organiser's cart is priced once; each
// participant pays their share (card or bank transfer). When every
// share is paid the orders are placed for the organiser. Declined shares move
// to the organiser. Cancelled or expired splits refund paid shares through Paystack.
// Split the Bill is switched off for new splits (see app/api/v1/splits/route.ts).

export type Participant = {
  uid: string
  name: string
  contact: string
  amountKobo: number
  paidKobo: number
  status: 'pending' | 'accepted' | 'declined' | 'paid'
  isOrganiser: boolean
}

export type SplitDoc = {
  organiserId: string
  organiserName: string
  method: 'equal' | 'custom' | 'percent'
  totalKobo: number
  paidKobo: number
  participants: Participant[]
  participantIds: string[]
  checkout: { drafts: OrderDraft[]; ctx: Omit<PlacementContext, 'paymentMethod' | 'paymentRef'> }
  status: 'collecting' | 'placed' | 'cancelled' | 'expired' | 'failed'
  orderIds: string[]
  expiresAt: Timestamp
  createdAt: Timestamp
}

const owed = (p: Participant) => Math.max(0, p.amountKobo - p.paidKobo)

export async function findBuyer(contact: { email?: string; phone?: string }) {
  let uid: string | null = null
  if (contact.email) uid = await adminAuth().getUserByEmail(contact.email).then((u) => u.uid, () => null)
  if (!uid && contact.phone) {
    const byPhone = await db().collection('users').where('phone', '==', contact.phone).limit(1).get()
    uid = byPhone.empty ? null : byPhone.docs[0].id
  }
  const profile = uid ? await db().collection('users').doc(uid).get() : null
  if (!profile?.exists || profile.get('role') !== 'buyer') return null
  return { uid: profile.id, name: profile.get('name') as string }
}

export function shares(method: SplitDoc['method'], total: number, others: { amountKobo?: number; percent?: number }[]) {
  const n = others.length + 1
  if (method === 'equal') {
    const each = Math.floor(total / n)
    return { organiser: total - each * others.length, others: others.map(() => each) }
  }
  const amounts = others.map((o) => (method === 'custom' ? (o.amountKobo ?? 0) : Math.round(((o.percent ?? 0) * total) / 100)))
  const organiser = total - amounts.reduce((a, b) => a + b, 0)
  if (amounts.some((a) => a <= 0) || organiser <= 0) {
    throw new ApiError('validation_failed', 'Shares must leave something for everyone, including you', { participants: 'Check the amounts' })
  }
  return { organiser, others: amounts }
}

export function presentSplit(id: string, s: SplitDoc, viewer: string) {
  const me = s.participants.find((p) => p.uid === viewer)
  return {
    id,
    status: s.status,
    method: s.method,
    organiser: { uid: s.organiserId, name: s.organiserName },
    isOrganiser: s.organiserId === viewer,
    totalKobo: s.totalKobo,
    paidKobo: s.paidKobo,
    joinedCount: s.participants.filter((p) => p.status !== 'pending' && p.status !== 'declined').length,
    participantCount: s.participants.length,
    myShare: me ? { amountKobo: me.amountKobo, paidKobo: me.paidKobo, owedKobo: owed(me), status: me.status } : null,
    participants: s.participants.map((p) => ({ uid: p.uid, name: p.name, isMe: p.uid === viewer, isOrganiser: p.isOrganiser, amountKobo: p.amountKobo, paidKobo: p.paidKobo, status: p.status })),
    stores: s.checkout.drafts.map((d) => ({ id: d.storeId, name: d.storeName, itemCount: d.itemCount })),
    orderIds: s.orderIds,
    expiresAt: toIso(s.expiresAt),
    createdAt: toIso(s.createdAt),
  }
}

export async function createSplit(caller: Caller, method: SplitDoc['method'], invitees: { uid: string; name: string; contact: string; amountKobo?: number; percent?: number }[], quote: { drafts: OrderDraft[]; totalKobo: number; ctx: SplitDoc['checkout']['ctx'] }) {
  const split = shares(method, quote.totalKobo, invitees)
  const { splitExpiryHours } = await getSettings()
  const participants: Participant[] = [
    { uid: caller.user.uid, name: caller.profile.name, contact: caller.profile.email || caller.profile.phone, amountKobo: split.organiser, paidKobo: 0, status: 'accepted', isOrganiser: true },
    ...invitees.map((p, i) => ({ uid: p.uid, name: p.name, contact: p.contact, amountKobo: split.others[i], paidKobo: 0, status: 'pending' as const, isOrganiser: false })),
  ]
  const ref = db().collection('splits').doc()
  const doc: SplitDoc = {
    organiserId: caller.user.uid,
    organiserName: caller.profile.name,
    method,
    totalKobo: quote.totalKobo,
    paidKobo: 0,
    participants,
    participantIds: participants.map((p) => p.uid),
    checkout: { drafts: quote.drafts, ctx: quote.ctx },
    status: 'collecting',
    orderIds: [],
    expiresAt: Timestamp.fromMillis(Date.now() + splitExpiryHours * 3600_000),
    createdAt: Timestamp.now(),
  }
  await ref.set(doc)
  await Promise.all(
    invitees.map((p, i) =>
      notify(p.uid, 'split_invite', 'Split the bill', `${caller.profile.name} invited you to split an order. Your share: ₦${(split.others[i] / 100).toLocaleString()}.`, { splitId: ref.id }),
    ),
  )
  return { id: ref.id, doc }
}

export async function closeSplit(splitId: string, status: 'cancelled' | 'expired', reason: string) {
  const ref = db().collection('splits').doc(splitId)
  const s = await db().runTransaction(async (t) => {
    const snapshot = await t.get(ref)
    const split = snapshot.data() as SplitDoc | undefined
    if (!split || split.status !== 'collecting') throw new ApiError('conflict', 'This split is already closed')
    t.update(ref, { status, closedAt: FieldValue.serverTimestamp() })
    return split
  })
  // Shares paid by card or transfer go back through Paystack.
  const paid = await db().collection('payments').where('splitId', '==', splitId).where('status', '==', 'success').get()
  for (const payment of paid.docs) {
    await refundToBuyer(payment.id).catch(async (error) => {
      console.error('Split share refund failed', payment.id, error)
      await payment.ref.update({ refundStatus: 'failed' })
    })
    await payment.ref.update({ status: 'refunded' })
  }
  await Promise.all(s.participants.map((p) => notify(p.uid, 'split_update', `Split ${status}`, `${reason}${p.paidKobo > 0 ? ` ₦${(p.paidKobo / 100).toLocaleString()} is being refunded to the card or account you paid with.` : ''}`, { splitId })))
}

export async function declineShare(splitId: string, uid: string) {
  const ref = db().collection('splits').doc(splitId)
  const s = await db().runTransaction(async (t) => {
    const split = (await t.get(ref)).data() as SplitDoc | undefined
    const me = split?.participants.find((p) => p.uid === uid)
    if (!split || !me || me.isOrganiser) throw new ApiError('not_found', 'Split not found')
    if (split.status !== 'collecting') throw new ApiError('conflict', `This split is ${split.status}`)
    if (me.paidKobo > 0) throw new ApiError('conflict', 'You have already paid your share')
    const moved = me.amountKobo
    const participants = split.participants.map((p) =>
      p.uid === uid ? { ...p, amountKobo: 0, status: 'declined' as const } : p.isOrganiser ? { ...p, amountKobo: p.amountKobo + moved, status: 'accepted' as const } : p,
    )
    t.update(ref, { participants })
    return { split, moved, name: me.name }
  })
  await notify(s.split.organiserId, 'split_update', 'Split declined', `${s.name} declined. Their ₦${(s.moved / 100).toLocaleString()} share moved to you.`, { splitId })
}
