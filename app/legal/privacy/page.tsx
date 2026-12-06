import type { Metadata } from 'next'
import Link from 'next/link'
import LegalPage, { COMPANY } from '../legal-page'

export const metadata: Metadata = {
  title: 'Privacy Policy · Vorapicks',
  description: 'What personal data Vorapicks collects, why, and your rights.',
}

const link = 'text-emerald-700 underline'

export default function PrivacyPolicy() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="6 December 2026"
      intro={
        <p>
          {COMPANY.name} (“Vorapicks”, “we”) respects your privacy. This policy explains what personal data we collect when you use the Vorapicks app or website,
          why we use it, who we share it with, and your rights under the Nigeria Data Protection Act 2023.
        </p>
      }
    >
      <section>
        <h2>1. What we collect</h2>
        <ul>
          <li>
            <strong>Account details:</strong> your name, phone number, email address, profile photo, and how you sign in (phone code, email or Google).
          </li>
          <li>
            <strong>Orders:</strong> what you buy or sell, delivery addresses and map pins, delivery times, notes, reviews and messages with sellers, riders and
            support.
          </li>
          <li>
            <strong>Location:</strong> for buyers, the delivery location you choose; for riders, your live location while you are online or delivering.
          </li>
          <li>
            <strong>Verification (sellers and riders):</strong> NIN, CAC details, driver’s licence, selfie and liveness check, and the documents you upload.
          </li>
          <li>
            <strong>Payments:</strong> payment references and status from Paystack, the card brand and last four digits of saved cards, and sellers’ and riders’
            bank account details for payouts. We never see or store full card numbers.
          </li>
          <li>
            <strong>Device data:</strong> device type, app version and a token for sending notifications.
          </li>
        </ul>
      </section>

      <section>
        <h2>2. If you sign in with Google</h2>
        <ul>
          <li>
            When you choose “Continue with Google”, we receive from Google only your name, email address and profile photo. We do not get your Google password
            or access to your Gmail, contacts, Drive or any other Google data.
          </li>
          <li>
            We use this information only to create and sign in to your Vorapicks account, show your name and photo in the app, and contact you about your
            orders and account.
          </li>
          <li>
            We do not sell it, use it for advertising, or share it with anyone except the service providers listed below that help us run Vorapicks. Our use
            of information received from Google follows the Google API Services User Data Policy, including its Limited Use requirements.
          </li>
          <li>You can remove Vorapicks’ access at any time in your Google Account settings, and delete your Vorapicks account in the app.</li>
        </ul>
      </section>

      <section>
        <h2>3. Why we use it</h2>
        <ul>
          <li>To create your account and let you buy, sell or deliver.</li>
          <li>To take payments, split them to sellers, pay riders and make refunds.</li>
          <li>To show shops that deliver to you, work out delivery fees, and let buyers follow their rider.</li>
          <li>To verify sellers and riders and keep the marketplace safe from fraud and abuse.</li>
          <li>To send order updates and, if you agree, news and offers (you can turn these off in Settings).</li>
          <li>To provide support, resolve problems and meet our legal obligations.</li>
        </ul>
      </section>

      <section>
        <h2>4. Who we share it with</h2>
        <ul>
          <li>
            <strong>Other users, only as needed for an order:</strong> sellers see your first name, items and delivery area; your rider sees your name, phone
            number and address while delivering.
          </li>
          <li>
            <strong>Service providers:</strong> Paystack (payments), our identity verification provider (seller and rider checks), Google Firebase and Google
            Cloud (accounts, storage and notifications), Google Maps (maps and addresses) and Vercel (website hosting).
          </li>
          <li>
            <strong>Authorities:</strong> when the law requires, or to prevent fraud or protect someone’s safety.
          </li>
        </ul>
        <p>We do not sell your personal data.</p>
      </section>

      <section>
        <h2>5. How long we keep it</h2>
        <p>
          We keep your account data while your account is open. When you delete your account, we delete your profile, addresses, saved cards and devices. We
          keep order and payment records for as long as Nigerian tax and financial laws require, and verification records as long as needed to prevent fraud.
        </p>
      </section>

      <section>
        <h2>6. Your rights</h2>
        <p>
          You can ask to see, correct, export or delete your personal data, object to its use, or withdraw consent at any time, by emailing{' '}
          <a className={link} href={`mailto:${COMPANY.email}`}>
            {COMPANY.email}
          </a>
          . You can also delete your account in the app. If you are not happy with our answer, you can complain to the Nigeria Data Protection Commission.
        </p>
      </section>

      <section>
        <h2>7. Security</h2>
        <p>
          Data is sent over encrypted connections and stored with access limited to the staff who need it. Payments are handled by Paystack, which is PCI DSS
          certified.
        </p>
      </section>

      <section>
        <h2>8. Changes</h2>
        <p>
          We may update this policy; the date above shows the latest version. See also our <Link className={link} href="/legal/terms">Terms of Service</Link>.
        </p>
      </section>
    </LegalPage>
  )
}
