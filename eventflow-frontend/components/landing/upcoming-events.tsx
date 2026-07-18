'use client'

import { useEffect, useState } from 'react'
import { ArrowRight, Loader2 } from 'lucide-react'
import { ButtonLink } from '@/components/ui/button'
import { EventCard } from '@/components/event-card'
import { api } from '@/lib/api'
import type { ApiEvent } from '@/lib/api-types'

export function UpcomingEvents() {
  const [events, setEvents] = useState<ApiEvent[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .get<ApiEvent[]>('/events')
      .then((data) => {
        const upcomingEvents = data
          .filter((event) => new Date(event.startsAt) >= new Date())
          .sort(
            (a, b) =>
              new Date(a.startsAt).getTime() -
              new Date(b.startsAt).getTime()
          )
          .slice(0, 3)

        setEvents(upcomingEvents)
      })
      .catch((error) => {
        console.error('Failed to fetch events:', error)
        setEvents([])
      })
      .finally(() => setLoading(false))
  }, [])

  return (
    <section
      id="events"
      className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6 sm:py-24"
    >
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
            Upcoming Events
          </h2>
          <p className="mt-3 text-pretty text-muted-foreground">
            The most anticipated happenings on campus right now.
          </p>
        </div>

        <ButtonLink variant="outline" className="gap-2" href="/signup">
          View all <ArrowRight className="size-4" />
        </ButtonLink>
      </div>

      {loading ? (
        <p className="mt-10 flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          Loading events...
        </p>
      ) : events.length === 0 ? (
        <p className="mt-10 rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
          No upcoming events yet. Check back soon.
        </p>
      ) : (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}
    </section>
  )
}