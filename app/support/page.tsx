import type { Metadata } from 'next'
import Link from 'next/link'
import { FileText, MessageCircle, RotateCcw, Truck } from 'lucide-react'
import SiteShell from '@/components/site/site-shell'
import FaqList, { faqJsonLd } from '@/components/site/faq'
import { PageHero } from '@/components/site/sections'
import { ButtonLink, Container, SectionHeading } from '@/components/site/ui'
import { LINKS } from '@/lib/site/content'

export const metadata: Metadata = {
  title: 'Customer Support',
  description: 'Answers to common questions about ordering, payments, delivery and refunds on Vorapicks, and how to contact our support team.',
  alternates: { canonical: '/support' },
}

const FAQS = [
  { q: 'How do I place an order?', a: 'Open the Vorapicks app or web app, choose a shop that delivers to your address, add items to your cart and pay by card or bank transfer.' },
  { q: 'Which areas do you deliver to?', a: 'We are launching in Lagos. The app shows the shops that deliver to your address. See our Locations page for our planned launch areas.' },
  { q: 'How do I pay?', a: 'By debit or credit card or by bank transfer, processed securely by Paystack. Your order is placed once your payment is confirmed.' },
  { q: 'Can I track my order?', a: 'Yes. Once a rider picks up your order you can follow them on the map in the app until they arrive.' },
  { q: 'What is the handoff code?', a: 'Each order has a 4-digit code. When your order arrives, enter the code in the app to confirm delivery.' },
  { q: 'Something is wrong with my order. What do I do?', a: 'Open the order in the app and tap “Report a problem”. Add photos if you can. We aim to resolve cases within 72 hours, and refunds go back to the card or account you paid with.' },
  { q: 'Can I cancel an order?', a: 'You can cancel in the app before the merchant accepts it, for a full refund. After that, contact support as soon as possible.' },
  { q: 'How do I delete my account?', a: 'In the app, go to Profile → Settings → Delete account. Or email admin@vorapicks.com from the email address or phone number on your account. You must have no orders in progress. Full details: vorapicks.com/delete-account.' },
]

const LINKS_LIST = [
  { icon: RotateCcw, title: 'Returns & Refunds', href: '/legal/returns-refunds' },
  { icon: Truck, title: 'Delivery Policy', href: '/legal/delivery' },
  { icon: FileText, title: 'Payments Policy', href: '/legal/payments' },
  { icon: MessageCircle, title: 'Contact us', href: '/contact?topic=support' },
]

export default function SupportPage() {
  return (
    <SiteShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(FAQS)) }} />
      <PageHero eyebrow="Customer support" title="How can we help?" text="Find quick answers below, or get in touch with our support team.">
        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonLink href={LINKS.webApp} arrow>
            Open the app for order help
          </ButtonLink>
          <ButtonLink href="/contact?topic=support" variant="outline">
            Contact support
          </ButtonLink>
        </div>
      </PageHero>
      <section className="bg-white py-16 sm:py-24">
        <Container className="grid gap-12 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <SectionHeading eyebrow="Help topics" title="Useful links" />
            <ul className="mt-8 grid gap-3">
              {LINKS_LIST.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="flex items-center gap-4 rounded-2xl border border-vp-line p-4 font-bold text-vp-ink transition-colors hover:border-vp-secondary/40 hover:bg-vp-cream">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-vp-mint text-vp-primary">
                      <l.icon className="size-5" aria-hidden />
                    </span>
                    {l.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <FaqList items={FAQS} />
        </Container>
      </section>
    </SiteShell>
  )
}
