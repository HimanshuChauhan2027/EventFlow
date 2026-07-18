import Link from 'next/link'
import { CalendarHeart } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Logo({ className, href = '/' }: { className?: string; href?: string }) {
  return (
    <Link href={href} className={cn('flex items-center gap-2.5 font-semibold', className)}>
      <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-brand glow-primary">
        <CalendarHeart className="size-5 text-primary-foreground" />
      </span>
      <span className="text-lg tracking-tight">
        Event<span className="text-gradient">Flow</span>
      </span>
    </Link>
  )
}
