'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { LINKS, NAV } from '@/lib/site/content'
import RevealObserver from '@/components/site/reveal-observer'

export default function Header() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const pathname = usePathname()

  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  const isActive = (href: string) => !href.includes('#') && (pathname === href || pathname.startsWith(`${href}/`))

  return (
    <>
      <RevealObserver />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:shadow">
        Skip to content
      </a>
      <header className={cn('sticky top-0 z-50 border-b border-gray-100 bg-white', scrolled && 'shadow-sm')}>
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-3 sm:h-[88px] sm:px-6 lg:px-8">
          <Link href="/" className="flex min-h-[44px] shrink-0 items-center gap-2" aria-label="Vorapicks home">
            <Image src="/vorapicks-logo.png" alt="" width={40} height={40} className="h-8 w-8 sm:h-10 sm:w-10" priority />
            <span className="truncate text-base font-semibold text-gray-900 sm:text-xl">vorapicks</span>
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-5 lg:flex xl:gap-7">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn('text-sm font-medium transition-colors', isActive(item.href) ? 'text-emerald-900' : 'text-gray-700 hover:text-gray-900')}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-5 lg:flex">
            <a href={LINKS.webApp} className="text-sm font-semibold text-emerald-900 transition-colors hover:text-emerald-700">
              Log in
            </a>
            <a href={LINKS.webApp} className="rounded-full bg-emerald-900 px-6 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-800">
              Sign up
            </a>
          </div>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="rounded-lg p-2 text-gray-700 transition-colors hover:bg-gray-100 lg:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            {open ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>

        {open && (
          <div id="mobile-menu" className="fixed inset-x-0 top-16 bottom-0 overflow-y-auto border-t border-gray-100 bg-white px-4 pt-4 pb-10 sm:top-[88px] lg:hidden">
            <nav aria-label="Mobile" className="flex flex-col">
              {[{ label: 'Home', href: '/' }, ...NAV, { label: 'About us', href: '/about' }, { label: 'Contact', href: '/contact' }].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="mt-6 grid gap-3">
              <a href={LINKS.webApp} className="block w-full rounded-full bg-emerald-900 px-4 py-2.5 text-center text-sm font-medium text-white hover:bg-emerald-800">
                Sign up
              </a>
              <a href={LINKS.webApp} className="block w-full rounded-full border border-emerald-900 px-4 py-2.5 text-center text-sm font-medium text-emerald-900 hover:bg-emerald-50">
                Log in
              </a>
            </div>
          </div>
        )}
      </header>
    </>
  )
}
