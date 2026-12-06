'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

// Fades in every element with the `vp-reveal` class as it scrolls into view.
// Without JavaScript the class never hides anything (see globals.css).
export default function RevealObserver() {
  const pathname = usePathname()
  useEffect(() => {
    const elements = document.querySelectorAll<HTMLElement>('.vp-reveal:not(.is-visible)')
    if (!('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('is-visible'))
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    )
    elements.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [pathname])
  return null
}
