import type { MetadataRoute } from 'next'
import { SITE } from '@/lib/site/content'

const PAGES: [string, number][] = [
  ['/', 1],
  ['/services', 0.9],
  ['/fair-price', 0.8],
  ['/locations', 0.8],
  ['/rewards', 0.7],
  ['/merchants', 0.9],
  ['/riders', 0.9],
  ['/download', 0.8],
  ['/about', 0.7],
  ['/support', 0.6],
  ['/contact', 0.6],
  ['/legal/terms', 0.3],
  ['/legal/privacy', 0.3],
  ['/delete-account', 0.3],
  ['/legal/payments', 0.3],
  ['/legal/returns-refunds', 0.3],
  ['/legal/delivery', 0.3],
  ['/legal/acceptable-use', 0.3],
]

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()
  return PAGES.map(([path, priority]) => ({ url: `${SITE.url}${path === '/' ? '' : path}`, lastModified: now, changeFrequency: 'monthly', priority }))
}
