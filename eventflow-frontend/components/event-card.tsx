import Image from 'next/image'
import Link from 'next/link'
import { Calendar, MapPin, Users } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import type { CampusEvent } from '@/lib/mock-data'
import { cn } from '@/lib/utils'

export function EventCard({ event, className }: { event: CampusEvent; className?: string }) {
  const soldOut = event.seatsRemaining === 0
  const fillPct = Math.round(((event.seatsTotal - event.seatsRemaining) / event.seatsTotal) * 100)

  return (
    <Link
      href={`/events/${event.id}`}
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-2xl border border-border glass transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:glow-soft',
        className,
      )}
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        <Image
          src={event.banner || '/placeholder.svg'}
          alt={event.title}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, 33vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
        <div className="absolute left-3 top-3">
          <Badge variant="accent" className="backdrop-blur-md">{event.category}</Badge>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <h3 className="text-balance text-lg font-semibold leading-tight text-foreground transition-colors group-hover:text-primary">
          {event.title}
        </h3>
        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{event.description}</p>

        <div className="mt-auto flex flex-col gap-2 pt-2 text-sm text-muted-foreground">
          <span className="flex items-center gap-2">
            <Calendar className="size-4 text-primary" />
            {event.date} · {event.time}
          </span>
          <span className="flex items-center gap-2">
            <MapPin className="size-4 text-accent" />
            {event.venue}
          </span>
        </div>

        <div className="mt-1">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <Users className="size-3.5" />
              {soldOut ? 'Fully booked' : `${event.seatsRemaining} seats left`}
            </span>
            <span className="text-muted-foreground">{fillPct}% full</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
            <div
              className={cn('h-full rounded-full', soldOut ? 'bg-destructive' : 'bg-gradient-brand')}
              style={{ width: `${Math.max(fillPct, 4)}%` }}
            />
          </div>
        </div>
      </div>
    </Link>
  )
}
