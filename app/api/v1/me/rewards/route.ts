import { requireProfile } from '@/lib/api/guard'
import { handle, methodNotAllowed, ok } from '@/lib/api/response'
import { presentRewards, rewardsFor } from '@/lib/server/rewards'

export const dynamic = 'force-dynamic'

// Vorapicks Rewards: points towards the next free item, the free item the
// buyer can use now (POST /checkout with useReward: true), and past rewards.
export const GET = handle(async (request) => {
  const caller = await requireProfile(request, { roles: ['buyer'] })
  return ok(presentRewards(await rewardsFor(caller.user.uid)), 'Rewards')
})

export { methodNotAllowed as POST, methodNotAllowed as PUT, methodNotAllowed as PATCH, methodNotAllowed as DELETE }
