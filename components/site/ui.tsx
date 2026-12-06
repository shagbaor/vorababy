import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Container({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn('mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8', className)}>{children}</div>
}

export function Eyebrow({ children, tone = 'green' }: { children: React.ReactNode; tone?: 'green' | 'light' }) {
  return <p className={cn('text-xs font-semibold tracking-wide uppercase sm:text-sm', tone === 'green' ? 'text-emerald-600' : 'text-emerald-300')}>{children}</p>
}

export function SectionHeading({
  eyebrow,
  title,
  text,
  align = 'center',
  tone = 'dark',
  as: Tag = 'h2',
}: {
  eyebrow?: string
  title: React.ReactNode
  text?: React.ReactNode
  align?: 'left' | 'center'
  tone?: 'dark' | 'light'
  as?: 'h1' | 'h2'
}) {
  return (
    <div className={cn('max-w-3xl', align === 'center' && 'mx-auto text-center')}>
      {eyebrow && <Eyebrow tone={tone === 'dark' ? 'green' : 'light'}>{eyebrow}</Eyebrow>}
      <Tag
        className={cn(
          'mt-3 text-balance font-bold leading-tight',
          Tag === 'h1' ? 'text-3xl sm:text-5xl lg:text-6xl' : 'text-3xl sm:text-4xl lg:text-5xl',
          tone === 'dark' ? 'text-vp-ink' : 'text-white',
        )}
      >
        {title}
      </Tag>
      {text && <p className={cn('mt-4 text-pretty text-sm leading-relaxed sm:text-base lg:text-lg', align === 'center' && 'mx-auto max-w-2xl', tone === 'dark' ? 'text-gray-600' : 'text-emerald-100')}>{text}</p>}
    </div>
  )
}

type Variant = 'primary' | 'accent' | 'outline' | 'ghost-light' | 'white' | 'black'

const variants: Record<Variant, string> = {
  primary: 'bg-vp-primary text-white hover:bg-vp-primary-hover',
  accent: 'bg-vp-accent text-vp-primary hover:bg-amber-300',
  outline: 'border border-emerald-900 text-emerald-900 hover:bg-emerald-50',
  'ghost-light': 'border border-white/25 text-white hover:bg-white/10',
  black: 'bg-black text-white hover:bg-gray-900',
  white: 'bg-white font-semibold text-emerald-900 hover:bg-gray-100',
}

export function ButtonLink({
  href,
  children,
  variant = 'primary',
  arrow,
  className,
  external,
}: {
  href: string
  children: React.ReactNode
  variant?: Variant
  arrow?: boolean
  className?: string
  external?: boolean
}) {
  const classes = cn(
    'group inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium sm:min-h-[48px] sm:w-auto sm:px-8 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vp-secondary sm:text-[15px]',
    variants[variant],
    className,
  )
  const content = (
    <>
      {children}
      {arrow && <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />}
    </>
  )
  if (external || href.startsWith('http')) {
    return (
      <a href={href} className={classes}>
        {content}
      </a>
    )
  }
  return (
    <Link href={href} className={classes}>
      {content}
    </Link>
  )
}
