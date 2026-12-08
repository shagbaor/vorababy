'use client'

import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Calendar02Icon, Call02Icon, Invoice01Icon, Location06Icon, Mail02Icon, PencilEdit02Icon } from '@hugeicons/core-free-icons'
import { cn } from '@/lib/utils'
import { useAdminStore, useUser } from '@/components/admin/admin-store'
import { Avatar, BottomSheet, EmptyState, Pill, ScreenHeader, SheetButton, useToast } from '@/components/admin/ui'
import { roleLabel, type AdminUser } from '@/lib/admin/mock-data'
import { validateProfile, type ProfileErrors } from '@/lib/users'
import { loadUserDocuments, type UserDocument } from '../document-actions'

export default function UserProfilePage() {
  const { id } = useParams<{ id: string }>()
  const { dispatch } = useAdminStore()
  const user = useUser(id)
  const { toast, showToast } = useToast()
  const [editing, setEditing] = useState(false)

  if (!user) {
    return (
      <main className="px-[22px] lg:mx-auto lg:max-w-[760px] lg:pt-6">
        <ScreenHeader title="User Profile" backHref="/admin/users" />
        <div className="mt-6">
          <EmptyState>We couldn&apos;t find this user.</EmptyState>
        </div>
      </main>
    )
  }

  const details = [
    { label: 'Email', value: user.email, icon: Mail02Icon },
    { label: 'Phone', value: user.phone || 'Not added', icon: Call02Icon },
    { label: 'Location', value: user.location || 'Not added', icon: Location06Icon },
    { label: 'Joined', value: user.joined, icon: Calendar02Icon },
    { label: 'Total Orders', value: `${user.totalOrders} orders`, icon: Invoice01Icon },
  ]

  const actions = [
    {
      label: user.verified ? 'Remove Verification' : user.verificationStatus === 'pending' ? 'Approve Verification' : 'Verify User',
      active: user.verified,
      activeClass: 'border-[#16a34a] bg-[#16a34a] text-white',
      onClick: () => {
        dispatch({ type: 'user/setVerified', id: user.id, verified: !user.verified })
        showToast(user.verified ? `${user.name} is no longer verified.` : `${user.name} is now verified.`)
      },
    },
    ...(user.role !== 'buyer' && user.verificationStatus === 'pending'
      ? [
          {
            label: 'Reject Verification',
            active: false,
            activeClass: '',
            onClick: () => {
              dispatch({ type: 'user/setVerified', id: user.id, verified: false })
              showToast(`${user.name}'s verification was rejected. They can fix their details and submit again.`)
            },
          },
        ]
      : []),
    {
      label: user.suspended ? 'Lift Suspension' : 'Suspend User',
      active: user.suspended,
      activeClass: 'border-[#ff3b3b] bg-[#ff3b3b] text-white',
      onClick: () => {
        dispatch({ type: 'user/setSuspended', id: user.id, suspended: !user.suspended })
        showToast(user.suspended ? `${user.name}'s suspension was lifted.` : `${user.name} has been suspended and signed out.`)
      },
    },
    {
      label: user.banned ? 'Unban User' : 'Ban User',
      active: user.banned,
      activeClass: 'border-[#ff3b3b] bg-[#ff3b3b] text-white',
      onClick: () => {
        dispatch({ type: 'user/setBanned', id: user.id, banned: !user.banned })
        showToast(user.banned ? `${user.name} has been unbanned.` : `${user.name} has been banned and signed out.`)
      },
    },
  ]

  return (
    <main className="px-[19px] lg:mx-auto lg:max-w-[760px] lg:pt-6">
      {toast}
      <ScreenHeader title="User Profile" backHref="/admin/users" />

      <div className="mt-[30px] flex flex-col gap-6">
        <section className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <Avatar name={user.name} size={64} online={user.verified} />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h2 className="truncate text-sm font-semibold leading-[22.4px] tracking-[0.042px] text-[#1e1e1e]">{user.name}</h2>
                <span className="shrink-0 rounded bg-[#f3f4f6] px-1.5 py-px text-[10px] text-[#4b5563]">{roleLabel[user.role]}</span>
              </div>
              <p className="truncate text-xs leading-[18px] tracking-[0.12px] text-[#9ca3af]">{user.email}</p>
              {(user.suspended || user.banned) && (
                <Pill tone={user.banned ? 'red' : 'orange'} className="mt-0.5 px-1.5 py-0 text-[10px]">
                  {user.banned ? 'Banned' : 'Suspended'}
                </Pill>
              )}
            </div>
          </div>
          <button
            type="button"
            aria-label="Edit user"
            onClick={() => setEditing(true)}
            className="rounded-lg p-1 text-[#9ca3af] transition-colors hover:bg-gray-100 hover:text-[#4b5563]"
          >
            <HugeiconsIcon icon={PencilEdit02Icon} size={24} strokeWidth={1.5} />
          </button>
        </section>

        <dl className="flex flex-col gap-1">
          {details.map(({ label, value, icon }) => (
            <div key={label} className="flex h-[60px] items-center gap-3 rounded-2xl border border-[#f0f0f0]/60 bg-white px-[15px]">
              <HugeiconsIcon icon={icon} size={24} strokeWidth={1.5} className="shrink-0 text-[#9ca3af]" />
              <div className="min-w-0">
                <dt className="text-xs leading-[18px] tracking-[0.12px] text-[#9ca3af]">{label}</dt>
                <dd className="truncate text-sm font-medium leading-[18px] tracking-[-0.3px] text-[#202020]">{value}</dd>
              </div>
            </div>
          ))}
        </dl>

        {user.role !== 'buyer' && <IdentityChecks user={user} />}
        {user.role !== 'buyer' && <Documents userId={user.id} />}

        <section className="flex flex-col gap-3">
          <h2 className="text-base font-semibold leading-6 tracking-[-0.24px] text-[#202020]">Admin Actions</h2>
          <div className="flex flex-col gap-1">
            {actions.map(({ label, active, activeClass, onClick }) => (
              <button
                key={label}
                type="button"
                aria-pressed={active}
                onClick={onClick}
                className={cn(
                  'flex h-[55px] items-center justify-center rounded-2xl border text-base font-medium tracking-[0.08px] transition-colors',
                  active ? activeClass : 'border-[#e5e7eb] text-[#4b5563] hover:bg-gray-50',
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </section>
      </div>

      {editing && (
        <EditUserSheet
          user={user}
          onClose={() => setEditing(false)}
          onSave={(fields) => {
            dispatch({ type: 'user/update', id: user.id, ...fields })
            setEditing(false)
            showToast('Profile updated.')
          }}
        />
      )}
    </main>
  )
}

function EditUserSheet({
  user,
  onClose,
  onSave,
}: {
  user: AdminUser
  onClose: () => void
  onSave: (fields: { name: string; phone: string; location: string }) => void
}) {
  const [form, setForm] = useState({ name: user.name, phone: user.phone, location: user.location })
  const [errors, setErrors] = useState<ProfileErrors>({})

  const fields = [
    { key: 'name' as const, label: 'Name', autoComplete: 'name' },
    { key: 'phone' as const, label: 'Phone', autoComplete: 'tel' },
    { key: 'location' as const, label: 'Location', autoComplete: 'address-level2' },
  ]

  function save() {
    const result = validateProfile(form)
    if (result.ok) onSave(result.value)
    else setErrors(result.errors)
  }

  return (
    <BottomSheet open onClose={onClose} title="Edit profile" subtitle={user.email}>
      <div className="mb-4 flex flex-col gap-3">
        {fields.map(({ key, label, autoComplete }) => (
          <label key={key} className="flex flex-col gap-1.5">
            <span className="text-xs text-[#6b7280]">{label}</span>
            <input
              value={form[key]}
              autoComplete={autoComplete}
              onChange={(event) => {
                setForm((prev) => ({ ...prev, [key]: event.target.value }))
                setErrors((prev) => ({ ...prev, [key]: undefined }))
              }}
              aria-invalid={Boolean(errors[key])}
              className={cn(
                'h-11 rounded-xl border px-3 text-sm text-[#1e1e1e] outline-none transition-colors focus:border-[#2e8b57]',
                errors[key] ? 'border-[#e62b2b]' : 'border-[#e5e7eb]',
              )}
            />
            {errors[key] && <span className="text-[11px] text-[#e62b2b]">{errors[key]}</span>}
          </label>
        ))}
      </div>
      <SheetButton variant="primary" onClick={save}>
        Save changes
      </SheetButton>
      <SheetButton variant="outline" onClick={onClose}>
        Cancel
      </SheetButton>
    </BottomSheet>
  )
}

const CHECKS: Record<string, { label: string; roles: AdminUser['role'][] }> = {
  identity: { label: 'NIN', roles: ['seller', 'rider'] },
  business: { label: 'CAC registration', roles: ['seller'] },
  licence: { label: "Driver's licence", roles: ['rider'] },
}

const CHECK_TONES = { verified: 'green', failed: 'red', review: 'orange', pending: 'orange', not_started: 'grey' } as const
const CHECK_LABELS = { verified: 'Verified', failed: 'Failed', review: 'Needs review', pending: 'Needs review', not_started: 'Not checked' } as const

const DETAIL_LABELS: Record<string, string> = {
  legalName: 'Name given',
  firstName: 'First name on record',
  middleName: 'Middle name on record',
  lastName: 'Last name on record',
  dateOfBirth: 'Date of birth',
  ninLast4: 'NIN (last 4)',
  faceConfidence: 'Selfie match %',
  liveness: 'Liveness score',
  rcNumber: 'RC / BN number',
  companyName: 'Registered name',
  companyStatus: 'CAC status',
  companyType: 'Business type',
  licenceLast4: 'Licence (last 4)',
  expiryDate: 'Licence expiry',
}

const REASON_LABELS: Record<string, string> = {
  nin_not_found: 'NIN not found',
  name_mismatch: "Name doesn't match",
  dob_mismatch: "Date of birth doesn't match",
  face_mismatch: "Selfie doesn't match NIN photo",
  liveness_failed: 'Selfie failed liveness check',
  no_nin_photo: 'No NIN photo to compare',
  nin_in_use: 'NIN already used by another account',
  cac_in_use: 'Business already used by another account',
  cac_not_found: 'Business not found',
  cac_inactive: 'Business not active',
  licence_not_found: 'Licence not found',
  licence_expired: 'Licence expired',
  provider_unavailable: 'Dojah was unavailable',
}

// Results of the instant identity checks (Dojah) and when the account is
// approved automatically, so admins can step in first.
function IdentityChecks({ user }: { user: AdminUser }) {
  const checks = Object.entries(CHECKS).filter(([, c]) => c.roles.includes(user.role))
  const autoAt = user.verificationStatus === 'pending' && user.reviewMode === 'auto' && user.autoApproveAt ? new Date(user.autoApproveAt) : null
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-base font-semibold leading-6 tracking-[-0.24px] text-[#202020]">Identity Checks</h2>
      {autoAt && (
        <p className="rounded-2xl bg-[#dbeafe] px-[15px] py-3 text-xs leading-[18px] text-[#1d4ed8]">
          Passed every check. Approved automatically at{' '}
          {autoAt.toLocaleTimeString('en-NG', { hour: 'numeric', minute: '2-digit', timeZone: 'Africa/Lagos' })} unless you approve or reject first.
        </p>
      )}
      {user.verificationStatus === 'pending' && user.reviewMode === 'manual' && (
        <p className="rounded-2xl bg-[#ffedd5] px-[15px] py-3 text-xs leading-[18px] text-[#c2410c]">Waiting for an admin: some checks did not pass or could not run.</p>
      )}
      <div className="flex flex-col gap-1">
        {checks.map(([key, { label }]) => {
          const check = user.kyc?.[key]
          const status = (check?.status ?? 'not_started') as keyof typeof CHECK_TONES
          const details = Object.entries(check?.details ?? {}).filter(([, v]) => v !== null && v !== '')
          return (
            <div key={key} className="rounded-2xl border border-[#f0f0f0]/60 bg-white px-[15px] py-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-[#202020]">{label}</span>
                <Pill tone={CHECK_TONES[status] ?? 'grey'} className="px-1.5 py-0 text-[10px]">
                  {CHECK_LABELS[status] ?? status}
                </Pill>
              </div>
              {check?.reason && <p className="mt-1 text-xs text-[#dc2626]">{REASON_LABELS[check.reason] ?? check.reason}</p>}
              {check && <p className="mt-1 text-[11px] text-[#9ca3af]">Attempts: {check.attempts}</p>}
              {details.length > 0 && (
                <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-xs">
                  {details.map(([k, v]) => (
                    <div key={k} className="contents">
                      <dt className="text-[#9ca3af]">{DETAIL_LABELS[k] ?? k}</dt>
                      <dd className="truncate text-[#202020]">{String(v)}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}

// The ID documents uploaded at sign-up, for checking before approving.
function Documents({ userId }: { userId: string }) {
  const [state, setState] = useState<{ loading: boolean; documents: UserDocument[]; error?: string }>({ loading: true, documents: [] })
  useEffect(() => {
    let live = true
    loadUserDocuments(userId)
      .then((r) => live && setState(r.ok ? { loading: false, documents: r.documents } : { loading: false, documents: [], error: r.error }))
      .catch(() => live && setState({ loading: false, documents: [], error: 'Could not load the documents.' }))
    return () => {
      live = false
    }
  }, [userId])

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-base font-semibold leading-6 tracking-[-0.24px] text-[#202020]">Uploaded Documents</h2>
      {state.loading ? (
        <p className="text-xs text-[#9ca3af]">Loading documents…</p>
      ) : state.error ? (
        <p className="text-xs text-[#dc2626]">{state.error}</p>
      ) : state.documents.length === 0 ? (
        <p className="rounded-2xl border border-[#f0f0f0]/60 bg-white px-[15px] py-3 text-xs text-[#6b7280]">No documents uploaded.</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {state.documents.map((d) => {
            const viewable = ['image/jpeg', 'image/png', 'image/webp'].includes(d.contentType)
            const kind = d.contentType === 'application/pdf' ? 'PDF' : d.contentType.includes('hei') ? 'HEIC photo (opens in Safari or Photos)' : 'File'
            return (
              <a
                key={d.label}
                href={d.url}
                target="_blank"
                rel="noreferrer"
                className="flex flex-col gap-2 rounded-2xl border border-[#f0f0f0]/60 bg-white p-3 hover:border-[#16a34a]"
              >
                <span className="text-sm font-medium text-[#202020]">{d.label}</span>
                {viewable ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={d.url} alt={d.label} className="max-h-64 w-full rounded-xl bg-[#f9fafb] object-contain" />
                ) : (
                  <span className="rounded-xl bg-[#f9fafb] px-3 py-6 text-center text-xs text-[#6b7280]">{kind}: tap to open</span>
                )}
                <span className="text-[11px] text-[#9ca3af]">
                  Open full size{d.uploadedAt ? ` · uploaded ${new Date(d.uploadedAt).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })}` : ''}
                </span>
              </a>
            )
          })}
        </div>
      )}
    </section>
  )
}
