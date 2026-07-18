import * as React from 'react'
import { cn } from '@/lib/utils'

function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        'flex min-h-24 w-full rounded-xl border border-border bg-background/40 px-3.5 py-2.5 text-sm text-foreground shadow-sm transition-colors outline-none',
        'placeholder:text-muted-foreground/70',
        'focus-visible:border-primary/60 focus-visible:ring-4 focus-visible:ring-primary/20',
        'disabled:pointer-events-none disabled:opacity-50 resize-none',
        className,
      )}
      {...props}
    />
  )
}

export { Textarea }
