import { z } from 'zod'
import { parse, requireProfile } from '@/lib/api/guard'
import { ApiError, handle, methodNotAllowed, ok, readJson } from '@/lib/api/response'
import { db } from '@/lib/firebase/admin'
import { notify } from '@/lib/server/notify'
import { closeSplit, declineShare, presentSplit, type SplitDoc } from '@/lib/server/splits'

export const dynamic = 'force-dynamic'

// accept | decline (invitees) · pay (anyone with a share owing) · cancel | remind (organiser)
export const POST = handle<{ params: Promise<{ id: string; action: string }> }>(async (request, { params }) => {
  const { user, profile } = await requireProfile(request, { roles: ['buyer'] })
  const { id, action } = await params
  const ref = db().collection('splits').doc(id)
  const split = (await ref.get()).data() as SplitDoc | undefined
  const me = split?.participants.find((p) => p.uid === user.uid)
  if (!split || !me) throw new ApiError('not_found', 'Split not found')
  const fresh = async () => presentSplit(id, (await ref.get()).data() as SplitDoc, user.uid)

  if (action === 'accept') {
    if (split.status !== 'collecting') throw new ApiError('conflict', `This split is ${split.status}`)
    if (me.status === 'pending') {
      await ref.update({ participants: split.participants.map((p) => (p.uid === user.uid ? { ...p, status: 'accepted' } : p)) })
      await notify(split.organiserId, 'split_update', 'Split accepted', `${profile.name} joined your split.`, { splitId: id })
    }
    return ok(await fresh(), 'You joined the split. Pay your share to continue.')
  }

  if (action === 'decline') {
    await declineShare(id, user.uid)
    return ok(await fresh(), 'You declined the split')
  }

  if (action === 'cancel') {
    if (split.organiserId !== user.uid) throw new ApiError('forbidden', 'Only the organiser can cancel the split')
    await closeSplit(id, 'cancelled', `${profile.name} cancelled the split.`)
    return ok(await fresh(), 'Split cancelled. Paid shares are being refunded.')
  }

  if (action === 'remind') {
    if (split.organiserId !== user.uid) throw new ApiError('forbidden', 'Only the organiser can send reminders')
    if (split.status !== 'collecting') throw new ApiError('conflict', `This split is ${split.status}`)
    const body = parse(z.object({ uid: z.string().max(128).optional() }), await readJson(request).catch(() => ({})))
    const due = split.participants.filter((p) => !p.isOrganiser && p.status !== 'declined' && p.amountKobo - p.paidKobo > 0 && (!body.uid || p.uid === body.uid))
    await Promise.all(due.map((p) => notify(p.uid, 'split_update', 'Split reminder', `${profile.name} is waiting for your share of the split.`, { splitId: id })))
    return ok(await fresh(), due.length === 1 ? 'Reminder sent' : `${due.length} reminders sent`)
  }

  if (action === 'pay') {
    throw new ApiError('conflict', 'Split the Bill is not available at the moment, so shares can no longer be paid.')
  }

  throw new ApiError('not_found', 'No such endpoint')
})

export { methodNotAllowed as GET, methodNotAllowed as PUT, methodNotAllowed as PATCH, methodNotAllowed as DELETE }
