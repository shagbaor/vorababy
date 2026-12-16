import type { Metadata } from 'next'
import { PhoneCheck } from './phone-check'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Confirm your phone number', robots: { index: false, follow: false } }

// Opened inside the Vorapicks Android app when the phone cannot pass Google's
// app check: the same SMS sign-in as the website, handed back to the app.
export default async function AppPhoneAuthPage({ searchParams }: { searchParams: Promise<{ phone?: string }> }) {
  const { phone } = await searchParams
  const projectId = process.env.FIREBASE_PROJECT_ID ?? ''
  const config = { apiKey: process.env.FIREBASE_WEB_API_KEY ?? '', authDomain: `${projectId}.firebaseapp.com`, projectId }
  return <PhoneCheck config={config} phone={/^\+\d{8,15}$/.test(phone ?? '') ? phone! : ''} />
}
