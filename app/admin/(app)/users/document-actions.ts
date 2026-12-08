'use server'

import { db } from '@/lib/firebase/admin'
import { getAdminSession } from '@/lib/admin/session'
import { privateFileUrl } from '@/lib/server/storage'

export type UserDocument = { label: string; url: string; contentType: string; uploadedAt: string | null }

const LABELS: Record<string, string> = {
  driversLicenceFileId: "Driver's licence",
  ninFileId: 'National ID (NIN)',
  cacFileId: 'CAC certificate',
}

// The ID documents a seller or driver uploaded, as links that work for 30
// minutes. Admins only: the files themselves are private.
export async function loadUserDocuments(userId: string): Promise<{ ok: true; documents: UserDocument[] } | { ok: false; error: string }> {
  const session = await getAdminSession()
  if (!session) return { ok: false, error: 'Your session has expired. Sign in again.' }
  if (typeof userId !== 'string' || !userId || userId.includes('/')) return { ok: false, error: 'Unknown user' }

  const [store, rider] = await Promise.all([db().collection('stores').doc(userId).get(), db().collection('riders').doc(userId).get()])
  const docs = { ...((store.get('documents') as Record<string, string> | undefined) ?? {}), ...((rider.get('documents') as Record<string, string> | undefined) ?? {}) }
  const documents: UserDocument[] = []
  for (const [key, fileId] of Object.entries(docs)) {
    if (!LABELS[key] || typeof fileId !== 'string') continue
    const file = await db().collection('files').doc(fileId).get()
    const url = await privateFileUrl(fileId).catch(() => null)
    if (!url) continue
    const created = file.get('createdAt') as { toDate?: () => Date } | undefined
    documents.push({ label: LABELS[key], url, contentType: (file.get('contentType') as string | undefined) ?? 'application/octet-stream', uploadedAt: created?.toDate?.().toISOString() ?? null })
  }
  return { ok: true, documents }
}
