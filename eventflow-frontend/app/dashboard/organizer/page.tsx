'use client'

import { useEffect, useState } from 'react'
import {
  LayoutDashboard,
  Plus,
  CalendarDays,
  Users,
  BarChart3,
  ScanLine,
  MapPin,
  Clock,
  Loader2,
  Pencil,
  Trash2,
} from 'lucide-react'
import { DashboardShell, type NavItem } from '@/components/dashboard/dashboard-shell'
import { RequireAuth } from '@/components/require-auth'
import { StatGrid, Panel, DataTable } from '@/components/dashboard/widgets'
import { CreateEventForm } from '@/components/create-event-form'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { organizerStats } from '@/lib/mock-data'
import { useAuth } from '@/lib/auth-context'
import { api } from '@/lib/api'
import type { ApiEvent, Registrant } from '@/lib/api-types'

const nav: NavItem[] = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'create', label: 'Create Event', icon: Plus },
  { key: 'events', label: 'My Events', icon: CalendarDays },
  { key: 'participants', label: 'Participants', icon: Users },
  { key: 'analytics', label: 'Analytics', icon: BarChart3 },
  { key: 'qr', label: 'QR Attendance', icon: ScanLine },
]

function BarChart({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(...data.map((d) => d.value), 1)
  return (
    <div className="flex h-48 items-end justify-between gap-3">
      {data.map((d) => (
        <div key={d.label} className="flex flex-1 flex-col items-center gap-2">
          <div className="flex w-full flex-1 items-end">
            <div className="w-full rounded-t-lg bg-gradient-brand transition-all" style={{ height: `${(d.value / max) * 100}%` }} />
          </div>
          <span className="text-xs text-muted-foreground">{d.label}</span>
        </div>
      ))}
    </div>
  )
}

function OrganizerDashboardContent() {
  const { user } = useAuth()
  const [events, setEvents] = useState<ApiEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [participants, setParticipants] = useState<(Registrant & { eventTitle: string })[]>([])
  const [participantsLoading, setParticipantsLoading] = useState(false)
  const [editingEvent, setEditingEvent] = useState<ApiEvent | null>(null)
  const [active, setActive] = useState('dashboard')

  const loadEvents = async () => {
    if (!user) return
    setLoading(true)
    try {
      const data = await api.get<ApiEvent[]>(`/events?organizerId=${user.id}`)
      setEvents(data)
    } catch {
      // leave events empty on failure
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadEvents()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id])

  const loadParticipants = async (eventList: ApiEvent[]) => {
    setParticipantsLoading(true)
    try {
      const lists = await Promise.all(
        eventList.map(async (e) => {
          try {
            const regs = await api.get<Registrant[]>(`/events/${e.id}/registrations`)
            return regs.map((r) => ({ ...r, eventTitle: e.title }))
          } catch {
            return []
          }
        }),
      )
      setParticipants(lists.flat())
    } finally {
      setParticipantsLoading(false)
    }
  }

  const handleDelete = async (eventId: string) => {
    if (!confirm('Delete this event? This cannot be undone.')) return
    try {
      await api.delete(`/events/${eventId}`)
      setEvents((prev) => prev.filter((e) => e.id !== eventId))
    } catch {
      alert('Could not delete this event. Please try again.')
    }
  }

  const registrationsByMonth = [{ label: 'Total', value: events.reduce((sum, e) => sum + e.registeredCount, 0) }]
  const categoryBreakdown = Array.from(
    events.reduce((map, e) => {
      map.set(e.category, (map.get(e.category) || 0) + 1)
      return map
    }, new Map<string, number>()),
  ).map(([label, count]) => ({ label, value: Math.round((count / Math.max(events.length, 1)) * 100) }))

  const initials = (user?.name || '')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const sections = {
    dashboard: (
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Organizer overview</h2>
            <p className="mt-1 text-muted-foreground">{user?.name} · manage your campus events.</p>
          </div>
          <Button
            className="gap-2 bg-gradient-brand text-primary-foreground glow-primary"
            onClick={() => setActive('create')}
          >
            <Plus className="size-4" /> New event
          </Button>
        </div>
        <StatGrid
          stats={[
            { label: 'Total Events', value: String(events.length), hint: `${events.filter((e) => e.status === 'upcoming').length} upcoming` },
            { label: 'Participants', value: String(events.reduce((sum, e) => sum + e.registeredCount, 0)), hint: 'Across all events' },
            ...organizerStats.slice(2),
          ]}
        />
        <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
          <Panel title="Registrations by event">
            <BarChart data={events.slice(0, 6).map((e) => ({ label: e.title.slice(0, 8), value: e.registeredCount }))} />
          </Panel>
          <Panel title="Upcoming deadlines">
            <ul className="flex flex-col gap-4">
              {events.slice(0, 3).map((e) => (
                <li key={e.id} className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-primary/12 text-primary">
                    <CalendarDays className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{e.title}</p>
                    <p className="text-xs text-muted-foreground">{e.date}</p>
                  </div>
                  <Badge variant="outline">{e.seatsRemaining} left</Badge>
                </li>
              ))}
              {events.length === 0 && <p className="text-sm text-muted-foreground">No events yet.</p>}
            </ul>
          </Panel>
        </div>
      </div>
    ),
    create: (
      <div className="mx-auto max-w-3xl">
        {editingEvent && (
          <div className="mb-4 flex items-center justify-between rounded-xl border border-accent/30 bg-accent/10 px-4 py-3 text-sm">
            <span>Editing &ldquo;{editingEvent.title}&rdquo;</span>
            <Button size="sm" variant="outline" onClick={() => setEditingEvent(null)}>
              Cancel edit
            </Button>
          </div>
        )}
        <CreateEventForm
          key={editingEvent?.id || 'new'}
          initialEvent={editingEvent || undefined}
          onCreated={() => {
            setEditingEvent(null)
            loadEvents()
            setActive('events')
          }}
        />
      </div>
    ),
    events: (
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {loading && (
          <p className="col-span-full flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" /> Loading your events...
          </p>
        )}
        {!loading && events.length === 0 && (
          <p className="col-span-full rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
            You haven&apos;t created any events yet.
          </p>
        )}
        {events.map((e) => (
          <div key={e.id} className="flex flex-col gap-3 rounded-2xl border border-border glass p-5">
            <div className="flex items-center justify-between">
              <Badge variant="accent">{e.category}</Badge>
              {e.status === 'past' ? <Badge variant="outline">Ended</Badge> : <Badge variant="success">Live</Badge>}
            </div>
            <h3 className="text-base font-semibold">{e.title}</h3>
            <div className="flex flex-col gap-1.5 text-sm text-muted-foreground">
              <span className="flex items-center gap-2"><Clock className="size-4 text-primary" />{e.date} · {e.time}</span>
              <span className="flex items-center gap-2"><MapPin className="size-4 text-accent" />{e.venue}</span>
              <span className="flex items-center gap-2"><Users className="size-4" />{e.registeredCount} registered</span>
            </div>
            <div className="mt-1 flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="flex-1 gap-1.5"
                onClick={() => {
                  setEditingEvent(e)
                  setActive('create')
                }}
              >
                <Pencil className="size-3.5" /> Edit
              </Button>
              <Button variant="outline" size="sm" className="flex-1 gap-1.5 text-destructive" onClick={() => handleDelete(e.id)}>
                <Trash2 className="size-3.5" /> Delete
              </Button>
            </div>
          </div>
        ))}
      </div>
    ),
    participants: (
      <Panel
        title="Participants"
        action={<Badge variant="outline">{participants.length} total</Badge>}
      >
        {!participantsLoading && participants.length === 0 && events.length > 0 && (
          <div className="pb-3">
            <Button size="sm" variant="outline" onClick={() => loadParticipants(events)}>
              Load participants
            </Button>
          </div>
        )}
        {participantsLoading ? (
          <p className="flex items-center gap-2 py-6 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" /> Loading participants...
          </p>
        ) : (
          <DataTable headers={['Name', 'Email', 'Event', 'Department']}>
            {participants.map((p) => (
              <tr key={`${p._id}-${p.eventTitle}`} className="border-b border-border/40 last:border-0">
                <td className="py-3 pr-4 font-medium">{p.name}</td>
                <td className="py-3 pr-4 text-muted-foreground">{p.email}</td>
                <td className="py-3 pr-4 text-muted-foreground">{p.eventTitle}</td>
                <td className="py-3 pr-4 text-muted-foreground">{p.department || '—'}</td>
              </tr>
            ))}
            {participants.length === 0 && !participantsLoading && (
              <tr>
                <td colSpan={4} className="py-8 text-center text-muted-foreground">
                  {events.length === 0 ? 'Create an event to see participants here.' : 'No participants loaded yet.'}
                </td>
              </tr>
            )}
          </DataTable>
        )}
      </Panel>
    ),
    analytics: (
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Registrations by event">
          <BarChart data={events.slice(0, 6).map((e) => ({ label: e.title.slice(0, 8), value: e.registeredCount }))} />
        </Panel>
        <Panel title="Events by category">
          <div className="flex flex-col gap-4">
            {categoryBreakdown.map((c) => (
              <div key={c.label}>
                <div className="mb-1.5 flex justify-between text-sm">
                  <span>{c.label}</span>
                  <span className="text-muted-foreground">{c.value}%</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-secondary">
                  <div className="h-full rounded-full bg-gradient-brand" style={{ width: `${c.value}%` }} />
                </div>
              </div>
            ))}
            {categoryBreakdown.length === 0 && <p className="text-sm text-muted-foreground">No events yet.</p>}
          </div>
        </Panel>
      </div>
    ),
    qr: (
      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <Panel title="Scan attendance">
          <div className="flex flex-col items-center gap-4 py-6 text-center">
            <div className="relative flex size-52 items-center justify-center rounded-3xl border border-border bg-background/40">
              <div className="absolute inset-6 rounded-2xl border-2 border-dashed border-primary/40" />
              <ScanLine className="size-16 text-primary" />
            </div>
            <p className="text-sm text-muted-foreground">
              QR check-in isn&apos;t wired to the backend yet — this is a placeholder for a future feature.
            </p>
          </div>
        </Panel>
        <Panel title="Registered students" action={<Badge variant="outline">{participants.length} loaded</Badge>}>
          <ul className="flex flex-col divide-y divide-border/60">
            {participants.map((p) => (
              <li key={`${p._id}-${p.eventTitle}-qr`} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <span className="flex size-9 items-center justify-center rounded-full bg-secondary text-xs font-semibold">
                  {p.name.split(' ').map((n) => n[0]).join('')}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{p.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{p.eventTitle}</p>
                </div>
              </li>
            ))}
            {participants.length === 0 && <p className="py-4 text-sm text-muted-foreground">Load participants from the Participants tab first.</p>}
          </ul>
        </Panel>
      </div>
    ),
  }

  return (
    <DashboardShell
      roleLabel="Organizer"
      nav={nav}
      sections={sections}
      user={{ name: user?.name || '', email: user?.email || '', initials }}
      active={active}
      onActiveChange={setActive}
    />
  )
}

export default function OrganizerDashboard() {
  return (
    <RequireAuth role="organizer">
      <OrganizerDashboardContent />
    </RequireAuth>
  )
}
