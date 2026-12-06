import type { Metadata } from 'next'
import Link from 'next/link'
import { PHOTOS } from '@/lib/site/content'
import SiteShell from '@/components/site/site-shell'
import FaqList from '@/components/site/faq'
import { FairPrice, PageHero } from '@/components/site/sections'
import { Container, SectionHeading } from '@/components/site/ui'

export const metadata: Metadata = {
  title: 'The Fair Price Promise',
  description: 'Good food. Fair prices. No surprises. Merchants set their own prices, Vorapicks adds no hidden markups, and every charge is shown before you pay.',
  alternates: { canonical: '/fair-price' },
}

const FAQS = [
  {
    q: 'Is the price in the app the same as in the shop?',
    a: 'Each merchant sets their own prices on Vorapicks. We do not add a markup to them. A merchant may choose different prices online, for example to cover packaging, and the price you see is always the one they set.',
  },
  {
    q: 'What fees will I pay?',
    a: (
      <>
        A delivery fee, based on the distance to you, and a small service fee per shop. Both are shown on their own lines before you pay. See our{' '}
        <Link className="text-vp-secondary underline" href="/legal/payments">
          Payments Policy
        </Link>
        .
      </>
    ),
  },
  { q: 'Do prices go up at busy times?', a: 'No. We do not use surge pricing or raise prices because of demand, time of day or where you live.' },
  {
    q: 'How does Vorapicks make money?',
    a: 'Merchants pay Vorapicks a commission on the items they sell, which comes out of their share, not on top of your price. Delivery and service fees cover delivery and running the platform.',
  },
  {
    q: 'What if something seems wrong with a price?',
    a: (
      <>
        Tell us through Help &amp; Support in the app or our{' '}
        <Link className="text-vp-secondary underline" href="/contact?topic=support">
          contact form
        </Link>{' '}
        and we will look into it.
      </>
    ),
  },
]

export default function FairPricePage() {
  return (
    <SiteShell>
      <PageHero
        photo={PHOTOS.freshProduce}
        eyebrow="Our commitment"
        title="Good Food. Fair Prices. No Surprises."
        text="Transparent pricing is at the heart of Vorapicks. Customers deserve fair prices, and merchants deserve to stay in control of their businesses."
      />
      <FairPrice withLink={false} />
      <section className="bg-vp-cream py-20 sm:py-28">
        <Container className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div className="vp-reveal">
            <SectionHeading eyebrow="Questions" title="Fair pricing, explained." />
          </div>
          <div className="vp-reveal">
            <FaqList items={FAQS} />
          </div>
        </Container>
      </section>
    </SiteShell>
  )
}
