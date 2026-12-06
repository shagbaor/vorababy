import 'server-only'

// A rider's pay for one delivery, for the earnings statement. Riders are paid
// by Vorapicks by bank transfer once a delivery is completed; there is no
// balance or wallet.
export function riderPayLine(o: FirebaseFirestore.DocumentSnapshot) {
  const status = o.get('status') as string
  const done = status === 'completed'
  const payoutStatus = o.get('riderPayoutStatus') as string | undefined
  const legacyPaid = o.get('escrowStatus') === 'released'
  const at = (o.get('completedAt') ?? o.get('releasedAt') ?? o.get('deliveredAt'))?.toMillis?.() as number | undefined
  return {
    order: o,
    amountKobo: (o.get('riderPayKobo') as number) + ((o.get('riderBonusKobo') as number | undefined) ?? 0),
    earned: done || legacyPaid,
    at: at ?? 0,
    // pending: delivery not yet confirmed · processing: transfer on its way · paid · failed: being retried
    status: legacyPaid || payoutStatus === 'paid' ? 'paid' : !done ? 'pending' : payoutStatus === 'failed' || payoutStatus === 'awaiting_account' ? 'failed' : 'processing',
  }
}
