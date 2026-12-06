'use server'

import { FieldValue } from 'firebase-admin/firestore'
import { z } from 'zod'
import { db } from '@/lib/firebase/admin'
import { allowAttempt } from '@/lib/admin/rate-limit'
import { CONTACT_TOPICS, type ContactState } from '@/lib/site/contact'

const schema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(100),
  email: z.string().trim().email('Please enter a valid email address').max(200),
  phone: z
    .string()
    .trim()
    .max(20)
    .refine((v) => v === '' || /^[+0-9 ()-]{7,20}$/.test(v), 'Please enter a valid phone number'),
  topic: z.enum(CONTACT_TOPICS.map((t) => t.value) as [string, ...string[]], { errorMap: () => ({ message: 'Please choose a topic' }) }),
  area: z.string().trim().max(100),
  message: z.string().trim().min(10, 'Please tell us a little more (at least 10 characters)').max(3000),
})

// Saves a message from the website contact form to Firestore
// (websiteMessages); admins read them in the admin app.
export async function sendContactMessage(_prev: ContactState, form: FormData): Promise<ContactState> {
  // Bots fill in the hidden field; pretend it worked.
  if (form.get('website')) return { status: 'sent' }

  const values = Object.fromEntries(['name', 'email', 'phone', 'topic', 'area', 'message'].map((k) => [k, String(form.get(k) ?? '')]))
  const parsed = schema.safeParse(values)
  if (!parsed.success) {
    const fieldErrors: ContactState['fieldErrors'] = {}
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof NonNullable<ContactState['fieldErrors']>
      fieldErrors[key] ??= issue.message
    }
    return { status: 'error', message: 'Please check the highlighted fields.', fieldErrors, values }
  }

  try {
    if (!(await allowAttempt('contact', 5, 60))) {
      return { status: 'error', values, message: 'You have sent several messages already. Please try again in an hour, or email us directly.' }
    }
    await db()
      .collection('websiteMessages')
      .add({ ...parsed.data, status: 'new', createdAt: FieldValue.serverTimestamp() })
    return { status: 'sent' }
  } catch (error) {
    console.error('Contact form', error)
    return { status: 'error', values, message: 'We could not send your message just now. Please try again, or email admin@vorapicks.com.' }
  }
}
