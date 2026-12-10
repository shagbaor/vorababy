import { FieldValue } from 'firebase-admin/firestore'
import { parseBody, requireProfile } from '@/lib/api/guard'
import { ApiError, handle, methodNotAllowed, ok } from '@/lib/api/response'
import { presentPayout } from '@/lib/server/accounts'
import { z } from 'zod'
import { accountSchema, resolveAccount } from '@/lib/server/banks'
import { checkPin, isPin } from '@/lib/server/withdrawal-pin'
import { notify } from '@/lib/server/notify'
import { paystack, paystackMode } from '@/lib/server/paystack'
import { syncSellerSubaccount } from '@/lib/server/settlement'
import { allowAttempt } from '@/lib/admin/rate-limit'

export const dynamic = 'force-dynamic'

// Where sellers' and riders' earnings are paid. The account name always comes
// from the bank, never from the app. For sellers this is also their Paystack
// subaccount, which receives their share of each order at the point of
// payment; riders are paid to it by transfer after each delivery.

export const GET = handle(async (request) => {
  const { profile } = await requireProfile(request, { roles: ['seller', 'rider'] })
  return ok(presentPayout(profile), profile.payoutAccount ? 'Payout account loaded' : 'No payout account yet')
})

// Changing an existing account needs the payout PIN, so someone who gets
// into the app cannot redirect the earnings to their own bank. The first
// account can be added without one.
const schema = accountSchema.extend({ pin: z.string().refine(isPin, 'Use 6 digits').optional() })

export const PUT = handle(async (request) => {
  const caller = await requireProfile(request, { roles: ['seller', 'rider'] })
  const { user, ref, profile } = caller
  const body = await parseBody(request, schema)
  if (profile.payoutAccount) {
    if (!profile.withdrawalPin) throw new ApiError('conflict', 'Create a payout PIN first, then change your bank account', { pin: 'Create a payout PIN first' })
    await checkPin(caller, body.pin)
  }
  if (!(await allowAttempt(`bank-resolve:${user.uid}`, 20, 60))) throw new ApiError('rate_limited', 'Too many lookups. Try again in an hour.')
  const account = await resolveAccount(body.bankCode, body.accountNumber)
  const recipient = await paystack.createRecipient({ name: account.accountName, accountNumber: account.accountNumber, bankCode: account.bankCode })
  // A subaccount made in the other Paystack mode (test vs live) can't be updated.
  const previous = profile.payoutAccount as { subaccountCode?: string; paystackMode?: string } | undefined
  const sameMode = (previous?.paystackMode ?? 'test') === paystackMode()
  const subaccountCode =
    profile.role === 'seller'
      ? await syncSellerSubaccount(user.uid, { ...account, subaccountCode: sameMode ? previous?.subaccountCode : undefined }, profile.email || user.email)
      : null
  await ref.update({
    payoutAccount: { ...account, recipientCode: recipient.recipient_code, paystackMode: paystackMode(), ...(subaccountCode ? { subaccountCode } : {}) },
    updatedAt: FieldValue.serverTimestamp(),
  })
  const updated = (await ref.get()).data()!
  if (profile.payoutAccount) {
    await notify(user.uid, 'payout', 'Bank account changed', `Your earnings will now be paid to ${account.bankName} ••${account.accountNumber.slice(-4)}. If this wasn't you, contact Vorapicks support now.`)
  }
  return ok(presentPayout(updated as never), 'Payout account saved')
})

export { methodNotAllowed as POST, methodNotAllowed as PATCH, methodNotAllowed as DELETE }
