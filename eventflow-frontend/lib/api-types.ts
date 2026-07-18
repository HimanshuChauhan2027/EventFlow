// Types matching the JSON shapes returned by the EventFlow backend.
// Kept separate from lib/mock-data.ts so the mock file can stay untouched
// as a reference / fallback for styling.

export type Role = 'student' | 'organizer' | 'admin'

export interface ApiEvent {
  id: string
  title: string
  description: string
  category: string
  venue: string
  date: string
  time: string
  startsAt: string
  organizer: string
  organizerId: string
  banner: string
  seatsTotal: number
  seatsRemaining: number
  status: 'upcoming' | 'past'
  registeredCount: number
  isRegistered: boolean
  createdAt: string
}

export interface ApiUser {
  id: string
  name: string
  email: string
  role: Role
  department?: string
  isApproved?: boolean
  isRejected?: boolean
  createdAt?: string
}

export interface PendingOrganizer {
  id: string
  name: string
  email: string
  department: string
  requestedOn: string
}

export interface AdminStats {
  totalUsers: number
  totalStudents: number
  totalOrganizers: number
  totalEvents: number
  pendingApprovals: number
}

export interface Registrant {
  _id: string
  name: string
  email: string
  department?: string
}
