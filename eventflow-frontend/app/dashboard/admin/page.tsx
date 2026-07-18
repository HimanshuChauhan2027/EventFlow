'use client'

import { useEffect, useState } from 'react'
import { PieChart, UserCheck, Users, CalendarDays, ShieldAlert, Check, X, Search, Trash2, Loader2 } from 'lucide-react'
import { DashboardShell, type NavItem } from '@/components/dashboard/dashboard-shell'
import { RequireAuth } from '@/components/require-auth'
import { StatGrid, Panel, DataTable } from '@/components/dashboard/widgets'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/lib/auth-context'
import { api } from '@/lib/api'
import type { ApiUser, AdminStats, PendingOrganizer } from '@/lib/api-types'

const nav: NavItem[] = [
  { key: 'overview', label: 'Overview', icon: PieChart },
  { key: 'approvals', label: 'Approvals', icon: UserCheck },
  { key: 'users', label: 'Users', icon: Users },
  { key: 'events', label: 'Events', icon: CalendarDays },
  { key: 'reports', label: 'Reports', icon: ShieldAlert },
]

interface AdminEventRow {
  id: string
  title: string
  category: string
  venue: string
  date: string
  organizer: string
  registeredCount: number
  maxParticipants: number
}

function ApprovalsPanel({
  pending,
  loading,
  onResolve,
}: {
  pending: PendingOrganizer[]
  loading: boolean
  onResolve: (id: string, approve: boolean) => void
}) {
  return (
    <Panel title="Pending organizer approvals" action={<Badge variant="accent">{pending.length} pending</Badge>}>
      {loading ? (
        <p className="flex items-center gap-2 py-8 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" /> Loading...
        </p>
      ) : pending.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">All caught up. No pending requests.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-border/60">
          {pending.map((o) => (
            <li key={o.id} className="flex items-center gap-3 py-4 first:pt-0 last:pb-0">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-sm font-semibold text-primary">
                {o.name.charAt(0)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{o.name}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {o.department || 'No department'} · {o.email}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" className="bg-gradient-brand text-primary-foreground" onClick={() => onResolve(o.id, true)}>
                  <Check className="size-4" /> Approve
                </Button>
                <Button size="sm" variant="outline" onClick={() => onResolve(o.id, false)}>
                  <X className="size-4" /> Reject
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  )
}

function UsersPanel({
  users,
  loading,
  onDelete,
}: {
  users: ApiUser[]
  loading: boolean
  onDelete: (id: string) => void
}) {
  const [query, setQuery] = useState('')
  const filtered = users.filter(
    (u) => u.name.toLowerCase().includes(query.toLowerCase()) || u.email.toLowerCase().includes(query.toLowerCase()),
  )
  return (
    <Panel
      title="User management"
      action={
        <div className="relative w-44 sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search users" className="pl-9" />
        </div>
      }
    >
      {loading ? (
        <p className="flex items-center gap-2 py-8 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" /> Loading...
        </p>
      ) : (
        <DataTable headers={['User', 'Role', 'Status', '']}>
          {filtered.map((u) => (
            <tr key={u.id} className="border-b border-border/40 last:border-0">
              <td className="py-3 pr-4">
                <p className="font-medium">{u.name}</p>
                <p className="text-xs text-muted-foreground">{u.email}</p>
              </td>
              <td className="py-3 pr-4">
                <Badge variant="outline" className="capitalize">{u.role}</Badge>
              </td>
              <td className="py-3 pr-4">
                {u.role === 'organizer' ? (
                  <Badge variant={u.isApproved ? 'success' : u.isRejected ? 'danger' : 'warning'}>
                    {u.isApproved ? 'Approved' : u.isRejected ? 'Rejected' : 'Pending'}
                  </Badge>
                ) : (
                  <Badge variant="success">Active</Badge>
                )}
              </td>
              <td className="py-3 text-right">
                {u.role !== 'admin' && (
                  <Button size="sm" variant="outline" className="text-destructive" onClick={() => onDelete(u.id)}>
                    <Trash2 className="size-4" /> Delete
                  </Button>
                )}
              </td>
            </tr>
          ))}
          {filtered.length === 0 && (
            <tr>
              <td colSpan={4} className="py-8 text-center text-muted-foreground">
                No users match your search.
              </td>
            </tr>
          )}
        </DataTable>
      )}
    </Panel>
  )
}

function AdminDashboardContent() {
  const { user } = useAuth()
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [pending, setPending] = useState<PendingOrganizer[]>([])
  const [users, setUsers] = useState<ApiUser[]>([])
  const [events, setEvents] = useState<AdminEventRow[]>([])
  const [loading, setLoading] = useState(true)

  const loadAll = async () => {
    setLoading(true)
    try {
      const [statsData, pendingData, usersData, eventsData] = await Promise.all([
        api.get<AdminStats>('/admin/stats'),
        api.get<PendingOrganizer[]>('/admin/organizers/pending'),
        api.get<ApiUser[]>('/admin/users'),
        api.get<AdminEventRow[]>('/admin/events'),
      ])
      setStats(statsData)
      setPending(pendingData)
      setUsers(usersData)
      setEvents(eventsData)
    } catch {
      // leave state as-is on failure
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAll()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const resolveOrganizer = async (id: string, approve: boolean) => {
    try {
      await api.put(`/admin/approve-organizer/${id}`, { approve })
      setPending((p) => p.filter((x) => x.id !== id))
      loadAll()
    } catch {
      alert('Could not update this organizer. Please try again.')
    }
  }

  const deleteUser = async (id: string) => {
    if (!confirm('Delete this user? This cannot be undone.')) return
    try {
      await api.delete(`/admin/users/${id}`)
      setUsers((prev) => prev.filter((u) => u.id !== id))
    } catch {
      alert('Could not delete this user. Please try again.')
    }
  }

  const deleteEvent = async (id: string) => {
    if (!confirm('Delete this event? This cannot be undone.')) return
    try {
      await api.delete(`/admin/events/${id}`)
      setEvents((prev) => prev.filter((e) => e.id !== id))
    } catch {
      alert('Could not delete this event. Please try again.')
    }
  }

  const categoryActivity = Array.from(
    events.reduce((map, e) => {
      map.set(e.category, (map.get(e.category) || 0) + 1)
      return map
    }, new Map<string, number>()),
  ).map(([label, count]) => ({ label, pct: Math.round((count / Math.max(events.length, 1)) * 100) }))

  const activityPanel = (
    <Panel title="Activity by category">
      <div className="flex flex-col gap-3">
        {categoryActivity.map((c) => (
          <div key={c.label}>
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="font-medium">{c.label}</span>
              <span className="text-muted-foreground">{c.pct}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-secondary">
              <div className="h-full rounded-full bg-gradient-brand" style={{ width: `${c.pct}%` }} />
            </div>
          </div>
        ))}
        {categoryActivity.length === 0 && <p className="text-sm text-muted-foreground">No events yet.</p>}
      </div>
    </Panel>
  )

  const eventsPanel = (
    <Panel title="All events" action={<Badge variant="outline">{events.length} total</Badge>}>
      <DataTable headers={['Title', 'Category', 'Organizer', 'Registered', '']}>
        {events.map((e) => (
          <tr key={e.id} className="border-b border-border/40 last:border-0">
            <td className="py-3 pr-4 font-medium">{e.title}</td>
            <td className="py-3 pr-4 text-muted-foreground">{e.category}</td>
            <td className="py-3 pr-4 text-muted-foreground">{e.organizer}</td>
            <td className="py-3 pr-4 text-muted-foreground">{e.registeredCount}/{e.maxParticipants}</td>
            <td className="py-3 text-right">
              <Button size="sm" variant="outline" className="text-destructive" onClick={() => deleteEvent(e.id)}>
                <Trash2 className="size-4" /> Delete
              </Button>
            </td>
          </tr>
        ))}
        {events.length === 0 && (
          <tr>
            <td colSpan={5} className="py-8 text-center text-muted-foreground">No events yet.</td>
          </tr>
        )}
      </DataTable>
    </Panel>
  )

  const sections = {
    overview: (
      <div className="flex flex-col gap-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Platform overview</h2>
          <p className="mt-1 text-muted-foreground">Monitor activity, approve organizers, and keep the campus safe.</p>
        </div>
        <StatGrid
          stats={[
            { label: 'Total Users', value: String(stats?.totalUsers ?? '—'), hint: `${stats?.totalStudents ?? 0} students` },
            { label: 'Total Events', value: String(stats?.totalEvents ?? '—'), hint: 'Across campus' },
            { label: 'Pending Approvals', value: String(stats?.pendingApprovals ?? '—'), hint: 'Organizers' },
            { label: 'Organizers', value: String(stats?.totalOrganizers ?? '—'), hint: 'Total' },
          ]}
        />
        <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
          <ApprovalsPanel pending={pending} loading={loading} onResolve={resolveOrganizer} />
          {activityPanel}
        </div>
        <UsersPanel users={users} loading={loading} onDelete={deleteUser} />
      </div>
    ),
    approvals: <ApprovalsPanel pending={pending} loading={loading} onResolve={resolveOrganizer} />,
    users: <UsersPanel users={users} loading={loading} onDelete={deleteUser} />,
    events: eventsPanel,
    reports: (
      <Panel title="Reports needing review">
        <p className="py-8 text-center text-sm text-muted-foreground">
          Reporting/flagging isn&apos;t wired to the backend yet — this is a placeholder for a future feature.
        </p>
      </Panel>
    ),
  }

  const initials = (user?.name || '')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <DashboardShell
      roleLabel="Admin"
      nav={nav}
      sections={sections}
      user={{ name: user?.name || '', email: user?.email || '', initials }}
    />
  )
}

export default function AdminDashboard() {
  return (
    <RequireAuth role="admin">
      <AdminDashboardContent />
    </RequireAuth>
  )
}
