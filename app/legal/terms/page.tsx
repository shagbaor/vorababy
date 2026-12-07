import type { Metadata } from 'next'
import Link from 'next/link'
import LegalPage, { COMPANY } from '../legal-page'

export const metadata: Metadata = {
  title: 'Terms of Service · Vorapicks',
  description: 'The terms for using the Vorapicks app and website as a buyer, seller or rider.',
}

const link = 'text-emerald-700 underline'

export default function TermsOfService() {
  return (
    <LegalPage
      title="Terms of Service"
      updated="6 December 2026"
      intro={
        <p>
          These terms apply to everyone who uses the Vorapicks app or website (vorapicks.com and app.vorapicks.com), operated by {COMPANY.name}, a company
          registered in Nigeria ({COMPANY.rc}). By creating an account or placing, accepting or delivering an order, you agree to them, together with our{' '}
          <Link className={link} href="/legal/payments">Payments Policy</Link>, <Link className={link} href="/legal/returns-refunds">Returns &amp; Refunds Policy</Link>,{' '}
          <Link className={link} href="/legal/delivery">Delivery Policy</Link>, <Link className={link} href="/legal/acceptable-use">Acceptable Use Policy</Link> and{' '}
          <Link className={link} href="/legal/privacy">Privacy Policy</Link>.
        </p>
      }
    >
      <section>
        <h2>1. What Vorapicks is</h2>
        <ul>
          <li>
            Vorapicks is an online marketplace. Restaurants, farms and market vendors (“sellers”) list food, produce and groceries; buyers order and pay for
            them; and Vorapicks delivers them through independent riders.
          </li>
          <li>
            When you buy, your contract for the items is with the seller, who is responsible for their quality, safety and description. Vorapicks provides the
            platform, takes payment for the order through Paystack, and provides the delivery service.
          </li>
        </ul>
      </section>

      <section>
        <h2>2. Your account</h2>
        <ul>
          <li>You must be at least 18 years old and able to enter into a binding contract.</li>
          <li>Give accurate information, keep it up to date, and keep your login and one-time codes secret. You are responsible for activity on your account.</li>
          <li>Sellers and riders must pass the identity and business checks described in our Acceptable Use Policy before they can sell or deliver.</li>
        </ul>
      </section>

      <section>
        <h2>3. Orders and prices</h2>
        <ul>
          <li>Prices are set by sellers and shown in naira. Delivery and service fees are shown before you pay.</li>
          <li>An order is placed only once your payment is confirmed. The seller may accept or reject it; if it is rejected, you are refunded in full.</li>
          <li>Photos are for illustration. Fresh produce can vary naturally in size and appearance.</li>
        </ul>
      </section>

      <section>
        <h2>4. Payments</h2>
        <ul>
          <li>Payments are made by card or bank transfer, processed by Paystack, or from your spend-only Vorapicks Wallet.</li>
          <li>
            Each payment is split at the moment it is made: the seller’s share goes directly to the seller through Paystack, and Vorapicks receives its
            commission and the delivery and service fees. Buyers may keep a spend-only Vorapicks Wallet, which cannot be withdrawn; Vorapicks does not hold funds for sellers or riders.
          </li>
          <li>
            Full details are in our <Link className={link} href="/legal/payments">Payments Policy</Link>.
          </li>
        </ul>
      </section>

      <section>
        <h2>5. Delivery</h2>
        <p>
          Orders are delivered by independent riders. Each order has a handoff code, which the buyer enters to confirm delivery. See our{' '}
          <Link className={link} href="/legal/delivery">Delivery Policy</Link>.
        </p>
      </section>

      <section>
        <h2>6. Cancellations and refunds</h2>
        <p>
          Cancellations, problems with orders and refunds are covered by our <Link className={link} href="/legal/returns-refunds">Returns &amp; Refunds Policy</Link>.
          Refunds are paid back to the original payment method through Paystack.
        </p>
      </section>

      <section>
        <h2>7. Sellers</h2>
        <ul>
          <li>You must hold any licence or registration your products need, and follow food safety rules.</li>
          <li>
            You agree that Vorapicks may set up a Paystack subaccount for you using your verified bank account, and that your share of each order (the item
            price less Vorapicks’ commission, currently 10%) is paid to you through it by Paystack.
          </li>
          <li>You must repay your share of any refund caused by a problem with your order.</li>
        </ul>
      </section>

      <section>
        <h2>8. Riders</h2>
        <ul>
          <li>You provide deliveries as an independent contractor, not as an employee of Vorapicks.</li>
          <li>
            Vorapicks pays you for each completed delivery, from its own funds, by bank transfer to your verified bank account. You do not hold a balance or
            wallet with Vorapicks.
          </li>
          <li>You are responsible for your vehicle, licence, insurance, safety and taxes.</li>
        </ul>
      </section>

      <section>
        <h2>9. Reviews and content</h2>
        <p>
          Reviews must be honest and about your own experience. You keep ownership of what you post, and allow Vorapicks to show it on the app and website. We
          may remove content that breaks our policies.
        </p>
      </section>

      <section>
        <h2>10. Suspension and closing accounts</h2>
        <p>
          We may suspend or close accounts that break these terms or our policies, or where the law requires. You can delete your account in the app once you
          have no orders in progress.
        </p>
      </section>

      <section>
        <h2>11. Liability</h2>
        <p>
          We work to keep Vorapicks available and accurate but cannot guarantee it will always be uninterrupted. To the extent the law allows, Vorapicks is not
          liable for indirect losses, and our total liability for an order is limited to the amount you paid for it. Nothing in these terms limits your rights
          under Nigerian consumer protection law, including the Federal Competition and Consumer Protection Act 2018.
        </p>
      </section>

      <section>
        <h2>12. Law and disputes</h2>
        <p>
          These terms are governed by the laws of the Federal Republic of Nigeria. If you have a complaint, contact us first and we will try to resolve it. Any
          dispute we cannot resolve together will be decided by the courts of Lagos State.
        </p>
      </section>

      <section>
        <h2>13. Changes</h2>
        <p>We may update these terms. The date above shows the latest version; continuing to use Vorapicks after a change means you accept it.</p>
      </section>
    </LegalPage>
  )
}
