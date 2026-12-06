'use client'

import { useTransition } from 'react'
import { setWebsiteMessageStatus } from './actions'

export default function MessageStatusButton({ id, status }: { id: string; status: 'new' | 'handled' }) {
  const [pending, start] = useTransition()
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => start(() => setWebsiteMessageStatus(id, status === 'new' ? 'handled' : 'new'))}
      className="rounded-full border border-[#e5e7eb] px-3 py-1.5 text-xs font-medium text-[#374151] disabled:opacity-50"
    >
      {pending ? 'Saving…' : status === 'new' ? 'Mark as handled' : 'Mark as new'}
    </button>
  )
}
