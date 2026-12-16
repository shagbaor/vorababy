import 'server-only'
import { db } from '@/lib/firebase/admin'
import { notify } from '@/lib/server/notify'
import { getSettings, type Settings } from '@/lib/server/settings'

// Vorapicks Rewards, as on the website's /rewards page.
//
// Points are worked out from the buyer's orders every time, never stored, so
// a refunded or cancelled order simply stops counting:
// - A completed, paid order with an item subtotal (after any promo, before
//   fees) of at least rewardMinOrderKobo earns one point. Orders that used a
//   reward earn none, and only one order a day counts (Lagos time).
// - A campaign starts with the first point and lasts rewardWindowDays. When it
//   reaches rewardPointsNeeded points the buyer earns a reward (a discount
//   worth up to rewardMaxKobo) and the next point starts a new campaign. A
//   campaign that runs out of time without a reward starts over.
// - A reward is used by an order (orders/{id}.rewardId) unless that order is
//   cancelled or refunded, and is held while a payment that uses it is pending.

type OrderRow = {
  id: string
  status: string
  paymentStatus: string
  subtotalKobo: number
  discountKobo: number
  rewardKobo: number
  rewardId: string | null
  completedAt: number | null
}

export type Reward = {
  id: string
  earnedAt: number
  expiresAt: number
  status: 'available' | 'used' | 'expired'
  usedOnOrderId: string | null
}

const DAY = 24 * 60 * 60 * 1000
const PAYMENT_HOLD_MS = 35 * 60 * 1000

// Lagos is UTC+1 all year.
const lagosDay = (ms: number) => new Date(ms + 60 * 60 * 1000).toISOString().slice(0, 10)

export function isQualifying(o: Pick<OrderRow, 'status' | 'paymentStatus' | 'subtotalKobo' | 'discountKobo' | 'rewardKobo'>, s: Settings) {
  const promoKobo = Math.max(0, (o.discountKobo ?? 0) - (o.rewardKobo ?? 0))
  return o.status === 'completed' && o.paymentStatus !== 'refunded' && !(o.rewardKobo > 0) && (o.subtotalKobo ?? 0) - promoKobo >= s.rewardMinOrderKobo
}

async function loadOrders(uid: string): Promise<OrderRow[]> {
  const snapshot = await db().collection('orders').where('buyerId', '==', uid).get()
  return snapshot.docs.map((d) => {
    const o = d.data()
    return {
      id: d.id,
      status: o.status,
      paymentStatus: o.paymentStatus,
      subtotalKobo: o.subtotalKobo ?? 0,
      discountKobo: o.discountKobo ?? 0,
      rewardKobo: o.rewardKobo ?? 0,
      rewardId: o.rewardId ?? null,
      completedAt: o.completedAt?.toMillis?.() ?? null,
    }
  })
}

// Rewards held by checkouts that are still waiting for payment.
async function heldRewardIds(uid: string) {
  const pending = await db().collection('payments').where('uid', '==', uid).where('status', '==', 'pending').get()
  const since = Date.now() - PAYMENT_HOLD_MS
  return new Set(
    pending.docs
      .filter((p) => p.get('rewardId') && (p.get('createdAt')?.toMillis?.() ?? 0) > since)
      .map((p) => p.get('rewardId') as string),
  )
}

export function computeRewards(orders: OrderRow[], s: Settings, now = Date.now()) {
  const window = s.rewardWindowDays * DAY
  const qualifying = orders.filter((o) => o.completedAt && isQualifying(o, s)).sort((a, b) => a.completedAt! - b.completedAt!)

  const earned: { id: string; earnedAt: number }[] = []
  const counted = new Set<string>()
  type Campaign = { start: number; days: Set<string>; orderIds: string[] }
  let campaign = null as Campaign | null
  for (const o of qualifying) {
    const at = o.completedAt!
    if (campaign && at > campaign.start + window) campaign = null
    if (!campaign) campaign = { start: at, days: new Set(), orderIds: [] }
    const day = lagosDay(at)
    if (campaign.days.has(day)) continue
    campaign.days.add(day)
    campaign.orderIds.push(o.id)
    counted.add(o.id)
    if (campaign.orderIds.length >= s.rewardPointsNeeded) {
      // Named after the order that completed it, so it never changes.
      earned.push({ id: `RWD-${o.id}`, earnedAt: at })
      campaign = null
    }
  }
  if (campaign && now > campaign.start + window) campaign = null

  const usedBy = new Map<string, string>()
  for (const o of orders) {
    if (o.rewardId && o.status !== 'cancelled' && o.paymentStatus !== 'refunded') usedBy.set(o.rewardId, o.id)
  }
  const rewards: Reward[] = earned.map((r) => {
    const expiresAt = r.earnedAt + s.rewardValidDays * DAY
    const usedOnOrderId = usedBy.get(r.id) ?? null
    return { ...r, expiresAt, usedOnOrderId, status: usedOnOrderId ? 'used' : expiresAt < now ? 'expired' : 'available' }
  })

  return {
    points: (campaign as Campaign | null)?.orderIds.length ?? 0,
    campaignStartedAt: campaign?.start ?? null,
    campaignEndsAt: campaign ? campaign.start + window : null,
    countedToday: campaign ? campaign.days.has(lagosDay(now)) : false,
    counted,
    rewards,
  }
}

// The buyer's rewards: progress, the reward they can use now, and history.
export async function rewardsFor(uid: string, settings?: Settings) {
  const s = settings ?? (await getSettings())
  const [orders, held] = await Promise.all([loadOrders(uid), heldRewardIds(uid)])
  const r = computeRewards(orders, s)
  const usable = r.rewards.filter((x) => x.status === 'available' && !held.has(x.id)).sort((a, b) => a.expiresAt - b.expiresAt)
  return { settings: s, ...r, available: usable[0] ?? null, held: r.rewards.some((x) => x.status === 'available' && held.has(x.id)) }
}

const iso = (ms: number | null) => (ms ? new Date(ms).toISOString() : null)

export function presentRewards(r: Awaited<ReturnType<typeof rewardsFor>>) {
  const s = r.settings
  return {
    enabled: s.rewardsEnabled,
    pointsNeeded: s.rewardPointsNeeded,
    points: r.points,
    countedToday: r.countedToday,
    campaignStartedAt: iso(r.campaignStartedAt),
    campaignEndsAt: iso(r.campaignEndsAt),
    minOrderKobo: s.rewardMinOrderKobo,
    maxRewardKobo: s.rewardMaxKobo,
    windowDays: s.rewardWindowDays,
    validDays: s.rewardValidDays,
    available: r.available ? { id: r.available.id, earnedAt: iso(r.available.earnedAt), expiresAt: iso(r.available.expiresAt), maxKobo: s.rewardMaxKobo } : null,
    // A reward is waiting on a checkout that has not been paid yet.
    held: r.held,
    history: r.rewards
      .slice()
      .reverse()
      .map((x) => ({ id: x.id, status: x.status, earnedAt: iso(x.earnedAt), expiresAt: iso(x.expiresAt), usedOnOrderId: x.usedOnOrderId })),
  }
}

// After an order completes: tell the buyer about a new point or reward.
export async function announceProgress(uid: string, orderId: string) {
  try {
    const r = await rewardsFor(uid)
    if (!r.settings.rewardsEnabled) return
    const newReward = r.rewards.find((x) => x.id === `RWD-${orderId}`)
    const naira = (k: number) => `₦${(k / 100).toLocaleString('en-NG')}`
    if (newReward) {
      await notify(uid, 'reward', 'You earned a reward!', `You get ${naira(r.settings.rewardMaxKobo)} off your next order of ${naira(r.settings.rewardMinOrderKobo)} or more. Vorapicks pays the discount; you only pay the delivery fee.`, { rewardId: newReward.id })
    } else if (r.counted.has(orderId) && r.points > 0) {
      await notify(uid, 'reward', `${r.points} of ${r.settings.rewardPointsNeeded} reward points`, `${r.settings.rewardPointsNeeded - r.points} more orders of ${naira(r.settings.rewardMinOrderKobo)} or more to earn a reward discount.`, { orderId })
    }
  } catch (error) {
    console.error('Rewards progress', uid, orderId, error)
  }
}
