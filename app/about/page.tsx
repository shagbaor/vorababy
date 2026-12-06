import type { Metadata } from 'next'
import SiteShell from '@/components/site/site-shell'
import Team from '@/components/team'
import { FairPrice, PageHero, Vision, WhatIs } from '@/components/site/sections'
import { Container } from '@/components/site/ui'
import { SITE, PHOTOS } from '@/lib/site/content'

export const metadata: Metadata = {
  title: 'About Vorapicks',
  description:
    'Vorapicks Ltd is building a connected ecosystem for food and agricultural commerce in Nigeria, linking consumers with farmers, market traders, restaurants, grocery stores, vendors and riders.',
  alternates: { canonical: '/about' },
}

export default function AboutPage() {
  return (
    <SiteShell>
      <PageHero
        photo={PHOTOS.cassavaHarvest}
        eyebrow="About Vorapicks"
        title="Connecting people to the people who feed them."
        text="Our mission is to connect people to the businesses and individuals who grow, sell, prepare and deliver their food."
      />
      <WhatIs />
      <Vision />
      <FairPrice />
      <Team />
      <section className="bg-vp-cream py-16">
        <Container>
          <dl className="vp-reveal grid gap-6 rounded-lg border border-vp-line bg-white p-6 sm:grid-cols-3 sm:p-8">
            <div>
              <dt className="text-sm text-vp-muted">Company</dt>
              <dd className="mt-1 font-bold text-vp-ink">
                {SITE.legalName} ({SITE.rc})
              </dd>
            </div>
            <div>
              <dt className="text-sm text-vp-muted">Registered address</dt>
              <dd className="mt-1 font-bold text-vp-ink">{SITE.address}</dd>
            </div>
            <div>
              <dt className="text-sm text-vp-muted">Contact</dt>
              <dd className="mt-1 font-bold text-vp-ink">
                <a href={`mailto:${SITE.email}`} className="hover:underline">
                  {SITE.email}
                </a>
              </dd>
            </div>
          </dl>
        </Container>
      </section>
    </SiteShell>
  )
}
