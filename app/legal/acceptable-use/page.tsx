import type { Metadata } from 'next'
import Link from 'next/link'
import LegalPage, { COMPANY } from '../legal-page'

export const metadata: Metadata = {
  title: 'Acceptable Use Policy · Vorapicks',
  description: 'What you may and may not do, sell or deliver on Vorapicks.',
}

export default function AcceptableUsePolicy() {
  return (
    <LegalPage
      title="Acceptable Use Policy"
      updated="6 December 2026"
      intro={
        <p>
          Vorapicks is an online marketplace operated by {COMPANY.name} where buyers order food, fresh produce and groceries from restaurants, farms and
          market vendors (“sellers”), delivered by independent riders. This policy applies to everyone who uses the Vorapicks app or website: buyers,
          sellers and riders. By using Vorapicks you agree to it.
        </p>
      }
    >
      <section>
        <h2>1. Accounts and verification</h2>
        <ul>
          <li>Give accurate, up-to-date information, and keep one account per person or business.</li>
          <li>
            <strong>Sellers</strong> must verify their identity (NIN) and their business registration with the Corporate Affairs Commission (CAC) before they
            can receive orders or payouts.
          </li>
          <li>
            <strong>Riders</strong> must verify their identity (NIN, with a selfie and liveness check) and a valid driver’s licence before they can accept
            deliveries.
          </li>
          <li>
            Verification is checked against official records through our identity verification provider and reviewed by our team. We may ask for more
            documents, and we may refuse, suspend or close any account that fails or avoids verification.
          </li>
          <li>Keep your login and one-time codes secret. Vorapicks staff will never ask for them.</li>
        </ul>
      </section>

      <section>
        <h2>2. What may be sold</h2>
        <p>
          Sellers may list restaurant meals and drinks, fresh produce, meat, poultry and fish, grains and staples, groceries, and farm inputs such as animal
          feed, provided they are lawfully sold in Nigeria and the seller holds any licence or registration the item requires.
        </p>
      </section>

      <section>
        <h2>3. Prohibited items</h2>
        <p>You must not list, sell, buy or deliver:</p>
        <ul>
          <li>illegal drugs, controlled substances or drug paraphernalia;</li>
          <li>prescription-only medicines, or any medicine or health product not registered with NAFDAC;</li>
          <li>alcohol and tobacco products (not currently permitted on Vorapicks);</li>
          <li>weapons, ammunition, explosives or fireworks;</li>
          <li>pesticides, agrochemicals or veterinary products that are banned or not registered with NAFDAC;</li>
          <li>food that is expired, spoiled, contaminated, mislabelled or prepared in unsafe conditions;</li>
          <li>protected or endangered wildlife and products made from it;</li>
          <li>counterfeit, stolen or illegally obtained goods;</li>
          <li>hazardous materials, or anything else whose sale or delivery is against Nigerian law.</li>
        </ul>
      </section>

      <section>
        <h2>4. Seller responsibilities</h2>
        <ul>
          <li>Prepare, store and pack food hygienically and follow NAFDAC and state food safety rules.</li>
          <li>
            Describe items honestly: accurate names, photos, prices, units, stock and preparation times. Highlights such as “Organic”, “Pesticide free” or “Gluten free” must be true.
          </li>
          <li>Accept only orders you can fulfil, and hand orders only to the assigned rider after checking the handoff code.</li>
          <li>Respond to customer problems and disputes promptly and in good faith.</li>
        </ul>
      </section>

      <section>
        <h2>5. Rider responsibilities</h2>
        <ul>
          <li>Hold a valid licence, follow traffic laws and ride safely.</li>
          <li>Handle orders with care and deliver them sealed and on time.</li>
          <li>Share your location while a delivery is in progress, and use the handoff code exactly as the app shows.</li>
          <li>Never ask buyers or sellers for cash, tips or payments outside the app.</li>
        </ul>
      </section>

      <section>
        <h2>6. Prohibited conduct</h2>
        <p>You must not:</p>
        <ul>
          <li>ask for or make payments outside Vorapicks for orders placed through it;</li>
          <li>place fake orders, write fake or paid reviews, or manipulate ratings;</li>
          <li>share, guess or falsely enter a handoff code, or confirm a delivery that did not happen;</li>
          <li>make fraudulent payments, abuse refunds or chargebacks, or use stolen cards or accounts;</li>
          <li>use Vorapicks payments for any purpose other than genuine orders, including money laundering or fraud;</li>
          <li>harass, threaten or discriminate against any buyer, seller, rider or staff member;</li>
          <li>impersonate anyone, or create accounts to get around a suspension;</li>
          <li>hack, scrape, overload or interfere with the app, website or payment systems.</li>
        </ul>
      </section>

      <section>
        <h2>7. Payments</h2>
        <ul>
          <li>All payments for orders are made in the app by card or bank transfer and processed by Paystack.</li>
          <li>
            Each payment is split by Paystack at the moment it is made: the seller’s share goes directly to the seller’s verified bank account, and Vorapicks
            receives its commission and the delivery and service fees. See our <Link className="text-emerald-700 underline" href="/legal/payments">Payments Policy</Link>.
          </li>
          <li>The Vorapicks Wallet is spend-only: it cannot be withdrawn, and money cannot be sent between users.</li>
        </ul>
      </section>

      <section>
        <h2>8. Enforcement</h2>
        <p>
          If we believe this policy has been broken, we may remove listings or reviews, cancel and refund orders, limit or suspend an account, close it permanently, and report the matter to the police or other authorities. Where an account is suspended you can ask us to review the
          decision by contacting support.
        </p>
      </section>

      <section>
        <h2>9. Reporting a problem</h2>
        <p>
          Report unsafe items, suspicious activity or abuse through Help &amp; Support in the app or by email to{' '}
          <a className="text-emerald-700 underline" href={`mailto:${COMPANY.email}`}>
            {COMPANY.email}
          </a>
          . Order problems are covered by our <Link className="text-emerald-700 underline" href="/legal/returns-refunds">Returns &amp; Refunds Policy</Link>.
        </p>
      </section>

      <section>
        <h2>10. Changes</h2>
        <p>We may update this policy. The date above shows the latest version; continuing to use Vorapicks after a change means you accept it.</p>
      </section>
    </LegalPage>
  )
}
