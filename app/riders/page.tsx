import type { Metadata } from 'next'
import Link from 'next/link'
import { Banknote, CalendarClock, Check, MapPinned, ShieldCheck, Smartphone } from 'lucide-react'
import SiteShell from '@/components/site/site-shell'
import { PageHero } from '@/components/site/sections'
import FaqList, { faqJsonLd } from '@/components/site/faq'
import StepsList from '@/components/site/steps-list'
import { ButtonLink, Container, SectionHeading } from '@/components/site/ui'
import { LINKS } from '@/lib/site/content'

export const metadata: Metadata = {
  title: 'Become a Delivery Rider in Lagos',
  description:
    'Join the Vorapicks delivery network as an independent rider in Lagos. Choose when you work, deliver food and groceries, and get paid to your bank after each completed delivery.',
  alternates: { canonical: '/riders' },
}

const BENEFITS = [
  { icon: CalendarClock, title: 'Work when you want', text: 'Go online when it suits you and accept the jobs you want.' },
  { icon: Banknote, title: 'Paid after each delivery', text: 'Vorapicks pays you by bank transfer once each delivery is completed.' },
  { icon: MapPinned, title: 'Jobs near you', text: 'See pickup and drop-off locations and the pay for each job before you accept.' },
  { icon: Smartphone, title: 'A dedicated rider app', text: 'Navigation, job details, handoff codes and your earnings, all in one place.' },
  { icon: ShieldCheck, title: 'Prepaid orders', text: 'Customers pay in the app, so you never collect cash on delivery.' },
]

const STEPS = [
  { title: 'Create your account', text: 'Sign up in the Vorapicks app or web app with your phone number or email.' },
  { title: 'Choose “Rider”', text: 'Select the rider role and tell us about yourself.' },
  { title: 'Get verified', text: 'Verify your identity (NIN, selfie and liveness check) and your valid driver’s licence.' },
  { title: 'Add your bank account', text: 'This is where your delivery pay is sent after each completed delivery.' },
  { title: 'Go online', text: 'Switch to online to start receiving delivery requests near you.' },
  { title: 'Pick up and deliver', text: 'Collect the order using the handoff code, deliver it, and get paid.' },
]

const FAQS = [
  { q: 'Am I an employee of Vorapicks?', a: 'No. Riders are independent contractors who choose when to work and which jobs to accept.' },
  { q: 'How and when am I paid?', a: 'Vorapicks pays you for each completed delivery by bank transfer to your verified bank account. You can see each payment in the app.' },
  { q: 'What do I need to join?', a: 'You must be 18 or older, with a valid NIN, a valid driver’s licence, a smartphone, a bank account in your own name and your own means of delivery.' },
  { q: 'Do I handle cash?', a: 'No. Every order is paid for in the app before it is sent to the merchant, and riders must never ask customers or merchants for payment.' },
  { q: 'Where can I deliver?', a: 'We are launching in Lagos, starting with our planned launch areas on the Mainland and the Island.' },
]

export default function RidersPage() {
  return (
    <SiteShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(FAQS)) }} />
      <PageHero
        eyebrow="Become a delivery partner"
        title="Deliver with Vorapicks. Earn on your schedule."
        text="Join our delivery network and become part of a growing marketplace connecting Lagos to the people who grow, sell and prepare its food."
      >
        <div className="flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row">
          <ButtonLink href={LINKS.riderSignup}>Become a Rider</ButtonLink>
          <ButtonLink href="#how-to-join" variant="outline">
            How to join
          </ButtonLink>
        </div>
      </PageHero>

      <section className="bg-white py-20 sm:py-28">
        <Container>
          <div className="vp-reveal">
            <SectionHeading eyebrow="Why ride with us" title="Simple, fair and flexible." />
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {BENEFITS.map((b, i) => (
              <div key={b.title} className="vp-reveal rounded-lg border border-vp-line bg-vp-cream p-6" style={{ '--vp-delay': `${i * 60}ms` } as React.CSSProperties}>
                <span className="flex size-12 items-center justify-center rounded-2xl bg-white text-vp-primary">
                  <b.icon className="size-6" aria-hidden />
                </span>
                <h3 className="mt-5 text-lg font-bold text-vp-ink">{b.title}</h3>
                <p className="mt-2 text-[15px] leading-6 text-vp-muted">{b.text}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section id="how-to-join" className="bg-vp-primary py-20 text-white sm:py-28">
        <Container>
          <div className="vp-reveal">
            <SectionHeading tone="light" eyebrow="How to join" title="On the road in six steps." />
          </div>
          <div className="mt-12">
            <StepsList steps={STEPS} tone="dark" />
          </div>
          <div className="vp-reveal mt-10 grid gap-6 rounded-lg bg-white p-6 text-vp-ink sm:p-8 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <h3 className="text-xl font-semibold">What you need</h3>
              <ul className="mt-4 grid gap-2 text-[15px] text-vp-ink/85 sm:grid-cols-2">
                {['18 years or older', 'Your NIN', 'A valid driver’s licence', 'A smartphone with data', 'A bank account in your name', 'Your own means of delivery'].map((r) => (
                  <li key={r} className="flex gap-2">
                    <Check className="mt-1 size-4 shrink-0 text-vp-secondary" aria-hidden /> {r}
                  </li>
                ))}
              </ul>
            </div>
            <ButtonLink href={LINKS.riderSignup} arrow>
              Become a Rider
            </ButtonLink>
          </div>
        </Container>
      </section>

      <section className="bg-vp-cream py-20 sm:py-28">
        <Container className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div className="vp-reveal">
            <SectionHeading eyebrow="Questions" title="Rider FAQs" />
            <p className="mt-5 text-[15px] text-vp-muted">
              Still unsure?{' '}
              <Link href="/contact?topic=rider" className="font-semibold text-vp-secondary underline underline-offset-4">
                Contact our rider team
              </Link>
              .
            </p>
          </div>
          <div className="vp-reveal">
            <FaqList items={FAQS} />
          </div>
        </Container>
      </section>
    </SiteShell>
  )
}
