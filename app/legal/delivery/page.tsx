import type { Metadata } from 'next'
import Link from 'next/link'
import LegalPage, { COMPANY } from '../legal-page'

export const metadata: Metadata = {
  title: 'Delivery Policy · Vorapicks',
  description: 'How Vorapicks orders are prepared, delivered and handed over.',
}

export default function DeliveryPolicy() {
  return (
    <LegalPage
      title="Delivery Policy"
      updated="6 December 2026"
      intro={
        <p>
          This policy explains how orders placed on Vorapicks reach you. {COMPANY.name} is not a warehouse or fulfilment centre and holds no stock: each order
          is prepared by the seller you buy from and delivered to you by an independent, verified rider through the Vorapicks app.
        </p>
      }
    >
      <section>
        <h2>1. Who prepares and delivers your order</h2>
        <ul>
          <li>The restaurant, farm or market vendor prepares and packs your order.</li>
          <li>
            When it is ready, the nearest available rider accepts the delivery, collects it from the seller and brings it to your address. All riders have
            verified their identity and driver’s licence.
          </li>
          <li>If you order from more than one shop, each shop’s items are delivered separately.</li>
        </ul>
      </section>

      <section>
        <h2>2. Where we deliver</h2>
        <ul>
          <li>We deliver within 40 km of the seller, in the same city. Shops outside this range cannot be ordered from for your address.</li>
          <li>Vorapicks is launching in Lagos and will expand to other cities; the app only offers shops that can deliver to you.</li>
          <li>Please give a complete address and drop a pin on the map so your rider can find you.</li>
        </ul>
      </section>

      <section>
        <h2>3. Delivery times</h2>
        <ul>
          <li>
            At checkout you choose a delivery time: <strong>ASAP</strong> (usually within 1–2 hours), <strong>Today 12–2 PM</strong>, <strong>Today 4–6 PM</strong>{' '}
            or <strong>Tomorrow morning</strong>.
          </li>
          <li>Restaurants show an estimated preparation and delivery time on their page.</li>
          <li>Times are estimates. Traffic, weather and busy periods can cause delays; you can follow your rider live on the map.</li>
          <li>Shops that are closed cannot take ASAP orders; choose a later time instead.</li>
        </ul>
      </section>

      <section>
        <h2>4. Delivery and service fees</h2>
        <ul>
          <li>The delivery fee depends on distance: ₦500 covers the first 3 km, then ₦100 for each extra kilometre.</li>
          <li>A service fee of ₦50 applies to each shop’s order.</li>
          <li>All fees are shown in your order summary before you pay.</li>
          <li>
            The delivery fee is paid to Vorapicks for its delivery service. Riders are independent contractors whom Vorapicks pays separately, from its own
            funds, for each completed delivery.
          </li>
        </ul>
      </section>

      <section>
        <h2>5. Tracking your order</h2>
        <p>
          Your order moves through these stages in the app, and you are notified at each one: Order placed → Confirmed by the seller → Being prepared → Ready
          for pickup → Out for delivery → Delivered.
        </p>
      </section>

      <section>
        <h2>6. Handover and the handoff code</h2>
        <ul>
          <li>Every order has a 4-digit handoff code. The rider must give the seller the code before collecting your order.</li>
          <li>
            When your order arrives, the rider tells you the code and you enter it in the app. <strong>Check your items before you enter the code</strong>:
            entering it confirms you received the order and completes it.
          </li>
          <li>For your security, after five incorrect attempts the order is locked and our support team is alerted.</li>
        </ul>
      </section>

      <section>
        <h2>7. If you are not available</h2>
        <p>
          Keep your phone reachable while your order is on its way. If the rider cannot reach you or find your address, they will contact you and our support
          team. If the delivery still cannot be completed because the address was wrong or no one was available, the order may be cancelled; any refund is
          handled under our <Link className="text-emerald-700 underline" href="/legal/returns-refunds">Returns &amp; Refunds Policy</Link>.
        </p>
      </section>

      <section>
        <h2>8. Problems with a delivery</h2>
        <p>
          If your order is late, incomplete, damaged or not delivered, use <strong>Report a problem</strong> on the order in the app and our team will look into
          it. See the <Link className="text-emerald-700 underline" href="/legal/returns-refunds">Returns &amp; Refunds Policy</Link> for
          details.
        </p>
      </section>
    </LegalPage>
  )
}
