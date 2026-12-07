import Link from 'next/link'
import { ArrowRight, Bike, Check, Gift, Leaf, Receipt, Search, ShoppingBag, Smile, Store, Truck } from 'lucide-react'
import { AUDIENCE_ICONS, SERVICE_ICONS } from '@/components/site/icons'
import { ButtonLink, Container, SectionHeading } from '@/components/site/ui'
import LagosMapLoader from '@/components/site/lagos-map-loader'
import { AREAS, AUDIENCES, EXPANSION, FAIR_PRICE, LINKS, PHOTOS, REWARDS, SERVICE_PHOTOS, SERVICES, STEPS, naira, type Photo } from '@/lib/site/content'
import SitePhoto from '@/components/site/photo'
import { cn } from '@/lib/utils'

// The look follows the original vorapicks.com: white and light-grey bands,
// centred bold headings, emerald-900 with amber highlights, simple bordered
// cards with ✓ lists, and the app shown in phone mockups.

const band = 'py-12 sm:py-16 lg:py-20'

function Tick() {
  return <span className="mt-0.5 shrink-0 font-bold text-emerald-600">✓</span>
}

// ---------------------------------------------------------------------------
// Phone mockups (the app's home screen), as on the original site.

export function PhoneShowcase({ className }: { className?: string }) {
  return (
    <section className={cn('bg-gray-50 px-4 py-8 sm:px-6 sm:py-12 lg:px-8', className)}>
      <div className="mx-auto max-w-6xl">
        {/* eslint-disable @next/next/no-img-element */}
        <div className="relative hidden h-96 items-end justify-center gap-8 sm:flex lg:h-[500px]">
          <div className="relative w-32 -rotate-12 overflow-hidden rounded-3xl shadow-2xl lg:w-40">
            <img src="/phone-mockup.png" alt="" className="h-auto w-full" />
          </div>
          <div className="relative z-10 w-40 overflow-hidden rounded-3xl shadow-2xl lg:w-48">
            <img src="/phone-mockup.png" alt="The Vorapicks app home screen" className="h-auto w-full" />
          </div>
          <div className="relative w-32 rotate-12 overflow-hidden rounded-3xl shadow-2xl lg:w-40">
            <img src="/phone-mockup.png" alt="" className="h-auto w-full" />
          </div>
        </div>
        <div className="flex justify-center sm:hidden">
          <div className="relative w-40 overflow-hidden rounded-3xl shadow-2xl">
            <img src="/phone-mockup.png" alt="The Vorapicks app home screen" className="h-auto w-full" />
          </div>
        </div>
      </div>
    </section>
  )
}

// ---------------------------------------------------------------------------
// 1. Hero

export function Hero() {
  return (
    <>
      <section className="px-4 py-12 sm:px-6 sm:py-20 lg:px-8">
        <div className="vp-reveal mx-auto max-w-4xl text-center">
          <p className="mb-4 text-xs font-semibold tracking-wide text-emerald-600 uppercase sm:text-sm">Food. Groceries. Fresh from the people who sell them.</p>
          <h1 className="mb-4 text-3xl leading-tight font-bold text-balance text-gray-900 sm:mb-6 sm:text-5xl lg:text-6xl">
            Everything Food. Everything Local. <span className="text-emerald-700">All in One Place.</span>
          </h1>
          <p className="mx-auto mb-8 max-w-2xl px-2 text-base leading-relaxed text-gray-600 sm:mb-12 sm:text-lg">
            From fresh farm produce and everyday groceries to restaurant meals, Vorapicks connects you directly to the people who grow, sell and prepare
            your food, with convenient delivery to your doorstep.
          </p>
          <div className="flex w-full flex-col items-center justify-center gap-3 px-2 sm:flex-row sm:flex-wrap sm:gap-4 sm:px-0">
            <ButtonLink href="/download">Download the App</ButtonLink>
            <ButtonLink href="/merchants" variant="black">
              Become a Merchant
            </ButtonLink>
            <ButtonLink href="/riders" variant="outline">
              Become a Delivery Partner
            </ButtonLink>
          </div>
          <p className="mx-auto mt-5 max-w-xl text-sm text-gray-600">
            {'Our Android and iOS apps are coming soon. You can already '}
            <a href={LINKS.webApp} className="font-semibold text-emerald-900 underline underline-offset-4 hover:text-emerald-700">
              sign up or log in on the web
            </a>
            {' as a buyer, merchant or rider.'}
          </p>
        </div>
      </section>
      <PhoneShowcase />
    </>
  )
}

// ---------------------------------------------------------------------------
// 2. What is Vorapicks?

const ECOSYSTEM = [
  { label: 'Customers', icon: ShoppingBag },
  { label: 'Farmers', icon: Leaf },
  { label: 'Market traders', icon: Store },
  { label: 'Restaurants', icon: Smile },
  { label: 'Grocery stores', icon: Receipt },
  { label: 'Delivery riders', icon: Truck },
]

export function WhatIs() {
  return (
    <section id="what-is-vorapicks" className={cn('bg-white', band)}>
      <Container>
        <div className="vp-reveal">
          <SectionHeading
            title="What Is Vorapicks?"
            text="Vorapicks is not just another delivery app. It is a connected marketplace that brings the people who grow, sell, cook and deliver food together with the people who eat it."
          />
        </div>
        <div className="mt-10 grid items-center gap-10 sm:mt-12 lg:grid-cols-2">
          <div className="vp-reveal relative mx-auto aspect-square w-full max-w-[460px]">
            <svg viewBox="0 0 400 400" className="absolute inset-0 size-full" aria-hidden>
              <circle cx="200" cy="200" r="150" fill="none" stroke="#e5e7eb" strokeDasharray="4 6" />
              <circle cx="200" cy="200" r="95" fill="#ecfdf5" />
              {ECOSYSTEM.map((_, i) => {
                const a = (i / ECOSYSTEM.length) * Math.PI * 2 - Math.PI / 2
                return <line key={i} x1="200" y1="200" x2={200 + Math.cos(a) * 150} y2={200 + Math.sin(a) * 150} stroke="#059669" strokeOpacity="0.35" strokeWidth="1.5" />
              })}
            </svg>
            <div className="absolute top-1/2 left-1/2 flex size-[34%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full bg-emerald-900 text-center text-white shadow-xl">
              <span className="text-lg font-semibold sm:text-xl">vorapicks</span>
              <span className="mt-0.5 hidden text-xs text-emerald-200 sm:block">one connected marketplace</span>
            </div>
            {ECOSYSTEM.map((node, i) => {
              const a = (i / ECOSYSTEM.length) * Math.PI * 2 - Math.PI / 2
              const Icon = node.icon
              return (
                <div
                  key={node.label}
                  className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1.5"
                  style={{ left: `${50 + Math.cos(a) * 37.5}%`, top: `${50 + Math.sin(a) * 37.5}%` }}
                >
                  <span className="flex size-11 items-center justify-center rounded-xl border border-gray-200 bg-white text-emerald-800 shadow-md sm:size-14">
                    <Icon className="size-5 sm:size-6" aria-hidden />
                  </span>
                  <span className="rounded-full bg-white/90 px-2 text-xs font-semibold whitespace-nowrap text-gray-900 sm:text-sm">{node.label}</span>
                </div>
              )
            })}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ['Buy', 'Meals, groceries and fresh produce from verified local merchants.'],
              ['Sell', 'Farmers, traders, restaurants and stores open a digital storefront.'],
              ['Deliver', 'Independent riders pick up and deliver orders across the city.'],
              ['Trust', 'Secure payments, clear prices and a handoff code on every order.'],
            ].map(([t, d]) => (
              <div key={t} className="vp-reveal rounded-lg border border-gray-200 bg-white p-4 transition hover:shadow-lg sm:p-6">
                <h3 className="text-lg font-bold text-gray-900 sm:text-xl">{t}</h3>
                <p className="mt-2 text-sm text-gray-600 sm:text-base">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  )
}

// ---------------------------------------------------------------------------
// The people behind the food: a photo strip.

const PEOPLE: { photo: Photo; label: string }[] = [
  { photo: PHOTOS.jollofRice, label: 'Food vendors' },
  { photo: PHOTOS.groceryShopper, label: 'Shoppers' },
  { photo: PHOTOS.cassavaHarvest, label: 'Farmers' },
  { photo: PHOTOS.tomatoSeller, label: 'Market traders' },
]

export function PhotoStrip() {
  return (
    <section className={cn('bg-white pt-0', band)} aria-label="The people Vorapicks connects">
      <Container>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {PEOPLE.map((p, i) => (
            <figure key={p.label} className="vp-reveal relative overflow-hidden rounded-lg" style={{ '--vp-delay': `${i * 80}ms` } as React.CSSProperties}>
              <SitePhoto photo={p.photo} className="aspect-[4/5] transition duration-500 hover:scale-[1.03]" />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-3 pt-10 pb-3 text-sm font-semibold text-white sm:px-4 sm:text-base">
                {p.label}
              </figcaption>
            </figure>
          ))}
        </div>
      </Container>
    </section>
  )
}

// ---------------------------------------------------------------------------
// 3. Services

export function Services({ detailed = false }: { detailed?: boolean }) {
  return (
    <section id="services" className={cn('bg-slate-50', band)}>
      <Container>
        <div className="vp-reveal">
          <SectionHeading
            title="Our Services"
            text="Whether you are buying dinner, stocking your kitchen, selling your harvest or delivering orders, there is a place for you on Vorapicks."
          />
        </div>
        <div className="mt-8 grid grid-cols-1 gap-4 sm:mt-12 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((s) => {
            const Icon = SERVICE_ICONS[s.key]
            return (
              <article key={s.key} id={s.key} className="vp-reveal flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white transition hover:shadow-lg">
                <div className="relative">
                  {SERVICE_PHOTOS[s.key] ? (
                    <SitePhoto photo={SERVICE_PHOTOS[s.key]!} className="aspect-[16/10]" />
                  ) : (
                    <div className="flex aspect-[16/10] items-center justify-center bg-emerald-900">
                      <Icon className="size-16 text-amber-400" strokeWidth={1.5} aria-hidden />
                    </div>
                  )}
                  <span className="absolute -bottom-5 left-4 flex size-11 items-center justify-center rounded-lg border border-white bg-emerald-50 text-emerald-800 shadow-md sm:left-6">
                    <Icon className="size-5" aria-hidden />
                  </span>
                </div>
                <div className="flex-1 p-4 pt-8 sm:p-6 sm:pt-9">
                <h3 className="mb-2 text-lg font-bold text-slate-900 sm:text-2xl">{s.title}</h3>
                <p className="mb-4 text-sm text-slate-600 sm:text-base">{s.summary}</p>
                <ul className="space-y-1.5 sm:space-y-2">
                  {s.points.map((p) => (
                    <li key={p} className="flex items-start gap-2 text-sm sm:text-base">
                      <Tick />
                      <span className="text-slate-700">{p}</span>
                    </li>
                  ))}
                </ul>
                </div>
              </article>
            )
          })}
        </div>
        {!detailed && (
          <div className="mt-8 text-center sm:mt-10">
            <ButtonLink href="/services" variant="outline">
              Explore all services
            </ButtonLink>
          </div>
        )}
      </Container>
    </section>
  )
}

// ---------------------------------------------------------------------------
// 4. Who we serve

export function Audiences() {
  return (
    <section id="who-we-serve" className={cn('bg-white', band)}>
      <Container>
        <div className="vp-reveal">
          <SectionHeading title="Who We Serve" text="From the family ordering dinner to the farmer selling this week’s harvest, Vorapicks works for every side of the market." />
        </div>
        <div className="mt-8 grid grid-cols-1 gap-4 sm:mt-12 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
          {AUDIENCES.map((a, i) => {
            const Icon = AUDIENCE_ICONS[a.key]
            const featured = i === 0
            return (
              <Link
                key={a.key}
                href={a.href}
                className={cn(
                  'vp-reveal group flex flex-col rounded-lg border p-4 transition hover:shadow-lg sm:p-6',
                  featured ? 'border-emerald-900 bg-emerald-900 text-white sm:col-span-2 lg:col-span-1' : 'border-gray-200 bg-white',
                )}
              >
                <span className={cn('flex size-11 items-center justify-center rounded-lg', featured ? 'bg-white/10 text-amber-400' : 'bg-emerald-50 text-emerald-800')}>
                  <Icon className="size-5" aria-hidden />
                </span>
                <h3 className={cn('mt-4 text-lg font-bold sm:text-xl', featured ? 'text-white' : 'text-gray-900')}>{a.title}</h3>
                <p className={cn('mt-2 flex-1 text-sm sm:text-base', featured ? 'text-emerald-100' : 'text-gray-600')}>{a.text}</p>
                <span className={cn('mt-4 inline-flex items-center gap-1.5 text-sm font-semibold', featured ? 'text-amber-400' : 'text-emerald-700')}>
                  {a.cta} <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </span>
              </Link>
            )
          })}
        </div>
      </Container>
    </section>
  )
}

// ---------------------------------------------------------------------------
// 5. Fair Price Promise (in the dark emerald panel style of the original CTA)

export function FairPrice({ withLink = true }: { withLink?: boolean }) {
  return (
    <section id="fair-price" className={cn('bg-white', band)}>
      <Container>
        <div className="vp-reveal overflow-hidden rounded-xl bg-emerald-900 px-5 py-10 sm:rounded-2xl sm:px-8 md:px-12 md:py-16">
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
            <div>
              <p className="mb-3 text-xs font-semibold text-emerald-300 uppercase sm:mb-4 sm:text-sm">The Fair Price Promise</p>
              <h2 className="mb-4 text-3xl leading-tight font-bold text-balance text-white sm:mb-6 sm:text-4xl lg:text-5xl">
                Good Food.
                <br />
                Fair Prices.
                <br />
                <span className="text-amber-400">No Surprises.</span>
              </h2>
              <p className="mb-8 max-w-md text-sm leading-relaxed text-emerald-100 sm:text-base lg:text-lg">
                You deserve to pay a fair price for your food. Merchants deserve to stay in control of their business. Our promise protects both.
              </p>
              <div className="rounded-xl bg-white p-5 text-gray-900 shadow-2xl sm:p-6">
                <p className="text-xs font-semibold text-gray-500 uppercase">Illustrative checkout</p>
                <dl className="mt-4 space-y-3 text-sm sm:text-base">
                  <div className="flex justify-between gap-4">
                    <dt>Items, at the merchant’s own prices</dt>
                    <dd className="font-semibold">{naira(8500)}</dd>
                  </div>
                  <div className="flex justify-between gap-4 text-gray-600">
                    <dt>Delivery fee (shown before you pay)</dt>
                    <dd>{naira(1200)}</dd>
                  </div>
                  <div className="flex justify-between gap-4 text-gray-600">
                    <dt>Service fee (shown before you pay)</dt>
                    <dd>{naira(200)}</dd>
                  </div>
                  <div className="flex justify-between gap-4 border-t border-dashed border-gray-200 pt-3 font-bold">
                    <dt>You pay</dt>
                    <dd>{naira(9900)}</dd>
                  </div>
                </dl>
                <p className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-900">✓ No markup is added to the merchant’s prices.</p>
              </div>
            </div>
            <div>
              <ul className="space-y-3 sm:space-y-4">
                {FAIR_PRICE.map((item) => (
                  <li key={item.title} className="rounded-lg border border-white/10 bg-white/5 p-4 sm:p-5">
                    <h3 className="flex items-start gap-2 text-base font-bold text-white sm:text-lg">
                      <span className="text-amber-400">✓</span> {item.title}
                    </h3>
                    <p className="mt-1 pl-5 text-sm text-emerald-100 sm:text-base">{item.text}</p>
                  </li>
                ))}
              </ul>
              {withLink && (
                <div className="mt-6">
                  <ButtonLink href="/fair-price" variant="white">
                    Read the Fair Price Promise
                  </ButtonLink>
                </div>
              )}
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}

// ---------------------------------------------------------------------------
// 6. How it works

const STEP_ICONS = [Search, ShoppingBag, Store, Bike, Smile]

export function HowItWorks() {
  return (
    <section id="how-it-works" className={cn('bg-gray-50', band)}>
      <Container>
        <div className="vp-reveal">
          <SectionHeading title="How Vorapicks Works" text="From the people who grow, sell and prepare your food, to your door in five simple steps." />
        </div>
        <ol className="relative mt-10 grid gap-8 sm:mt-14 sm:grid-cols-2 lg:grid-cols-5 lg:gap-4">
          <div className="absolute top-7 right-[10%] left-[10%] hidden h-px bg-emerald-200 lg:block" aria-hidden />
          {STEPS.map((step, i) => {
            const Icon = STEP_ICONS[i]
            return (
              <li key={step.title} className="vp-reveal relative flex flex-col items-center text-center">
                <span className="relative flex size-14 items-center justify-center rounded-full bg-emerald-900 text-white shadow-lg">
                  <Icon className="size-6" aria-hidden />
                  <span className="absolute -top-1 -right-1 flex size-6 items-center justify-center rounded-full bg-amber-400 text-xs font-bold text-emerald-950">{i + 1}</span>
                </span>
                <h3 className="mt-4 text-lg font-bold text-gray-900 sm:text-xl">{step.title}</h3>
                <p className="mt-2 max-w-[240px] text-sm text-gray-600 sm:text-base">{step.text}</p>
              </li>
            )
          })}
        </ol>
      </Container>
    </section>
  )
}

// ---------------------------------------------------------------------------
// 7. Locations

export function Locations({ heading = true }: { heading?: boolean }) {
  const mainland = AREAS.filter((a) => a.region === 'Mainland')
  const island = AREAS.filter((a) => a.region === 'Island')
  const live = AREAS.some((a) => a.status === 'live')
  return (
    <section id="locations" className={cn('bg-white', band)}>
      <Container>
        {heading && (
          <div className="vp-reveal">
            <SectionHeading title="Our Locations" text="Lagos State is our launch market. These are the areas we are preparing to serve first, before we grow across Nigeria." />
          </div>
        )}
        <div className={cn('vp-reveal', heading && 'mt-8 sm:mt-12')}>
          <LagosMapLoader />
        </div>
        <p className="mt-4 text-center text-sm text-gray-600">
          {live
            ? 'Areas marked “Delivering now” are live. Other areas are planned launch areas, and coverage there is not yet confirmed.'
            : 'These are planned launch areas. Coverage in each area is not yet confirmed; the app shows which shops deliver to your address.'}
        </p>
        <div className="mt-8 grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-3">
          {[
            { title: 'Mainland Lagos', areas: mainland.map((a) => a.name) },
            { title: 'Island Lagos', areas: island.map((a) => a.name) },
          ].map((g) => (
            <div key={g.title} className="vp-reveal rounded-lg border border-gray-200 bg-white p-4 sm:p-6">
              <p className="text-xs font-semibold text-emerald-600 uppercase">Planned launch areas</p>
              <h3 className="mt-1 text-lg font-bold text-gray-900 sm:text-xl">{g.title}</h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {g.areas.map((n) => (
                  <li key={n} className="rounded bg-emerald-50 px-2 py-1 text-xs whitespace-nowrap text-emerald-700 sm:text-sm">
                    {n}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="vp-reveal rounded-lg bg-emerald-900 p-4 text-white sm:p-6">
            <p className="text-xs font-semibold text-emerald-300 uppercase">Coming next</p>
            <h3 className="mt-1 text-lg font-bold sm:text-xl">Future expansion</h3>
            <ul className="mt-4 space-y-3">
              {EXPANSION.map((e) => (
                <li key={e.name}>
                  <p className="font-semibold text-amber-400">{e.name}</p>
                  <p className="text-sm text-emerald-100">{e.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
        {heading && (
          <div className="mt-8 text-center">
            <ButtonLink href="/locations" variant="outline">
              Locations &amp; expansion
            </ButtonLink>
          </div>
        )}
      </Container>
    </section>
  )
}

// ---------------------------------------------------------------------------
// 8. Rewards

export function Rewards({ withLink = true }: { withLink?: boolean }) {
  const plates = Array.from({ length: REWARDS.rewardOrder }, (_, i) => i + 1)
  return (
    <section id="rewards" className={cn('bg-gray-50', band)}>
      <Container>
        <div className="vp-reveal">
          <SectionHeading
            title={
              <>
                We Reward You With <span className="text-emerald-700">Food</span>, Not Points.
              </>
            }
            text={`Complete ${REWARDS.qualifyingOrders} qualifying orders within a ${REWARDS.windowDays}-day reward campaign, each with a subtotal of at least ${naira(REWARDS.minSubtotal)}, and one item on order ${REWARDS.rewardOrder}, worth up to ${naira(REWARDS.maxReward)}, is on us.`}
          />
        </div>
        <div className="mt-8 grid items-center gap-8 sm:mt-12 lg:grid-cols-2 lg:gap-12">
          <div className="vp-reveal rounded-lg border border-gray-200 bg-white p-4 sm:p-6">
            <h3 className="text-lg font-bold text-gray-900 sm:text-2xl">How the reward works</h3>
            <ul className="mt-4 space-y-2 sm:space-y-3">
              {[
                `A qualifying order has a subtotal (items only) of ${naira(REWARDS.minSubtotal)} or more.`,
                `Complete ${REWARDS.qualifyingOrders} qualifying orders within ${REWARDS.windowDays} days.`,
                `Your ${REWARDS.rewardOrder}th order (${naira(REWARDS.minSubtotal)} or more) includes one item free, worth up to ${naira(REWARDS.maxReward)}. Delivery fees still apply.`,
                'It is recurring, not a one-time reward: when a campaign ends, the next one begins.',
              ].map((t) => (
                <li key={t} className="flex items-start gap-2 text-sm text-gray-700 sm:text-base">
                  <Tick /> {t}
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm text-gray-500">
              Subject to the programme’s{' '}
              <Link href="/rewards#terms" className="font-medium text-emerald-700 underline underline-offset-4">
                terms and conditions
              </Link>
              .
            </p>
            {withLink && (
              <ButtonLink href="/rewards" variant="outline" className="mt-6">
                How rewards work
              </ButtonLink>
            )}
          </div>
          <div className="vp-reveal">
            <ol className="mx-auto grid max-w-md grid-cols-3 gap-3 sm:gap-4">
              {plates.map((n) => {
                const free = n === REWARDS.rewardOrder
                return (
                  <li
                    key={n}
                    className={cn(
                      'flex aspect-square flex-col items-center justify-center rounded-xl text-center',
                      free ? 'bg-emerald-900 text-white shadow-xl ring-4 ring-amber-400/50' : 'border border-gray-200 bg-white',
                    )}
                  >
                    {free ? (
                      <>
                        <Gift className="size-7 text-amber-400 sm:size-8" aria-hidden />
                        <span className="mt-1.5 text-xs font-semibold sm:text-sm">Free item</span>
                      </>
                    ) : (
                      <>
                        <span className="flex size-8 items-center justify-center rounded-full bg-emerald-600 text-white sm:size-9">
                          <Check className="size-4 sm:size-5" aria-hidden />
                        </span>
                        <span className="mt-1.5 text-xs text-gray-600 sm:text-sm">Order {n}</span>
                      </>
                    )}
                  </li>
                )
              })}
            </ol>
          </div>
        </div>
      </Container>
    </section>
  )
}

// ---------------------------------------------------------------------------
// 9. Join the ecosystem: the original "Download the app" panel, plus
// merchant and rider cards.

export function JoinPanels() {
  return (
    <section id="join" className={cn('bg-white', band)}>
      <Container>
        <div className="vp-reveal">
          <SectionHeading title="Become Part of the Vorapicks Ecosystem" />
        </div>
        <div className="vp-reveal mt-8 flex flex-col items-center gap-8 overflow-hidden rounded-xl bg-emerald-900 sm:mt-12 sm:rounded-2xl md:flex-row md:gap-0">
          <div className="flex-1 px-5 py-8 sm:px-8 sm:py-12 md:px-12 md:py-16">
            <p className="mb-3 text-xs font-semibold text-emerald-300 sm:mb-4 sm:text-sm">FOR CUSTOMERS</p>
            <h3 className="mb-6 text-2xl leading-tight font-bold text-balance text-white sm:text-4xl lg:text-5xl">
              Your favourite meals, groceries and fresh produce are <span className="text-amber-400">closer than ever.</span>
            </h3>
            <div className="flex flex-col gap-3 sm:flex-row">
              <ButtonLink href={LINKS.webApp} variant="white">
                Sign up on the web
              </ButtonLink>
              <ButtonLink href="/download" variant="ghost-light">
                Get the App
              </ButtonLink>
            </div>
            <p className="mt-4 text-sm text-emerald-100/80">Android and iOS apps coming soon.</p>
          </div>
          <div className="flex flex-1 items-center justify-center px-4 pb-8 md:py-8 md:pr-4">
            <div className="relative w-36 overflow-hidden rounded-3xl shadow-2xl sm:w-48 md:w-56">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/phone-mockup.png" alt="The Vorapicks app" className="h-auto w-full" />
            </div>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:mt-6 sm:gap-6 md:grid-cols-2">
          {[
            {
              label: 'For merchants',
              text: 'Take your business beyond the physical marketplace. Reach more customers with Vorapicks.',
              cta: 'Join as a Merchant',
              href: '/merchants',
              icon: Store,
            },
            {
              label: 'For riders',
              text: 'Join our delivery network and become part of a growing marketplace.',
              cta: 'Become a Rider',
              href: '/riders',
              icon: Bike,
            },
          ].map((p) => (
            <div key={p.label} className="vp-reveal flex flex-col rounded-lg border border-gray-200 bg-white p-5 transition hover:shadow-lg sm:p-8">
              <span className="flex size-11 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800">
                <p.icon className="size-5" aria-hidden />
              </span>
              <p className="mt-4 text-xs font-semibold text-emerald-600 uppercase sm:text-sm">{p.label}</p>
              <p className="mt-2 flex-1 text-xl leading-snug font-bold text-gray-900 sm:text-2xl">{p.text}</p>
              <div className="mt-6">
                <ButtonLink href={p.href}>{p.cta}</ButtonLink>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  )
}

// ---------------------------------------------------------------------------
// 10. Vision

export function Vision() {
  return (
    <section id="vision" className={cn('bg-gray-50', band)}>
      <Container>
        <div className="vp-reveal mx-auto max-w-3xl text-center">
          <SectionHeading title="Our Vision" text="We are building a connected ecosystem for food and agricultural commerce." />
          <p className="mt-4 text-sm leading-relaxed text-gray-600 sm:text-base lg:text-lg">
            We want to make it easier for people to buy, sell, trade and deliver food, while creating more opportunities for local businesses and
            agricultural producers: the farmer who reaches a new buyer, the trader whose stall is now open online, the restaurant that finds new regulars,
            and the rider who earns from each delivery.
          </p>
          <blockquote className="mt-8 rounded-lg border border-gray-200 bg-white p-5 text-lg leading-relaxed font-semibold text-emerald-900 sm:p-8 sm:text-2xl">
            “Our mission is to connect people to the businesses and individuals who grow, sell, prepare and deliver their food.”
          </blockquote>
          <div className="mt-8">
            <ButtonLink href="/about" variant="outline">
              About Vorapicks
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  )
}

// ---------------------------------------------------------------------------
// App download buttons (Play Store / App Store when published, web app now).

export function AppButtons({ tone = 'dark', center }: { tone?: 'dark' | 'light'; center?: boolean }) {
  const base = cn(
    'inline-flex min-h-14 w-full items-center gap-3 rounded-full px-6 text-left transition-colors sm:w-auto',
    tone === 'dark' ? 'bg-black text-white hover:bg-gray-900' : 'bg-white text-emerald-900 hover:bg-gray-100',
  )
  const soon = cn(
    'inline-flex min-h-14 w-full items-center gap-3 rounded-full border px-6 text-left sm:w-auto',
    tone === 'dark' ? 'border-gray-200 text-gray-400' : 'border-white/20 text-white/50',
  )
  const stores = [
    { name: 'Google Play', sub: 'Get it on', href: LINKS.playStore, icon: <PlayIcon /> },
    { name: 'App Store', sub: 'Download on the', href: LINKS.appStore, icon: <AppleIcon /> },
  ]
  return (
    <div className={cn('flex flex-col gap-3 sm:flex-row sm:flex-wrap', center && 'items-center justify-center')}>
      <a href={LINKS.webApp} className={cn(base, tone === 'dark' && 'bg-emerald-900 hover:bg-emerald-800')}>
        <ShoppingBag className="size-6" aria-hidden />
        <span>
          <span className="block text-[11px] leading-none opacity-75">Available now on the web</span>
          <span className="block text-base leading-tight font-semibold">Sign up or log in</span>
        </span>
      </a>
      {stores.map((s) =>
        s.href ? (
          <a key={s.name} href={s.href} className={base} target="_blank" rel="noopener noreferrer">
            {s.icon}
            <span>
              <span className="block text-[11px] leading-none opacity-75">{s.sub}</span>
              <span className="block text-base leading-tight font-semibold">{s.name}</span>
            </span>
          </a>
        ) : (
          <span key={s.name} className={soon} aria-label={`${s.name}: coming soon`}>
            {s.icon}
            <span>
              <span className="block text-[11px] leading-none">Coming soon to</span>
              <span className="block text-base leading-tight font-semibold">{s.name}</span>
            </span>
          </span>
        ),
      )}
    </div>
  )
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="currentColor" aria-hidden>
      <path d="M3.6 2.2c-.3.3-.4.7-.4 1.2v17.2c0 .5.1.9.4 1.2l9.6-9.8-9.6-9.8zm10.6 10.8 2.6 2.7-11 6.3c-.4.2-.8.3-1.1.2l9.5-9.2zm3.9-3.4 3 1.7c.9.5.9 1.8 0 2.3l-3 1.7-2.9-2.9 2.9-2.8zM4.7 1.8c.3-.1.7 0 1.1.2l11 6.3-2.6 2.7-9.5-9.2z" />
    </svg>
  )
}

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="currentColor" aria-hidden>
      <path d="M16.4 12.6c0-2.5 2-3.7 2.1-3.8-1.2-1.7-3-1.9-3.6-2-1.5-.2-3 .9-3.8.9-.8 0-2-.9-3.3-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8s2 .8 3.3.8c1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9-.1 0-2.8-1.1-2.8-4.2zM14 5.2c.7-.8 1.2-2 1-3.2-1 .1-2.2.7-2.9 1.5-.6.7-1.2 1.9-1 3.1 1.1.1 2.2-.6 2.9-1.4z" />
    </svg>
  )
}

// ---------------------------------------------------------------------------
// Page hero for inner pages: the original centred hero.

export function PageHero({
  eyebrow,
  title,
  text,
  children,
  photo,
}: {
  eyebrow?: string
  title: React.ReactNode
  text?: React.ReactNode
  children?: React.ReactNode
  photo?: Photo
}) {
  return (
    <section className="border-b border-gray-100 bg-white px-4 py-12 sm:px-6 sm:py-20 lg:px-8">
      <div className="vp-reveal mx-auto max-w-4xl text-center">
        <SectionHeading as="h1" eyebrow={eyebrow} title={title} text={text} />
        {children && <div className="mt-8 flex justify-center">{children}</div>}
      </div>
      {photo && (
        <div className="mx-auto mt-10 max-w-6xl overflow-hidden rounded-xl shadow-xl sm:mt-14 sm:rounded-2xl">
          <SitePhoto photo={photo} eager className="aspect-[4/3] sm:aspect-[21/9]" />
        </div>
      )}
    </section>
  )
}
