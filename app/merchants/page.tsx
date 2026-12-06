import type { Metadata } from 'next'
import Link from 'next/link'
import { BarChart3, Check, ChefHat, Clock, Landmark, MapPin, ShieldCheck, Store, Tractor, Users } from 'lucide-react'
import SiteShell from '@/components/site/site-shell'
import { PageHero } from '@/components/site/sections'
import FaqList, { faqJsonLd } from '@/components/site/faq'
import SitePhoto from '@/components/site/photo'
import StepsList from '@/components/site/steps-list'
import { ButtonLink, Container, SectionHeading } from '@/components/site/ui'
import { LINKS, PHOTOS } from '@/lib/site/content'

export const metadata: Metadata = {
  title: 'Become a Merchant: sell food and farm produce online',
  description:
    'Farmers, market traders, restaurants, grocery stores and food vendors: open a free Vorapicks storefront, set your own prices and get paid straight to your bank account.',
  alternates: { canonical: '/merchants' },
}

const BENEFITS = [
  { icon: Users, title: 'Reach more customers', text: 'Be found by customers nearby who are looking for what you sell.' },
  { icon: Store, title: 'Your own digital storefront', text: 'List products or your menu with photos, prices and stock levels.' },
  { icon: ShieldCheck, title: 'You set your prices', text: 'Your prices are shown exactly as you set them. We never add a markup.' },
  { icon: Landmark, title: 'Paid at the point of sale', text: 'Your share of each order is split to your own Paystack subaccount when the customer pays.' },
  { icon: Clock, title: 'We handle delivery', text: 'A Vorapicks rider collects each order from you and delivers it.' },
  { icon: BarChart3, title: 'Simple tools', text: 'Accept orders, track deliveries and see your earnings in one app.' },
]

const TYPES = [
  {
    icon: ChefHat,
    photo: PHOTOS.jollofRice,
    title: 'Restaurants merchant',
    text: 'Restaurants, cafés, food joints, cloud kitchens and independent food vendors.',
  },
  {
    icon: Tractor,
    photo: PHOTOS.farmerHarvest,
    title: 'Farm / local markets merchant',
    text: 'Farmers, produce sellers, market traders, wholesalers, grocery stores and supermarkets.',
  },
]

const STEPS = [
  { title: 'Create your account', text: 'Open the Vorapicks app or web app and sign up with your phone number or email.' },
  { title: 'Choose “Seller”', text: 'Pick your merchant type: Restaurants, or Farm / Local Markets.' },
  { title: 'Verify your business', text: 'Confirm your identity (NIN) and business registration (CAC) in a few minutes.' },
  { title: 'Add your bank account', text: 'This sets up your Paystack subaccount, so your share of each sale is paid to you.' },
  { title: 'List your products', text: 'Add products or menu items with photos, prices and stock, and set your opening hours.' },
  { title: 'Start receiving orders', text: 'Accept orders, prepare them, and hand them to the rider with the order’s handoff code.' },
]

const FAQS = [
  { q: 'How much does it cost to join?', a: 'Joining and listing your products is free. Vorapicks takes a commission on the items you sell (currently 10%), which is deducted automatically when the customer pays.' },
  {
    q: 'When do I get paid?',
    a: 'Your share of each order goes to your own Paystack subaccount at the moment the customer pays, and Paystack settles it to your bank account on its normal settlement schedule.',
  },
  { q: 'Who sets the prices?', a: 'You do. Vorapicks does not add markups to your prices. Delivery and service fees are shown to the customer separately.' },
  { q: 'Do I need my own delivery riders?', a: 'No. Vorapicks riders pick up orders from you and deliver them to customers.' },
  { q: 'Which areas can I sell in?', a: 'We are launching in Lagos, starting with our planned launch areas on the Mainland and the Island. Customers see shops that deliver to their address.' },
  { q: 'What can I sell?', a: 'Food, meals, groceries, farm produce and other food items that are lawful to sell in Nigeria. See our Acceptable Use Policy for details.' },
]

export default function MerchantsPage() {
  return (
    <SiteShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(FAQS)) }} />
      <PageHero
        photo={PHOTOS.marketVendor}
        eyebrow="Become a merchant"
        title="Take your business beyond the physical marketplace."
        text="Farmers, market traders, restaurants, grocery stores and food vendors: reach more customers with a free Vorapicks storefront, at the prices you set."
      >
        <div className="flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row">
          <ButtonLink href={LINKS.merchantSignup}>Join as a Merchant</ButtonLink>
          <ButtonLink href="#how-to-join" variant="outline">
            How to join
          </ButtonLink>
        </div>
      </PageHero>

      <section className="bg-white py-20 sm:py-28">
        <Container>
          <div className="vp-reveal">
            <SectionHeading eyebrow="Why sell on Vorapicks" title="Grow without giving up control." />
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {BENEFITS.map((b, i) => (
              <div key={b.title} className="vp-reveal rounded-lg border border-vp-line bg-vp-cream p-6" style={{ '--vp-delay': `${(i % 3) * 80}ms` } as React.CSSProperties}>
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

      <section className="bg-vp-cream py-20 sm:py-28">
        <Container>
          <div className="vp-reveal">
            <SectionHeading eyebrow="Merchant types" title="Two ways to sell." text="Choose the one that fits your business when you sign up." />
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-2">
            {TYPES.map((t) => (
              <div key={t.title} className="vp-reveal overflow-hidden rounded-xl border border-vp-line bg-white">
                <SitePhoto photo={t.photo} className="aspect-[16/9]" />
                <div className="p-6 sm:p-8">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-vp-mint text-vp-primary">
                    <t.icon className="size-5" aria-hidden />
                  </span>
                  <h3 className="mt-4 text-2xl font-bold text-vp-ink">{t.title}</h3>
                  <p className="mt-2 text-[15px] leading-6 text-vp-muted">{t.text}</p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section id="how-to-join" className="bg-white py-20 sm:py-28">
        <Container>
          <div className="vp-reveal">
            <SectionHeading eyebrow="How to join" title="Start selling in six steps." />
          </div>
          <div className="mt-12">
            <StepsList steps={STEPS} />
          </div>
          <div className="vp-reveal mt-10 grid gap-6 rounded-lg bg-vp-mint p-6 sm:p-8 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <h3 className="text-xl font-bold text-vp-ink">What you need</h3>
              <ul className="mt-4 grid gap-2 text-[15px] text-vp-ink/85 sm:grid-cols-2">
                {['Your NIN', 'CAC business registration details', 'A bank account in your or your business’s name', 'Photos and prices of what you sell'].map((r) => (
                  <li key={r} className="flex gap-2">
                    <Check className="mt-1 size-4 shrink-0 text-vp-secondary" aria-hidden /> {r}
                  </li>
                ))}
              </ul>
            </div>
            <ButtonLink href={LINKS.merchantSignup} arrow>
              Join as a Merchant
            </ButtonLink>
          </div>
        </Container>
      </section>

      <section className="bg-vp-cream py-20 sm:py-28">
        <Container className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div className="vp-reveal">
            <SectionHeading eyebrow="Questions" title="Merchant FAQs" />
            <p className="mt-5 flex items-start gap-2 text-[15px] text-vp-muted">
              <MapPin className="mt-1 size-4 shrink-0 text-vp-secondary" aria-hidden />
              Have a question that’s not here?{' '}
              <Link href="/contact?topic=merchant" className="font-semibold text-vp-secondary underline underline-offset-4">
                Talk to our merchant team
              </Link>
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
