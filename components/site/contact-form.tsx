'use client'

import { useActionState } from 'react'
import { CircleCheck, LoaderCircle, Send } from 'lucide-react'
import { sendContactMessage } from '@/app/contact/actions'
import { CONTACT_TOPICS, type ContactState } from '@/lib/site/contact'
import { cn } from '@/lib/utils'

const input =
  'mt-2 block w-full rounded-xl border bg-white px-4 py-3 text-base text-vp-ink outline-none transition-colors placeholder:text-vp-muted/60 focus:border-vp-secondary focus:ring-4 focus:ring-vp-secondary/15'

export default function ContactForm({ topic }: { topic?: string }) {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendContactMessage, { status: 'idle' })
  const err = state.fieldErrors ?? {}
  const v = state.values ?? {}
  const initialTopic = v.topic || (CONTACT_TOPICS.some((t) => t.value === topic) ? topic : '')

  if (state.status === 'sent') {
    return (
      <div className="flex flex-col items-center rounded-lg border border-vp-line bg-white p-8 text-center sm:p-12" role="status">
        <CircleCheck className="size-14 text-vp-secondary" aria-hidden />
        <h2 className="mt-4 text-2xl font-bold text-vp-ink">Thank you, your message has been sent.</h2>
        <p className="mt-2 max-w-md text-vp-muted">Our team will get back to you by email, usually within one to two working days.</p>
      </div>
    )
  }

  const field = (name: keyof typeof err) => cn(input, err[name] ? 'border-vp-tomato' : 'border-vp-line')

  return (
    <form action={action} noValidate className="rounded-lg border border-vp-line bg-white p-6 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-medium text-vp-ink">
          Full name
          <input name="name" defaultValue={v.name} autoComplete="name" required className={field('name')} aria-invalid={!!err.name} />
          {err.name && <span className="mt-1 block text-sm text-vp-tomato">{err.name}</span>}
        </label>
        <label className="block text-sm font-medium text-vp-ink">
          Email address
          <input name="email" defaultValue={v.email} type="email" autoComplete="email" required className={field('email')} aria-invalid={!!err.email} />
          {err.email && <span className="mt-1 block text-sm text-vp-tomato">{err.email}</span>}
        </label>
        <label className="block text-sm font-medium text-vp-ink">
          Phone number <span className="font-normal text-vp-muted">(optional)</span>
          <input name="phone" defaultValue={v.phone} type="tel" autoComplete="tel" inputMode="tel" className={field('phone')} aria-invalid={!!err.phone} />
          {err.phone && <span className="mt-1 block text-sm text-vp-tomato">{err.phone}</span>}
        </label>
        <label className="block text-sm font-medium text-vp-ink">
          Your area <span className="font-normal text-vp-muted">(optional)</span>
          <input name="area" defaultValue={v.area} placeholder="e.g. Yaba, Lagos" className={cn(input, 'border-vp-line')} />
        </label>
        <label className="block text-sm font-medium text-vp-ink sm:col-span-2">
          What is it about?
          <select key={initialTopic} name="topic" required defaultValue={initialTopic} className={field('topic')} aria-invalid={!!err.topic}>
            <option value="" disabled>
              Choose a topic
            </option>
            {CONTACT_TOPICS.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
          {err.topic && <span className="mt-1 block text-sm text-vp-tomato">{err.topic}</span>}
        </label>
        <label className="block text-sm font-medium text-vp-ink sm:col-span-2">
          Message
          <textarea name="message" defaultValue={v.message} rows={6} required maxLength={3000} className={field('message')} aria-invalid={!!err.message} />
          {err.message && <span className="mt-1 block text-sm text-vp-tomato">{err.message}</span>}
        </label>
        {/* Hidden from people; catches spam bots. */}
        <label className="hidden" aria-hidden>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {state.status === 'error' && state.message && (
        <p className="mt-5 rounded-xl bg-vp-tomato/10 px-4 py-3 text-sm text-[#a8321f]" role="alert">
          {state.message}
        </p>
      )}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-vp-muted">
          We use your details only to reply to you. See our{' '}
          <a href="/legal/privacy" className="underline">
            Privacy Policy
          </a>
          .
        </p>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-vp-primary px-7 font-semibold text-white transition-colors hover:bg-vp-primary-hover disabled:opacity-60"
        >
          {pending ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : <Send className="size-4" aria-hidden />}
          {pending ? 'Sending…' : 'Send message'}
        </button>
      </div>
    </form>
  )
}
