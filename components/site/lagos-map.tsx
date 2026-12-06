'use client'

import 'leaflet/dist/leaflet.css'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { Map as LeafletMap, CircleMarker } from 'leaflet'
import { MapPin } from 'lucide-react'
import { cn } from '@/lib/utils'
import { AREAS, type Area } from '@/lib/site/content'

type Filter = 'All' | Area['region']

const COLORS: Record<Area['region'], string> = { Mainland: '#059669', Island: '#064e3b' }

// Interactive map of the Lagos service areas (OpenStreetMap tiles via Leaflet).
// Pick an area in the list or on the map to zoom to it.
export default function LagosMap() {
  const container = useRef<HTMLDivElement>(null)
  const map = useRef<LeafletMap | null>(null)
  const markers = useRef(new Map<string, CircleMarker>())
  const [filter, setFilter] = useState<Filter>('All')
  const [selected, setSelected] = useState<string | null>(null)
  const [ready, setReady] = useState(false)

  const visible = useMemo(() => AREAS.filter((a) => filter === 'All' || a.region === filter), [filter])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const L = (await import('leaflet')).default
      if (cancelled || !container.current || map.current) return
      const m = L.map(container.current, {
        center: [6.52, 3.40],
        zoom: 11,
        scrollWheelZoom: false,
        zoomControl: true,
        attributionControl: true,
      })
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 18,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(m)
      for (const area of AREAS) {
        const marker = L.circleMarker([area.lat, area.lng], {
          radius: 9,
          color: '#ffffff',
          weight: 3,
          fillColor: COLORS[area.region],
          fillOpacity: 1,
        })
          .bindTooltip(`<strong>${area.name}</strong><br/>${area.region} · ${area.status === 'live' ? 'Now delivering' : 'Planned launch area'}`, {
            direction: 'top',
            offset: [0, -8],
          })
          .on('click', () => setSelected(area.name))
          .addTo(m)
        // A soft halo marks the area around each pin.
        L.circle([area.lat, area.lng], { radius: 1400, stroke: false, fillColor: COLORS[area.region], fillOpacity: 0.12, interactive: false }).addTo(m)
        markers.current.set(area.name, marker)
      }
      m.fitBounds(L.latLngBounds(AREAS.map((a) => [a.lat, a.lng])).pad(0.12))
      map.current = m
      setReady(true)
    })()
    return () => {
      cancelled = true
      map.current?.remove()
      map.current = null
      markers.current.clear()
    }
  }, [])

  // Show only the chosen region's pins and fit the map to them.
  useEffect(() => {
    const m = map.current
    if (!m || !ready) return
    ;(async () => {
      const L = (await import('leaflet')).default
      for (const area of AREAS) {
        const marker = markers.current.get(area.name)
        if (!marker) continue
        const show = filter === 'All' || area.region === filter
        marker.setStyle({ opacity: show ? 1 : 0, fillOpacity: show ? 1 : 0 })
        if (show) marker.bringToFront()
      }
      m.flyToBounds(L.latLngBounds(visible.map((a) => [a.lat, a.lng])).pad(0.15), { duration: 0.6 })
      setSelected(null)
    })()
  }, [filter, ready, visible])

  useEffect(() => {
    const m = map.current
    if (!m || !selected) return
    const area = AREAS.find((a) => a.name === selected)
    const marker = markers.current.get(selected)
    if (!area || !marker) return
    m.flyTo([area.lat, area.lng], 13, { duration: 0.6 })
    marker.openTooltip()
  }, [selected])

  return (
    <div className="grid overflow-hidden rounded-lg border border-vp-line bg-white shadow-[0_24px_60px_-30px_rgba(15,61,46,0.35)] lg:grid-cols-[1fr_340px]">
      <div className="relative min-h-[360px] sm:min-h-[460px] lg:min-h-[560px]">
        <div ref={container} className="absolute inset-0 z-0" aria-label="Map of Vorapicks service areas in Lagos" role="region" />
        {!ready && <div className="absolute inset-0 animate-pulse bg-vp-mint" />}
        <div className="pointer-events-none absolute top-3 left-3 z-[500] hidden rounded-2xl bg-white/95 px-3 py-2 text-xs shadow sm:block">
          <p className="flex items-center gap-2">
            <span className="size-2.5 rounded-full" style={{ background: COLORS.Mainland }} /> Mainland
          </p>
          <p className="mt-1 flex items-center gap-2">
            <span className="size-2.5 rounded-full" style={{ background: COLORS.Island }} /> Island
          </p>
        </div>
      </div>

      <div className="flex flex-col border-t border-vp-line lg:border-t-0 lg:border-l">
        <div className="flex gap-2 p-4" role="tablist" aria-label="Filter by region">
          {(['All', 'Mainland', 'Island'] as Filter[]).map((f) => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={filter === f}
              onClick={() => setFilter(f)}
              className={cn(
                'min-h-10 flex-1 rounded-full px-3 text-sm font-semibold transition-colors',
                filter === f ? 'bg-vp-primary text-white' : 'bg-vp-cream text-vp-ink/75 hover:bg-vp-sand',
              )}
            >
              {f}
            </button>
          ))}
        </div>
        <ul className="grid max-h-[340px] grid-cols-2 gap-1 overflow-y-auto px-3 pb-4 sm:grid-cols-3 lg:max-h-none lg:flex-1 lg:grid-cols-1">
          {visible.map((area) => (
            <li key={area.name}>
              <button
                type="button"
                onClick={() => setSelected(area.name)}
                className={cn(
                  'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors',
                  selected === area.name ? 'bg-vp-mint' : 'hover:bg-vp-cream',
                )}
              >
                <MapPin className="size-4 shrink-0" style={{ color: COLORS[area.region] }} aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold text-vp-ink">{area.name}</span>
                  <span className="block text-xs text-vp-muted">
                    {area.region} · {area.status === 'live' ? 'Delivering now' : 'Planned'}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
