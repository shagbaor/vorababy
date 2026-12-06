import type { Metadata } from 'next'
import Link from 'next/link'
import { Clock, LifeBuoy, Mail, MapPin, Phone } from 'lucide-react'
import SiteShell from '@/components/site/site-shell'
import ContactForm from '@/components/site/contact-form'
import { PageHero } from '@/components/site/sections'
import { Container } from '@/components/site/ui'
import { SITE } from '@/lib/site/content'

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Get in touch with Vorapicks about orders, selling on Vorapicks, becoming a rider, partnerships or bringing Vorapicks to your area.',
  alternates: { canonical: '/contact' },
}

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const { topic } = await searchParams
  const details = [
    { icon: Mail, label: 'Email', value: SITE.email, href: `mailto:${SITE.email}` },
    { icon: Phone, label: 'Phone', value: SITE.phone, href: `tel:${SITE.phoneIntl}` },
    { icon: MapPin, label: 'Office', value: SITE.address },
    { icon: Clock, label: 'Hours', value: 'Monday to Saturday, 9am to 6pm (WAT)' },
  ]
  return (
    <SiteShell>
      <PageHero eyebrow="Contact us" title="We’d love to hear from you." text="Customers, merchants, riders, partners and investors: send us a message and the right team will reply." />
      <section className="bg-white py-16 sm:py-24">
        <Container className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <div className="space-y-4">
            {details.map((d) => (
              <div key={d.label} className="flex gap-4 rounded-2xl border border-vp-line p-5">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-vp-mint text-vp-primary">
                  <d.icon className="size-5" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="text-sm text-vp-muted">{d.label}</p>
                  {d.href ? (
                    <a href={d.href} className="font-semibold break-words text-vp-ink hover:text-vp-secondary">
                      {d.value}
                    </a>
                  ) : (
                    <p className="font-bold text-vp-ink">{d.value}</p>
                  )}
                </div>
              </div>
            ))}
            <div className="flex gap-4 rounded-2xl bg-vp-primary p-5 text-white">
              <LifeBuoy className="mt-0.5 size-6 shrink-0 text-vp-accent" aria-hidden />
              <p className="text-[15px] leading-6 text-white/80">
                Need help with an order? The fastest way is <strong className="text-white">Help &amp; Support</strong> in the Vorapicks app. You can also read our{' '}
                <Link href="/support" className="font-semibold text-vp-accent underline">
                  support FAQs
                </Link>
                .
              </p>
            </div>
          </div>
          <ContactForm topic={topic} />
        </Container>
      </section>
    </SiteShell>
  )
}
