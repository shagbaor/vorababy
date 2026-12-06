'use client'

import dynamic from 'next/dynamic'

// Leaflet needs the browser, so the map loads on the client only.
const LagosMap = dynamic(() => import('@/components/site/lagos-map'), {
  ssr: false,
  loading: () => <div className="h-[560px] animate-pulse rounded-3xl bg-vp-mint" />,
})

export default function LagosMapLoader() {
  return <LagosMap />
}
