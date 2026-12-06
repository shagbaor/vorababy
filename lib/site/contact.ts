export const CONTACT_TOPICS = [
  { value: 'support', label: 'Help with an order or my account' },
  { value: 'merchant', label: 'Selling on Vorapicks (merchants)' },
  { value: 'rider', label: 'Delivering with Vorapicks (riders)' },
  { value: 'location', label: 'Request Vorapicks in my area' },
  { value: 'partnership', label: 'Partnerships and investors' },
  { value: 'press', label: 'Press and media' },
  { value: 'other', label: 'Something else' },
] as const

export type ContactTopic = (typeof CONTACT_TOPICS)[number]['value']

export type ContactState = { status: 'idle' | 'sent' | 'error'; message?: string; fieldErrors?: Partial<Record<'name' | 'email' | 'phone' | 'topic' | 'message', string>>; values?: Record<string, string> }
