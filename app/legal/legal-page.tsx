import Link from 'next/link'
import Header from '@/components/header'
import Footer from '@/components/footer'

export const COMPANY = {
  name: 'Vorapicks Ltd',
  rc: 'RC 9991963',
  address: 'John Great Court 2, Lekki Peninsula II, Lekki, Lagos State, Nigeria',
  email: 'admin@vorapicks.com',
  phone: '07078160122',
}

export const POLICIES = [
  { href: '/legal/terms', title: 'Terms of Service' },
  { href: '/legal/payments', title: 'Payments Policy' },
  { href: '/legal/privacy', title: 'Privacy Policy' },
  { href: '/legal/acceptable-use', title: 'Acceptable Use Policy' },
  { href: '/legal/delivery', title: 'Delivery Policy' },
  { href: '/legal/returns-refunds', title: 'Returns & Refunds Policy' },
]

// Shared frame for the policy pages: header, title, readable prose, contact.
export default function LegalPage({ title, updated, intro, children }: { title: string; updated: string; intro: React.ReactNode; children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main id="main" className="min-h-screen bg-white">
      <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        <nav aria-label="Policies" className="mb-8 flex flex-wrap gap-2 text-sm">
          {POLICIES.map((p) => (
            <Link key={p.href} href={p.href} className="rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1 text-emerald-800 hover:bg-emerald-100">
              {p.title}
            </Link>
          ))}
        </nav>
        <h1 className="text-3xl font-semibold text-gray-900 sm:text-4xl">{title}</h1>
        <p className="mt-2 text-sm text-gray-500">Last updated: {updated}</p>
        <div className="mt-6 text-base leading-7 text-gray-700">{intro}</div>
        <div className="mt-8 space-y-8 text-[15px] leading-7 text-gray-700 [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-gray-900 [&_li]:mt-1.5 [&_ol]:list-decimal [&_ol]:pl-6 [&_p+p]:mt-3 [&_strong]:text-gray-900 [&_ul]:list-disc [&_ul]:pl-6 [&_ul+p]:mt-3 [&_p+ul]:mt-3">
          {children}
        </div>
        <section className="mt-12 rounded-2xl border border-gray-100 bg-gray-50 p-5 text-sm leading-6 text-gray-700">
          <p className="font-semibold text-gray-900">Contact us</p>
          <p className="mt-1">
            {COMPANY.name} ({COMPANY.rc}) · {COMPANY.address}
          </p>
          <p>
            Email <a className="text-emerald-700 underline" href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a> · Phone {COMPANY.phone} · or use Help &amp; Support in the Vorapicks app.
          </p>
        </section>
      </article>
      </main>
      <Footer />
    </>
  )
}
