import type { Metadata } from 'next'
import Link from 'next/link'
import LegalPage, { COMPANY } from '../legal-page'

export const metadata: Metadata = {
  title: 'Returns & Refunds Policy · Vorapicks',
  description: 'Cancellations, refunds and disputes on Vorapicks.',
}

export default function ReturnsRefundsPolicy() {
  return (
    <LegalPage
      title="Returns & Refunds Policy"
      updated="6 December 2026"
      intro={
        <>
          <p>
            Most of what is sold on Vorapicks is fresh food and produce, which cannot be resold once delivered, so instead of physical returns we refund you
            when something goes wrong with your order.
          </p>
          <p className="mt-3">
            Refunds are always paid back to the card or bank account you paid with, through our payment processor, Paystack. Vorapicks does not keep wallets or
            store balances.
          </p>
        </>
      }
    >
      <section>
        <h2>1. Cancelling an order</h2>
        <ul>
          <li>
            <strong>Before the seller accepts it:</strong> cancel it in the app for a full refund, including delivery and service fees.
          </li>
          <li>
            <strong>After the seller accepts it:</strong> contact support as soon as possible. If the order has not been prepared yet, we will cancel it with a
            full refund. Orders that are already prepared or out for delivery usually cannot be cancelled.
          </li>
          <li>
            <strong>If the seller rejects your order or cannot fulfil it,</strong> it is cancelled and refunded in full automatically.
          </li>
          <li>
            <strong>If an item sells out while you are paying,</strong> your order is not placed and your payment is refunded in full automatically.
          </li>
          <li>
            <strong>Failed payments</strong> are not charged. If a payment is taken twice or for the wrong amount, the extra is refunded to you.
          </li>
        </ul>
      </section>

      <section>
        <h2>2. When you can get a refund</h2>
        <p>You can ask for a full or partial refund if your order:</p>
        <ul>
          <li>contains the wrong items;</li>
          <li>is missing items;</li>
          <li>arrives damaged, spoiled, or not as described (for example in quality, quantity or freshness);</li>
          <li>was not delivered; or</li>
          <li>arrived significantly later than the delivery time you chose.</li>
        </ul>
        <p>We do not refund for a change of mind once a correct order has been delivered.</p>
      </section>

      <section>
        <h2>3. How to report a problem</h2>
        <ol>
          <li>Open the order in the Vorapicks app and tap <strong>Report a problem</strong>.</li>
          <li>Choose what went wrong, describe it, and add photos (up to five) if you can.</li>
          <li>
            Report it as soon as you notice it, ideally <strong>before you enter the handoff code</strong> and no later than 48 hours after delivery. Entering
            the code confirms that your order was delivered; you can still report a problem with its contents afterwards within that time.
          </li>
        </ol>
      </section>

      <section>
        <h2>4. What happens next</h2>
        <ul>
          <li>Your report opens a case with our support team, and the seller is notified.</li>
          <li>We review the evidence from you, the seller and the rider, and may contact you for more details.</li>
          <li>We aim to resolve cases within 72 hours.</li>
          <li>If the problem is confirmed, we refund you in full or in part, depending on what went wrong. Otherwise we explain our decision.</li>
        </ul>
      </section>

      <section>
        <h2>5. How refunds are paid</h2>
        <ul>
          <li>Every refund goes back to the original payment method: the card you paid with, or the bank account you paid from by transfer.</li>
          <li>Refunds are made through Paystack and usually reach you within 5–10 business days, depending on your bank.</li>
          <li>You will get a notification in the app when your refund is on its way.</li>
        </ul>
      </section>

      <section>
        <h2>6. Sellers</h2>
        <p>
          Sellers receive their share of each order directly from Paystack when the buyer pays. If an order is refunded because of a problem the seller caused
          (for example missing, wrong or spoiled items, or an order they could not fulfil), the seller must repay their share of the refund to Vorapicks.
          Repeated problems may lead to action under our <Link className="text-emerald-700 underline" href="/legal/acceptable-use">Acceptable Use Policy</Link>.
        </p>
      </section>

      <section>
        <h2>7. Contact</h2>
        <p>
          For help with a cancellation, refund or problem with an order, use Help &amp; Support in the app or email{' '}
          <a className="text-emerald-700 underline" href={`mailto:${COMPANY.email}`}>
            {COMPANY.email}
          </a>
          . See also our <Link className="text-emerald-700 underline" href="/legal/payments">Payments Policy</Link> and{' '}
          <Link className="text-emerald-700 underline" href="/legal/delivery">Delivery Policy</Link>.
        </p>
      </section>
    </LegalPage>
  )
}
