import type { Metadata } from 'next'
import Link from 'next/link'
import LegalPage, { COMPANY } from '../legal-page'

export const metadata: Metadata = {
  title: 'Payments Policy · Vorapicks',
  description: 'How payments on Vorapicks are made, split between sellers and Vorapicks, and refunded.',
}

export default function PaymentsPolicy() {
  return (
    <LegalPage
      title="Payments Policy"
      updated="7 December 2026"
      intro={
        <p>
          This policy explains how you pay on Vorapicks, where your money goes, and how sellers and riders are paid. All payments are processed by Paystack, a
          licensed payment processor. Buyers may keep a spend-only Vorapicks Wallet (section 10). {COMPANY.name} does not hold money for sellers or riders.
        </p>
      }
    >
      <section>
        <h2>1. How you pay</h2>
        <ul>
          <li>You pay for each order in the Vorapicks app or website, before it is sent to the seller, by debit or credit card, by bank transfer, or from your Vorapicks Wallet.</li>
          <li>Card and bank details are entered on Paystack’s secure payment page. Vorapicks never sees or stores your full card number.</li>
          <li>
            If you choose to save a card, Paystack gives us a secure token so you can pay with it again. When you add a card, Paystack may charge ₦50 to check
            it; this is refunded straight away.
          </li>
          <li>All prices and payments are in Nigerian naira (₦).</li>
        </ul>
      </section>

      <section>
        <h2>2. What you pay</h2>
        <ul>
          <li>The price of the items, set by the seller.</li>
          <li>
            A delivery fee for Vorapicks’ delivery service, based on distance (see our <Link className="text-emerald-700 underline" href="/legal/delivery">Delivery Policy</Link>).
          </li>
          <li>A service fee for each shop’s order.</li>
          <li>Less any promo code discount.</li>
        </ul>
        <p>You see the full amount, with each fee, before you pay.</p>
      </section>

      <section>
        <h2>3. Where your money goes</h2>
        <p>Your payment is split by Paystack at the moment you pay, and is not held back until delivery:</p>
        <ul>
          <li>
            <strong>Sellers</strong> receive the price of their items, less Vorapicks’ commission, directly through their own Paystack subaccount. Paystack pays
            it into the seller’s verified bank account on its normal settlement schedule.
          </li>
          <li>
            <strong>Vorapicks</strong> receives its commission on the items (currently 10%), the delivery fee and the service fee. Vorapicks pays Paystack’s
            processing fees.
          </li>
        </ul>
        <p>If you buy from more than one shop in one payment, each shop receives its own share of that payment. When you pay from your Vorapicks Wallet, Vorapicks sends each seller their share by bank transfer straight away.</p>
      </section>

      <section>
        <h2>4. Riders</h2>
        <ul>
          <li>Riders are independent contractors who provide deliveries for Vorapicks. The delivery fee belongs to Vorapicks for its delivery service.</li>
          <li>
            Vorapicks pays riders separately, from its own business funds, by bank transfer to their verified bank account after each completed delivery. Riders
            do not hold a balance or wallet with Vorapicks.
          </li>
          <li>Riders must never ask buyers or sellers for cash or any other payment.</li>
        </ul>
      </section>

      <section>
        <h2>5. Sellers</h2>
        <ul>
          <li>To sell on Vorapicks, a seller must verify their identity and business and add a bank account in their own or their business’s name.</li>
          <li>The seller’s Paystack subaccount is set up from that bank account. Changing the bank account in the app updates the subaccount and needs the seller’s withdrawal PIN.</li>
          <li>Sellers can see each order’s amount, commission and payout in the app.</li>
        </ul>
      </section>

      <section>
        <h2>6. Proof of delivery</h2>
        <p>
          Each order has a 4-digit handoff code. The rider gives it to the seller at pickup and to the buyer at delivery, and the buyer enters it in the app
          to confirm the order arrived. The code confirms delivery and completes the order; it does not move or release any money.
        </p>
      </section>

      <section>
        <h2>7. Refunds</h2>
        <p>
          Refunds are paid back to the card or bank account you paid with, through Paystack, or to your Vorapicks Wallet if you paid from it. When a refund is due, and how to ask for one, is explained in
          our <Link className="text-emerald-700 underline" href="/legal/returns-refunds">Returns &amp; Refunds Policy</Link>.
        </p>
      </section>

      <section>
        <h2>8. Failed or suspicious payments</h2>
        <ul>
          <li>An order is placed only when Paystack confirms your payment. If a payment fails, you are not charged and the order is not placed.</li>
          <li>We and Paystack may decline or reverse payments that look fraudulent, and may suspend accounts involved in fraud or chargeback abuse.</li>
        </ul>
      </section>

      <section>
        <h2>9. Questions</h2>
        <p>
          If something looks wrong with a payment, use Help &amp; Support in the app or email{' '}
          <a className="text-emerald-700 underline" href={`mailto:${COMPANY.email}`}>
            {COMPANY.email}
          </a>{' '}
          with your order number.
        </p>
      </section>
      <section>
        <h2>10. Vorapicks Wallet (buyers)</h2>
        <ul>
          <li>
            Buyers can top up a Vorapicks Wallet by bank transfer to their own account number (provided through Paystack and its partner bank) or by card.
            Top-ups appear in the wallet once Paystack confirms them.
          </li>
          <li>The wallet is spend-only: the balance can be used to pay for Vorapicks orders. It cannot be withdrawn to a bank or sent to another user.</li>
          <li>If an order paid from the wallet is cancelled or refunded, the money goes back to the wallet.</li>
          <li>The balance does not earn interest. If you want to close your account while money remains in your wallet, contact support and we will help.</li>
        </ul>
      </section>

    </LegalPage>
  )
}
