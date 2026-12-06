import { Plus } from 'lucide-react'

export type Faq = { q: string; a: React.ReactNode }

// Works without JavaScript (native <details>), and is read by search engines.
export default function FaqList({ items }: { items: Faq[] }) {
  return (
    <div className="divide-y divide-vp-line rounded-lg border border-vp-line bg-white">
      {items.map((item) => (
        <details key={item.q} className="group px-5 sm:px-7 [&_summary::-webkit-details-marker]:hidden">
          <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-4 text-left text-base font-bold text-vp-ink sm:text-lg">
            {item.q}
            <Plus className="size-5 shrink-0 text-vp-secondary transition-transform group-open:rotate-45" aria-hidden />
          </summary>
          <div className="pb-5 text-[15px] leading-7 text-vp-muted">{item.a}</div>
        </details>
      ))}
    </div>
  )
}

export function faqJsonLd(items: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((i) => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: i.a } })),
  }
}
