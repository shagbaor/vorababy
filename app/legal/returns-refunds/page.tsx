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
      updated="30 November 2026"
      intro={
        <>
          <p>
            Most of what is sold on Vorapicks is fresh food and produce, which cannot be resold once delivered. Instead of physical returns, we protect buyers
            with <strong>escrow</strong>: your payment is held by {COMPANY.name} and only released to the seller and rider when you confirm your order arrived,
            or automatically 48 hours after delivery if you have not reported a problem.
          </p>
          <p className="mt-3">If something is wrong with your order, tell us before the payment is released and we will put it right.</p>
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
            <strong>If the seller rejects your order or cannot fulfil it,</strong> it is cancelled and you are refunded in full automatically.
          </li>
          <li>
            <strong>Failed payments</strong> are not charged; if a bank transfer arrives for the wrong amount, the money is returned to you.
          </li>
        </ul>
      </section>

      <section>
        <h2>2. When you can get a refund</h2>
        <p>You can ask for a refund if your order:</p>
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
            Report it <strong>before you enter the handoff code</strong>, or within 48 hours of delivery at the latest. Entering the code confirms you received
            your order and releases the payment. If you notice a problem after confirming, contact support within 24 hours and we will review it case by case.
          </li>
        </ol>
      </section>

      <section>
        <h2>4. What happens next</h2>
        <ul>
          <li>Your report opens a dispute. The payment is frozen and the seller is notified.</li>
          <li>Our support team reviews the evidence from you, the seller and the rider, and may contact you for more details.</li>
          <li>We aim to resolve disputes within 72 hours.</li>
          <li>If the problem is confirmed, you are refunded. Otherwise the payment is released to the seller and rider.</li>
        </ul>
      </section>

      <section>
        <h2>5. How refunds are paid</h2>
        <ul>
          <li>Refunds are credited to your Vorapicks wallet straight away, and you can use them on any order.</li>
          <li>
            If you would rather have the money back on the card or account you paid with, contact support within 30 days of the refund. Refunds to cards or
            bank accounts are made through Paystack and usually take 5–10 business days to reach you, depending on your bank.
          </li>
        </ul>
      </section>

      <section>
        <h2>6. Split the Bill</h2>
        <p>
          If a group order is cancelled or does not collect everyone’s share in time, the order is not placed and every share already paid is returned to
          the person who paid it.
        </p>
      </section>

      <section>
        <h2>7. Sellers</h2>
        <p>
          Sellers are paid once an order is completed. If a refund is given because of a problem the seller caused, the seller is not paid for that order.
          Repeated problems may lead to action under our <Link className="text-emerald-700 underline" href="/legal/acceptable-use">Acceptable Use Policy</Link>.
        </p>
      </section>

      <section>
        <h2>8. Contact</h2>
        <p>
          For help with a cancellation, refund or dispute, use Help &amp; Support in the app or email{' '}
          <a className="text-emerald-700 underline" href={`mailto:${COMPANY.email}`}>
            {COMPANY.email}
          </a>
          . See also our <Link className="text-emerald-700 underline" href="/legal/delivery">Delivery Policy</Link>.
        </p>
      </section>
    </LegalPage>
  )
}
