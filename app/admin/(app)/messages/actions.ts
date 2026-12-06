'use server'

import { revalidatePath } from 'next/cache'
import { FieldValue } from 'firebase-admin/firestore'
import { db } from '@/lib/firebase/admin'
import { getAdminSession } from '@/lib/admin/session'

// Marks a website contact message as handled (or back to new).
export async function setWebsiteMessageStatus(id: string, status: 'new' | 'handled') {
  const session = await getAdminSession()
  if (!session) throw new Error('Not signed in')
  if (typeof id !== 'string' || !id || !['new', 'handled'].includes(status)) throw new Error('Invalid request')
  await db()
    .collection('websiteMessages')
    .doc(id)
    .update({ status, handledBy: status === 'handled' ? session.uid : FieldValue.delete(), handledAt: status === 'handled' ? FieldValue.serverTimestamp() : FieldValue.delete() })
  revalidatePath('/admin/messages')
}
