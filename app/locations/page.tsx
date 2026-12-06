import type { Metadata } from 'next'
import { PHOTOS } from '@/lib/site/content'
import SiteShell from '@/components/site/site-shell'
import { Locations, PageHero } from '@/components/site/sections'
import { ButtonLink, Container } from '@/components/site/ui'

export const metadata: Metadata = {
  title: 'Locations: Lagos launch areas and expansion',
  description:
    'Vorapicks is launching in Lagos State, with planned coverage in Ikeja, Yaba, Surulere, Lekki Phase 1, Victoria Island, Ikoyi, Ajah and more, and plans for Abuja and other Nigerian cities.',
  alternates: { canonical: '/locations' },
}

export default function LocationsPage() {
  return (
    <SiteShell>
      <PageHero
        photo={PHOTOS.vegBaskets}
        eyebrow="Our locations"
        title="Starting in Lagos. Growing across Nigeria."
        text="Lagos State is our launch market. Explore the Mainland and Island areas we plan to serve first, and where we are heading next."
      />
      <Locations heading={false} />
      <section className="bg-white py-16 sm:py-20">
        <Container className="vp-reveal flex flex-col items-start justify-between gap-6 rounded-xl bg-vp-primary p-8 text-white sm:p-10 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-2xl font-semibold sm:text-3xl">Want Vorapicks in your area?</h2>
            <p className="mt-2 max-w-xl text-white/75">Tell us where you are. Requests from customers and merchants help us decide where to go next.</p>
          </div>
          <ButtonLink href="/contact?topic=location" variant="accent" arrow>
            Request your area
          </ButtonLink>
        </Container>
      </section>
    </SiteShell>
  )
}
