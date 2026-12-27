import type { Metadata } from 'next'
import LegalPage, { COMPANY } from '../legal/legal-page'

export const metadata: Metadata = {
  title: 'Delete your account · Vorapicks',
  description: 'How to delete your Vorapicks account, and what data is deleted or kept.',
}

const link = 'text-emerald-700 underline'

// Linked from the Google Play store listing (Data safety → delete account URL).
export default function DeleteAccountPage() {
  return (
    <LegalPage
      title="Delete your Vorapicks account"
      updated="27 December 2026"
      intro={
        <p>
          You can delete your Vorapicks account (the Vorapicks app by {COMPANY.name}) at any time, whether you are a buyer, seller or driver. Here is how, and
          what happens to your data.
        </p>
      }
    >
      <section>
        <h2>1. Delete it in the app</h2>
        <ol>
          <li>Open the Vorapicks app and sign in.</li>
          <li>
            Go to <strong>Profile → Settings</strong>.
          </li>
          <li>
            Scroll to <strong>Account</strong> and tap <strong>Delete account</strong>.
          </li>
          <li>
            Tap <strong>Delete</strong> to confirm. Your account is deleted straight away and you are signed out.
          </li>
        </ol>
      </section>

      <section>
        <h2>2. Or ask us by email</h2>
        <p>
          If you can&apos;t use the app, email{' '}
          <a className={link} href={`mailto:${COMPANY.email}?subject=Delete%20my%20Vorapicks%20account`}>
            {COMPANY.email}
          </a>{' '}
          with the subject &ldquo;Delete my account&rdquo;, from the email address on your account, or include the phone number you sign in with. We will check
          that the request comes from you, delete the account within 30 days, and confirm by email.
        </p>
        <p>An account can only be deleted when it has no orders in progress (being prepared or out for delivery). Finish or cancel them first.</p>
      </section>

      <section>
        <h2>3. What we delete</h2>
        <ul>
          <li>Your sign-in account and profile: name, phone number, email address and profile photo.</li>
          <li>Saved delivery addresses and saved cards (the payment tokens we hold from Paystack).</li>
          <li>Your cart, wishlist, notifications and the devices registered for push notifications.</li>
          <li>Identity-check records used for verification (NIN, CAC or driver&apos;s licence checks).</li>
          <li>For sellers: your shop is removed from Vorapicks and can no longer be found or ordered from. For drivers: your driver profile is deleted.</li>
          <li>Your support chat is closed and marked as belonging to a deleted account.</li>
        </ul>
      </section>

      <section>
        <h2>4. What we keep, and for how long</h2>
        <ul>
          <li>
            <strong>Order and payment records</strong> (what was ordered, amounts, dates and payment references) are kept for as long as Nigerian tax and
            financial laws require, because they are financial records. They are no longer linked to a profile.
          </li>
          <li>
            <strong>Fraud-prevention records</strong> are kept only as long as needed to prevent fraud and meet legal obligations.
          </li>
          <li>Reviews you wrote stay on the shop&apos;s page without your name or photo.</li>
        </ul>
        <p>
          Payments are processed by Paystack, which keeps its own transaction records under its own privacy policy. See our{' '}
          <a className={link} href="/legal/privacy">
            Privacy Policy
          </a>{' '}
          for more about how we handle your data.
        </p>
      </section>
    </LegalPage>
  )
}
