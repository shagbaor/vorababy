import Image from 'next/image'
import Link from 'next/link'
import { Mail, MapPin, Phone } from 'lucide-react'
import { SocialIcon } from '@/components/site/icons'
import { LINKS, SITE, SOCIAL } from '@/lib/site/content'

const columns = [
  {
    title: 'Vorapicks',
    links: [
      { label: 'About Vorapicks', href: '/about' },
      { label: 'Our Services', href: '/services' },
      { label: 'Fair Price Promise', href: '/fair-price' },
      { label: 'Locations', href: '/locations' },
      { label: 'Rewards', href: '/rewards' },
    ],
  },
  {
    title: 'Join us',
    links: [
      { label: 'Get the App', href: '/download' },
      { label: 'Become a Merchant', href: '/merchants' },
      { label: 'Become a Rider', href: '/riders' },
      { label: 'Log in', href: LINKS.webApp },
    ],
  },
  {
    title: 'Help',
    links: [
      { label: 'Customer Support', href: '/support' },
      { label: 'Contact Us', href: '/contact' },
      { label: 'Returns & Refunds', href: '/legal/returns-refunds' },
      { label: 'Delivery Policy', href: '/legal/delivery' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy Policy', href: '/legal/privacy' },
      { label: 'Terms and Conditions', href: '/legal/terms' },
      { label: 'Payments Policy', href: '/legal/payments' },
      { label: 'Acceptable Use', href: '/legal/acceptable-use' },
    ],
  },
]

export default function Footer() {
  return (
    <footer className="bg-vp-deep text-white">
      <div className="mx-auto max-w-7xl px-4 pt-14 pb-8 sm:px-6 sm:pt-20 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_2fr]">
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5" aria-label="Vorapicks home">
              <Image src="/site/logo-192.png" alt="" width={40} height={40} className="size-10 rounded-xl ring-1 ring-white/10" />
              <span className="text-2xl font-semibold tracking-tight">vorapicks</span>
            </Link>
            <p className="mt-4 max-w-sm text-[15px] leading-7 text-white/70">{SITE.tagline}</p>
            <ul className="mt-6 space-y-2.5 text-sm text-white/70">
              <li className="flex gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-vp-accent" aria-hidden />
                <span>{SITE.address}</span>
              </li>
              <li className="flex gap-2.5">
                <Mail className="mt-0.5 size-4 shrink-0 text-vp-accent" aria-hidden />
                <a href={`mailto:${SITE.email}`} className="hover:text-white">
                  {SITE.email}
                </a>
              </li>
              <li className="flex gap-2.5">
                <Phone className="mt-0.5 size-4 shrink-0 text-vp-accent" aria-hidden />
                <a href={`tel:${SITE.phoneIntl}`} className="hover:text-white">
                  {SITE.phone}
                </a>
              </li>
            </ul>
            <div className="mt-6 flex gap-2">
              {SOCIAL.map((s) =>
                s.href ? (
                  <a
                    key={s.name}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Vorapicks on ${s.name}`}
                    className="flex size-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-vp-accent hover:text-vp-primary"
                  >
                    <SocialIcon name={s.name} className="size-[18px]" />
                  </a>
                ) : (
                  <span key={s.name} title={`${s.name} coming soon`} className="flex size-10 items-center justify-center rounded-full bg-white/5 text-white/40">
                    <SocialIcon name={s.name} className="size-[18px]" />
                    <span className="sr-only">{s.name} (coming soon)</span>
                  </span>
                ),
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {columns.map((col) => (
              <div key={col.title}>
                <p className="text-sm font-semibold text-white">{col.title}</p>
                <ul className="mt-4 space-y-3">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      {l.href.startsWith('http') ? (
                        <a href={l.href} className="text-sm text-white/65 transition-colors hover:text-white">
                          {l.label}
                        </a>
                      ) : (
                        <Link href={l.href} className="text-sm text-white/65 transition-colors hover:text-white">
                          {l.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {SITE.legalName} ({SITE.rc}). All rights reserved.
          </p>
          <p>Made in Lagos, Nigeria 🇳🇬</p>
        </div>
      </div>
    </footer>
  )
}
