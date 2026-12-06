import { db } from '@/lib/firebase/admin'
import { CONTACT_TOPICS } from '@/lib/site/contact'
import { EmptyState } from '@/components/admin/ui'
import MessageStatusButton from './status-button'

export const dynamic = 'force-dynamic'

const topicLabel = Object.fromEntries(CONTACT_TOPICS.map((t) => [t.value, t.label]))

// Messages sent through the contact form on vorapicks.com.
export default async function WebsiteMessagesPage() {
  const snapshot = await db().collection('websiteMessages').orderBy('createdAt', 'desc').limit(200).get()
  const messages = snapshot.docs.map((d) => {
    const m = d.data()
    return {
      id: d.id,
      name: String(m.name ?? ''),
      email: String(m.email ?? ''),
      phone: String(m.phone ?? ''),
      area: String(m.area ?? ''),
      topic: String(m.topic ?? ''),
      message: String(m.message ?? ''),
      status: (m.status === 'handled' ? 'handled' : 'new') as 'new' | 'handled',
      createdAt: m.createdAt?.toDate?.() as Date | undefined,
    }
  })
  const fresh = messages.filter((m) => m.status === 'new').length

  return (
    <main className="px-[22px] lg:px-4 lg:pt-6">
      <h1 className="pt-10 text-xl font-medium text-black">Website messages</h1>
      <p className="mt-1 text-sm text-[#6b7280]">
        From the contact form on vorapicks.com · {fresh} new
      </p>
      <div className="mt-5">
        {messages.length === 0 ? (
          <EmptyState>No messages yet.</EmptyState>
        ) : (
          <ul className="flex flex-col gap-3">
            {messages.map((m) => (
              <li key={m.id} className={`rounded-2xl border p-4 ${m.status === 'new' ? 'border-[#2e8b57]/30 bg-[#f0fdf4]' : 'border-[#f3f4f6] bg-white'}`}>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-medium text-[#1e1e1e]">{m.name}</p>
                  <span className="rounded bg-[#f3f4f6] px-1.5 py-px text-[11px] font-medium text-[#4b5563]">{topicLabel[m.topic] ?? m.topic}</span>
                  <span className="ml-auto text-[11px] text-[#9ca3af]">
                    {m.createdAt?.toLocaleString('en-NG', { timeZone: 'Africa/Lagos', dateStyle: 'medium', timeStyle: 'short' })}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#6b7280]">
                  <a href={`mailto:${m.email}`} className="text-[#2e8b57] hover:underline">
                    {m.email}
                  </a>
                  {m.phone && <> · {m.phone}</>}
                  {m.area && <> · {m.area}</>}
                </p>
                <p className="mt-3 text-sm whitespace-pre-wrap text-[#374151]">{m.message}</p>
                <div className="mt-3 flex gap-2">
                  <a
                    href={`mailto:${m.email}?subject=${encodeURIComponent('Re: your message to Vorapicks')}`}
                    className="rounded-full bg-[#2e8b57] px-3 py-1.5 text-xs font-medium text-white"
                  >
                    Reply by email
                  </a>
                  <MessageStatusButton id={m.id} status={m.status} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  )
}
