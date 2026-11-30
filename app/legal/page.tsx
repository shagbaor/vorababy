import type { Metadata } from 'next'
import Link from 'next/link'
import Header from '@/components/header'
import Footer from '@/components/footer'
import { POLICIES } from './legal-page'

export const metadata: Metadata = { title: 'Policies · Vorapicks' }

export default function LegalIndex() {
  return (
    <main className="min-h-screen bg-white">
      <Header />
      <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <h1 className="text-3xl font-semibold text-gray-900">Vorapicks policies</h1>
        <p className="mt-3 text-gray-600">The rules for buying, selling and delivering on Vorapicks.</p>
        <ul className="mt-8 space-y-3">
          {POLICIES.map((p) => (
            <li key={p.href}>
              <Link href={p.href} className="block rounded-2xl border border-gray-100 p-5 text-lg font-medium text-gray-900 hover:border-emerald-200 hover:bg-emerald-50">
                {p.title} →
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <Footer />
    </main>
  )
}
