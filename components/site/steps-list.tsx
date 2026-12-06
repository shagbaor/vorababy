import { cn } from '@/lib/utils'

export default function StepsList({ steps, tone = 'light' }: { steps: { title: string; text: string }[]; tone?: 'light' | 'dark' }) {
  return (
    <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {steps.map((s, i) => (
        <li
          key={s.title}
          className={cn('vp-reveal rounded-lg p-6', tone === 'light' ? 'border border-vp-line bg-white' : 'bg-white/[0.06] ring-1 ring-white/10')}
          style={{ '--vp-delay': `${(i % 3) * 80}ms` } as React.CSSProperties}
        >
          <span className="flex size-10 items-center justify-center rounded-full bg-vp-accent text-sm font-bold text-vp-primary">{i + 1}</span>
          <h3 className={cn('mt-5 text-lg font-semibold', tone === 'light' ? 'text-vp-ink' : 'text-white')}>{s.title}</h3>
          <p className={cn('mt-2 text-[15px] leading-6', tone === 'light' ? 'text-vp-muted' : 'text-white/70')}>{s.text}</p>
        </li>
      ))}
    </ol>
  )
}
