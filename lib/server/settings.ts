import 'server-only'
import { db } from '@/lib/firebase/admin'

// Business settings in Firestore meta/settings, with defaults until the owner
// decides (docs/mobile-api.md section 16). Money is in kobo.
export type Settings = {
  commissionRate: number
  serviceFeeKobo: number
  deliveryBaseFeeKobo: number
  deliveryFreeKm: number
  deliveryPerKmKobo: number
  riderShare: number
  maxDeliveryKm: number
  riderJobRadiusKm: number
  withdrawalFeeKobo: number
  minTopUpKobo: number
  // Buyer wallets (spend-only): top up by transfer to a Paystack account number or by card.
  walletEnabled: boolean
  // Paystack's partner bank for wallet account numbers on live keys ('wema-bank' or 'titan-paystack').
  walletBank: string
  minWithdrawalKobo: number
  autoReleaseHours: number
  splitExpiryHours: number
  autoApproveMinutes: number
  kycMaxAttempts: number
  kycFaceMatchThreshold: number
  supportEmail: string
  // Vorapicks Rewards (website /rewards): each completed order of at least
  // rewardMinOrderKobo earns a point (one a day, within a rewardWindowDays
  // campaign). rewardPointsNeeded points earn one free item worth up to
  // rewardMaxKobo, used on an order of at least rewardMinOrderKobo within
  // rewardValidDays. Vorapicks pays for the item; the seller gets their full share.
  rewardsEnabled: boolean
  rewardPointsNeeded: number
  rewardMinOrderKobo: number
  rewardWindowDays: number
  rewardMaxKobo: number
  rewardValidDays: number
}

export const DEFAULT_SETTINGS: Settings = {
  commissionRate: 0.1,
  serviceFeeKobo: 5_000,
  deliveryBaseFeeKobo: 50_000,
  deliveryFreeKm: 3,
  deliveryPerKmKobo: 10_000,
  riderShare: 0.8,
  maxDeliveryKm: 40,
  riderJobRadiusKm: 15,
  withdrawalFeeKobo: 5_000,
  minTopUpKobo: 10_000,
  walletEnabled: true,
  walletBank: 'wema-bank',
  minWithdrawalKobo: 50_000,
  autoReleaseHours: 48,
  splitExpiryHours: 24,
  // Identity checks (Dojah): sellers and riders who pass every check are
  // approved this long after submitting, unless an admin steps in.
  autoApproveMinutes: 30,
  kycMaxAttempts: 3,
  kycFaceMatchThreshold: 90,
  supportEmail: 'support@vorapicks.com',
  rewardsEnabled: true,
  rewardPointsNeeded: 8,
  rewardMinOrderKobo: 700_000,
  rewardWindowDays: 90,
  rewardMaxKobo: 500_000,
  rewardValidDays: 30,
}

export async function getSettings(): Promise<Settings> {
  const snapshot = await db().collection('meta').doc('settings').get()
  return { ...DEFAULT_SETTINGS, ...(snapshot.data() as Partial<Settings> | undefined) }
}

export function deliveryFeeKobo(settings: Settings, distanceKm: number) {
  const extraKm = Math.max(0, Math.ceil(distanceKm - settings.deliveryFreeKm))
  return settings.deliveryBaseFeeKobo + extraKm * settings.deliveryPerKmKobo
}

export function riderPayKobo(settings: Settings, deliveryFee: number) {
  return Math.round(deliveryFee * settings.riderShare)
}
