import SiteShell from '@/components/site/site-shell'
import { Audiences, FairPrice, Hero, HowItWorks, JoinPanels, Locations, Rewards, Services, PhotoStrip, Vision, WhatIs } from '@/components/site/sections'

export default function Home() {
  return (
    <SiteShell>
      <Hero />
      <WhatIs />
      <PhotoStrip />
      <Services />
      <Audiences />
      <FairPrice />
      <HowItWorks />
      <Locations />
      <Rewards />
      <JoinPanels />
      <Vision />
    </SiteShell>
  )
}
