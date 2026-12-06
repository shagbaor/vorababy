import type { Metadata } from 'next'
import { PHOTOS } from '@/lib/site/content'
import SiteShell from '@/components/site/site-shell'
import { AppButtons, HowItWorks, JoinPanels, PageHero, Services } from '@/components/site/sections'

export const metadata: Metadata = {
  title: 'Our Services: food, groceries, farm produce and delivery',
  description:
    'Order meals from local restaurants, shop for groceries, buy fresh produce from farmers, sell online as a merchant, and deliver with Vorapicks in Lagos.',
  alternates: { canonical: '/services' },
}

export default function ServicesPage() {
  return (
    <SiteShell>
      <PageHero
        photo={PHOTOS.foodSpread}
        eyebrow="Our services"
        title="A complete marketplace for food and agricultural commerce."
        text="Vorapicks brings meals, groceries and farm produce together with the merchants who sell them and the riders who deliver them."
      >
        <AppButtons />
      </PageHero>
      <Services detailed />
      <HowItWorks />
      <JoinPanels />
    </SiteShell>
  )
}
