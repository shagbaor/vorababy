import 'server-only'
import { FieldValue, type Transaction } from 'firebase-admin/firestore'
import { ApiError } from '@/lib/api/response'
import { toIso } from '@/lib/api/guard'
import { db } from '@/lib/firebase/admin'
import { notify } from '@/lib/server/notify'
import { paystack, paystackTestMode } from '@/lib/server/paystack'
import { getSettings } from '@/lib/server/settings'

// Buyer wallets: spend-only. A buyer tops up by bank transfer to their own
// Paystack account number (a dedicated virtual account), or by card, and pays
// for orders from the balance. A wallet cannot be withdrawn to a bank;
// cancelled wallet orders are refunded to the wallet.
//
// Balances live on users/{uid}.walletBalanceKobo, and every change is
// recorded in users/{uid}/walletTransactions with the balance after it.
// Firestore transactions need all reads before any write, so callers use
// `loadWallets` first (with their other reads), then `apply` the changes.

export type WalletKind = 'top_up' | 'order_payment' | 'refund'

export type WalletChange = {
  uid: string
  amountKobo: number // positive = credit, negative = debit
  kind: WalletKind
  description: string
  orderId?: string
  reference?: string
}

export async function loadWallets(tx: Transaction, uids: string[]) {
  const unique = [...new Set(uids)]
  const docs = unique.length ? await tx.getAll(...unique.map((uid) => db().collection('users').doc(uid))) : []
  const balances = new Map(docs.map((d) => [d.id, (d.get('walletBalanceKobo') as number | undefined) ?? 0]))

  return {
    balance: (uid: string) => balances.get(uid) ?? 0,
    // Writes the changes; throws payment_required if a debit would go below zero.
    apply(changes: WalletChange[]) {
      for (const change of changes) {
        if (!balances.has(change.uid)) throw new Error(`wallet ${change.uid} was not loaded`)
        const next = balances.get(change.uid)! + change.amountKobo
        if (next < 0) throw new ApiError('payment_required', 'Your wallet balance is too low. Add money or pay by card or transfer.')
        balances.set(change.uid, next)
        const user = db().collection('users').doc(change.uid)
        tx.update(user, { walletBalanceKobo: next })
        tx.set(user.collection('walletTransactions').doc(), {
          type: change.amountKobo >= 0 ? 'credit' : 'debit',
          kind: change.kind,
          amountKobo: Math.abs(change.amountKobo),
          description: change.description,
          orderId: change.orderId ?? null,
          reference: change.reference ?? null,
          balanceAfterKobo: next,
          createdAt: FieldValue.serverTimestamp(),
        })
      }
    },
  }
}

type WalletAccount = { bankName: string; accountNumber: string; accountName: string }

export function presentFundingAccount(profile: FirebaseFirestore.DocumentData) {
  const a = profile.walletAccount as WalletAccount | undefined
  return a ? { bankName: a.bankName, accountNumber: a.accountNumber, accountName: a.accountName } : null
}

// The buyer's own account number for topping up, created the first time
// they ask. Paystack needs their first and last name and phone number.
export async function ensureFundingAccount(uid: string, profile: FirebaseFirestore.DocumentData, email: string) {
  const existing = presentFundingAccount(profile)
  if (existing) return existing
  const settings = await getSettings()
  if (!settings.walletEnabled) throw new ApiError('conflict', 'Wallet top-ups are not available right now')
  const [firstName, ...rest] = String(profile.name ?? '').trim().split(/\s+/)
  const lastName = rest.join(' ')
  const phone = String(profile.phone ?? '').trim()
  if (!firstName || !lastName) throw new ApiError('validation_failed', 'Add your first and last name to your profile to get an account number', { name: 'First and last name needed' })
  if (!phone) throw new ApiError('validation_failed', 'Add your phone number to your profile to get an account number', { phone: 'Phone number needed' })

  const ref = db().collection('users').doc(uid)
  let customerCode = profile.paystackCustomerCode as string | undefined
  if (!customerCode) {
    customerCode = (await paystack.createCustomer({ email, firstName, lastName, phone, uid })).customer_code
    await ref.update({ paystackCustomerCode: customerCode })
  }
  const bank = paystackTestMode() ? 'test-bank' : settings.walletBank
  const dva = await paystack.createDedicatedAccount(customerCode, bank)
  const account: WalletAccount = { bankName: dva.bank.name, accountNumber: dva.account_number, accountName: dva.account_name }
  await ref.update({ walletAccount: { ...account, createdAt: FieldValue.serverTimestamp() } })
  return account
}

// A transfer into a buyer's account number (charge.success, channel
// dedicated_nuban). Safe to run more than once for the same transfer.
export async function creditTransferTopUp(data: { reference: string; amount: number; currency?: string; customer?: { customer_code?: string } }) {
  const code = data.customer?.customer_code
  if (!code || (data.currency && data.currency !== 'NGN')) return false
  const users = await db().collection('users').where('paystackCustomerCode', '==', code).limit(1).get()
  if (users.empty) {
    console.error('Wallet top-up for an unknown Paystack customer', code, data.reference)
    return false
  }
  const uid = users.docs[0].id
  const marker = db().collection('walletTopUps').doc(data.reference)
  const credited = await db().runTransaction(async (tx) => {
    if ((await tx.get(marker)).exists) return false
    const wallets = await loadWallets(tx, [uid])
    tx.create(marker, { uid, amountKobo: data.amount, channel: 'bank_transfer', createdAt: FieldValue.serverTimestamp() })
    wallets.apply([{ uid, amountKobo: data.amount, kind: 'top_up', description: 'Bank transfer', reference: data.reference }])
    return true
  })
  if (credited) await notify(uid, 'payment', 'Wallet topped up', `₦${(data.amount / 100).toLocaleString()} was added to your Vorapicks wallet.`)
  return credited
}

// Card top-ups are Paystack payments with purpose 'top_up' (see payments.ts),
// credited inside the payment's own transaction.
export function creditCardTopUp(tx: Transaction, wallets: Awaited<ReturnType<typeof loadWallets>>, uid: string, amountKobo: number, reference: string) {
  tx.create(db().collection('walletTopUps').doc(reference), { uid, amountKobo, channel: 'card', createdAt: FieldValue.serverTimestamp() })
  wallets.apply([{ uid, amountKobo, kind: 'top_up', description: 'Card', reference }])
}

export async function walletSummary(uid: string, profile: FirebaseFirestore.DocumentData) {
  const ledger = await db().collection('users').doc(uid).collection('walletTransactions').get()
  const sum = (kind: WalletKind) => ledger.docs.filter((d) => d.get('kind') === kind).reduce((n, d) => n + (d.get('amountKobo') as number), 0)
  const count = (kind: WalletKind) => ledger.docs.filter((d) => d.get('kind') === kind).length
  const settings = await getSettings()
  return {
    balanceKobo: (profile.walletBalanceKobo as number | undefined) ?? 0,
    totalAddedKobo: sum('top_up'),
    topUpCount: count('top_up'),
    totalSpentKobo: sum('order_payment') - sum('refund'),
    orderCount: count('order_payment'),
    fundingAccount: presentFundingAccount(profile),
    minTopUpKobo: settings.minTopUpKobo,
    enabled: settings.walletEnabled,
    spendOnly: true,
  }
}

export async function walletTransactions(uid: string, limit: number) {
  const docs = await db().collection('users').doc(uid).collection('walletTransactions').orderBy('createdAt', 'desc').limit(limit).get()
  return docs.docs.map((d) => ({
    id: d.id,
    type: d.get('type') as 'credit' | 'debit',
    kind: d.get('kind') as WalletKind,
    amountKobo: d.get('amountKobo') as number,
    description: d.get('description') as string,
    orderId: (d.get('orderId') as string | null) ?? null,
    balanceAfterKobo: d.get('balanceAfterKobo') as number,
    createdAt: toIso(d.get('createdAt')),
  }))
}
