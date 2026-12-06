import type { Metadata } from 'next'
import { BadgePercent, Bell, CreditCard, MapPin, MessageCircle, Truck } from 'lucide-react'
import SiteShell from '@/components/site/site-shell'
import { AppButtons, PageHero, PhoneShowcase } from '@/components/site/sections'
import { Container, SectionHeading } from '@/components/site/ui'

export const metadata: Metadata = {
  title: 'Get the Vorapicks App',
  description: 'Order meals, groceries and fresh farm produce from local merchants in Lagos. Use the Vorapicks web app now; Android and iOS apps are coming soon.',
  alternates: { canonical: '/download' },
}

const FEATURES = [
  { icon: MapPin, title: 'Shops that deliver to you', text: 'See restaurants, stores, traders and farmers that deliver to your address.' },
  { icon: BadgePercent, title: 'Fair, clear prices', text: 'Merchant prices with no markups, and every fee shown before you pay.' },
  { icon: CreditCard, title: 'Secure payments', text: 'Pay by card or bank transfer through Paystack.' },
  { icon: Truck, title: 'Live order tracking', text: 'Follow your rider on the map until your order arrives.' },
  { icon: MessageCircle, title: 'Chat with merchants', text: 'Ask questions and get updates directly in the app.' },
  { icon: Bell, title: 'Order updates', text: 'Notifications at every step, from accepted to delivered.' },
]

export default function DownloadPage() {
  return (
    <SiteShell>
      <PageHero
        eyebrow="Download the app"
        title={
          <>
            Your market, your meals, <span className="text-emerald-700">delivered.</span>
          </>
        }
        text="Your favourite meals, groceries and fresh produce are closer than ever. Start ordering today with the Vorapicks web app, which works in any phone or computer browser. Android and iOS apps are coming soon."
      >
        <AppButtons center />
      </PageHero>
      <PhoneShowcase />
      <section className="bg-white py-20 sm:py-28">
        <Container>
          <div className="vp-reveal">
            <SectionHeading eyebrow="In the app" title="Everything you need to order with confidence." />
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, i) => (
              <div key={f.title} className="vp-reveal flex gap-4 rounded-lg border border-vp-line p-6" style={{ '--vp-delay': `${(i % 3) * 80}ms` } as React.CSSProperties}>
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-vp-mint text-vp-primary">
                  <f.icon className="size-5" aria-hidden />
                </span>
                <div>
                  <h2 className="text-lg font-bold text-vp-ink">{f.title}</h2>
                  <p className="mt-1 text-[15px] leading-6 text-vp-muted">{f.text}</p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>
    </SiteShell>
  )
}
