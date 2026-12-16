'use client'

import { useEffect, useRef, useState } from 'react'
import { getApps, initializeApp } from 'firebase/app'
import { type ConfirmationResult, getAuth, RecaptchaVerifier, signInWithPhoneNumber, signOut } from 'firebase/auth'
import type { FirebaseClientConfig } from '@/lib/firebase/client'

// The Android app listens on this JavaScript channel (webview_flutter).
declare global {
  interface Window {
    VorapicksApp?: { postMessage: (message: string) => void }
  }
}

function tell(message: Record<string, string>) {
  window.VorapicksApp?.postMessage(JSON.stringify(message))
}

const friendly: Record<string, string> = {
  'auth/invalid-verification-code': 'That code is not right. Check the SMS and try again.',
  'auth/code-expired': 'This code has expired. Send a new one.',
  'auth/too-many-requests': 'Too many attempts. Please wait a few minutes and try again.',
  'auth/invalid-phone-number': 'This phone number is not valid.',
  'auth/quota-exceeded': 'We cannot send codes right now. Please try again later.',
}

function errorText(error: unknown) {
  const code = (error as { code?: string }).code ?? ''
  return friendly[code] ?? `Something went wrong. Please try again. ${code ? `[${code}]` : ''}`
}

export function PhoneCheck({ config, phone }: { config: FirebaseClientConfig; phone: string }) {
  const [step, setStep] = useState<'send' | 'code' | 'done'>('send')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const confirmation = useRef<ConfirmationResult | null>(null)
  const verifier = useRef<RecaptchaVerifier | null>(null)

  const auth = () => getAuth(getApps()[0] ?? initializeApp(config))

  useEffect(() => {
    verifier.current = new RecaptchaVerifier(auth(), 'recaptcha', { size: 'normal' })
    void verifier.current.render()
    return () => verifier.current?.clear()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function send() {
    if (!verifier.current) return
    setBusy(true)
    setError('')
    try {
      confirmation.current = await signInWithPhoneNumber(auth(), phone, verifier.current)
      setStep('code')
    } catch (e) {
      setError(errorText(e))
      verifier.current.clear()
      verifier.current = new RecaptchaVerifier(auth(), 'recaptcha', { size: 'normal' })
      void verifier.current.render()
    } finally {
      setBusy(false)
    }
  }

  async function confirm() {
    if (!confirmation.current || code.trim().length < 6) return
    setBusy(true)
    setError('')
    try {
      const { user } = await confirmation.current.confirm(code.trim())
      const idToken = await user.getIdToken()
      const res = await fetch('/api/v1/auth/custom-token', { method: 'POST', headers: { Authorization: `Bearer ${idToken}` } })
      const body = await res.json()
      await signOut(auth())
      if (!res.ok || !body?.data?.customToken) throw Object.assign(new Error(body?.message ?? 'failed'), { code: 'handoff' })
      setStep('done')
      tell({ customToken: body.data.customToken })
    } catch (e) {
      setError(errorText(e))
    } finally {
      setBusy(false)
    }
  }

  if (!phone) {
    return <Shell><p className="text-sm text-gray-600">Open this page from the Vorapicks app.</p></Shell>
  }

  return (
    <Shell>
      <h1 className="text-2xl font-bold text-gray-900">Confirm your number</h1>
      <p className="mt-2 text-sm text-gray-600">
        We&apos;ll text a 6-digit code to <span className="font-semibold text-gray-900">{phone}</span>.
      </p>

      <div className={step === 'send' ? 'mt-6' : 'hidden'}>
        <div id="recaptcha" className="min-h-[78px]" />
        <button
          onClick={send}
          disabled={busy}
          className="mt-4 w-full rounded-full bg-emerald-700 py-3.5 text-base font-semibold text-white disabled:opacity-60"
        >
          {busy ? 'Sending…' : 'Send code'}
        </button>
      </div>

      {step === 'code' && (
        <div className="mt-6">
          <input
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            placeholder="6-digit code"
            className="w-full rounded-xl bg-gray-100 px-4 py-3.5 text-center text-xl tracking-[0.4em] text-gray-900 outline-none"
          />
          <button
            onClick={confirm}
            disabled={busy || code.length < 6}
            className="mt-4 w-full rounded-full bg-emerald-700 py-3.5 text-base font-semibold text-white disabled:opacity-60"
          >
            {busy ? 'Checking…' : 'Continue'}
          </button>
        </div>
      )}

      {step === 'done' && <p className="mt-6 text-sm font-medium text-emerald-700">Number confirmed. Signing you in…</p>}
      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
    </Shell>
  )
}

function Shell({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto min-h-dvh w-full max-w-[420px] bg-white px-6 py-10">{children}</main>
}
