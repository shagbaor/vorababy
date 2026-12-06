import { cn } from '@/lib/utils'
import type { Photo } from '@/lib/site/content'

// A cropped photo that fills its box. Pass the box's size or aspect ratio in className.
export default function SitePhoto({ photo, className, eager }: { photo: Photo; className?: string; eager?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={photo.src}
      alt={photo.alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      className={cn('block w-full object-cover', className)}
      style={photo.position ? { objectPosition: photo.position } : undefined}
    />
  )
}
