import 'server-only'
import { z } from 'zod'
import { optionalText, type Caller } from '@/lib/api/guard'
import { addressSchema, resolveAddress } from '@/lib/server/addresses'
import { cartGroups, DELIVERY_SLOTS, loadCart, priceGroups } from '@/lib/server/cart'
import { ApiError } from '@/lib/api/response'
import { rewardsFor } from '@/lib/server/rewards'

// Shared by POST /checkout/quote, POST /checkout and POST /splits.
export const deliverySchema = z.object({
  addressId: z.string().max(100).optional(),
  address: addressSchema.omit({ label: true, isDefault: true }).extend({ label: z.string().max(40).optional() }).optional(),
  deliverySlot: z.enum(DELIVERY_SLOTS).default('asap'),
  note: optionalText(200),
  // Use the buyer's Vorapicks Rewards free item on this order.
  useReward: z.boolean().default(false),
})

export async function quoteCheckout(caller: Caller, input: z.infer<typeof deliverySchema>) {
  const cart = await loadCart(caller.user.uid)
  const address = await resolveAddress(caller.ref, input as never)
  const { groups } = await cartGroups(cart)
  let reward = null
  if (input.useReward) {
    const r = await rewardsFor(caller.user.uid)
    if (!r.settings.rewardsEnabled) throw new ApiError('conflict', 'Rewards are paused right now', { useReward: 'Rewards are paused' })
    if (!r.available) {
      const message = r.held ? 'Your free item is waiting on a checkout you have not paid for yet' : 'You have no free item to use'
      throw new ApiError('validation_failed', message, { useReward: message })
    }
    reward = { id: r.available.id, maxKobo: r.settings.rewardMaxKobo, minOrderKobo: r.settings.rewardMinOrderKobo }
  }
  const priced = await priceGroups(groups, address.location, cart.promoCode, { strict: true, slot: input.deliverySlot, reward })
  return { cart, address, ...priced, rewardId: priced.totals.rewardKobo ? reward!.id : null }
}
