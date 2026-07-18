export type EventStatus = 'upcoming' | 'past' | 'live'

export interface CampusEvent {
  id: string
  title: string
  description: string
  category: string
  venue: string
  date: string
  time: string
  organizer: string
  banner: string
  seatsTotal: number
  seatsRemaining: number
  status: EventStatus
  /** ISO timestamp used for the countdown */
  startsAt: string
}

export const events: CampusEvent[] = [
  {
    id: 'hacknova-2026',
    title: 'HackNova 2026',
    description:
      'A 36-hour flagship hackathon where students build products that matter. Mentorship, workshops, free food, and prizes worth $10,000.',
    category: 'Hackathon',
    venue: 'Innovation Hall, Block C',
    date: 'Aug 22, 2026',
    time: '9:00 AM',
    organizer: 'Coding Club',
    banner: '/events/hackathon.png',
    seatsTotal: 400,
    seatsRemaining: 62,
    status: 'upcoming',
    startsAt: '2026-08-22T09:00:00',
  },
  {
    id: 'symphony-night',
    title: 'Symphony Night',
    description:
      'An evening of orchestral and contemporary performances by the campus music society. Experience a night of soul-stirring melodies.',
    category: 'Cultural',
    venue: 'Open Air Amphitheatre',
    date: 'Aug 30, 2026',
    time: '6:30 PM',
    organizer: 'Music Society',
    banner: '/events/concert.png',
    seatsTotal: 800,
    seatsRemaining: 214,
    status: 'upcoming',
    startsAt: '2026-08-30T18:30:00',
  },
  {
    id: 'founders-summit',
    title: 'Founders Summit',
    description:
      'Meet student founders and industry leaders. Talks, fireside chats, and networking for the next generation of builders.',
    category: 'Summit',
    venue: 'Auditorium A',
    date: 'Sep 05, 2026',
    time: '10:00 AM',
    organizer: 'Entrepreneurship Cell',
    banner: '/events/summit.png',
    seatsTotal: 300,
    seatsRemaining: 45,
    status: 'upcoming',
    startsAt: '2026-09-05T10:00:00',
  },
  {
    id: 'design-jam',
    title: 'Design Jam',
    description:
      'A hands-on UI/UX design sprint. Collaborate, prototype, and get feedback from senior designers.',
    category: 'Workshop',
    venue: 'Studio 4, Design Block',
    date: 'Jul 02, 2026',
    time: '2:00 PM',
    organizer: 'Design Guild',
    banner: '/events/designjam.png',
    seatsTotal: 120,
    seatsRemaining: 0,
    status: 'past',
    startsAt: '2026-07-02T14:00:00',
  },
]

export const registeredEvents = events.filter((e) => ['symphony-night', 'founders-summit'].includes(e.id))
export const pastEvents = events.filter((e) => e.status === 'past')

export const notifications = [
  { id: 1, title: 'Registration confirmed', body: 'You are registered for Symphony Night.', time: '2h ago', unread: true },
  { id: 2, title: 'New event nearby', body: 'Founders Summit just opened registrations.', time: '5h ago', unread: true },
  { id: 3, title: 'Reminder', body: 'HackNova 2026 starts in 3 days.', time: '1d ago', unread: false },
  { id: 4, title: 'Certificate ready', body: 'Your Design Jam certificate is available.', time: '4d ago', unread: false },
]

export const studentStats = [
  { label: 'Registered', value: '12', hint: 'Active events' },
  { label: 'Attended', value: '28', hint: 'All time' },
  { label: 'Certificates', value: '9', hint: 'Earned' },
  { label: 'Points', value: '1,240', hint: 'Campus rank #14' },
]

export const organizerStats = [
  { label: 'Total Events', value: '18', hint: '3 this month' },
  { label: 'Participants', value: '3,420', hint: '+12% vs last' },
  { label: 'Avg. Attendance', value: '86%', hint: 'Check-in rate' },
  { label: 'Rating', value: '4.8', hint: 'From attendees' },
]

export const adminStats = [
  { label: 'Total Users', value: '9,812', hint: '+240 this week' },
  { label: 'Active Events', value: '46', hint: 'Across campus' },
  { label: 'Pending Approvals', value: '7', hint: 'Organizers' },
  { label: 'Reports', value: '3', hint: 'Needs review' },
]

export interface Participant {
  id: number
  name: string
  email: string
  event: string
  status: 'Confirmed' | 'Waitlist' | 'Checked-in'
  registeredOn: string
}

export const participants: Participant[] = [
  { id: 1, name: 'Aarav Sharma', email: 'aarav@college.edu', event: 'HackNova 2026', status: 'Confirmed', registeredOn: 'Aug 01' },
  { id: 2, name: 'Meera Nair', email: 'meera@college.edu', event: 'HackNova 2026', status: 'Checked-in', registeredOn: 'Aug 02' },
  { id: 3, name: 'Rohan Verma', email: 'rohan@college.edu', event: 'Symphony Night', status: 'Confirmed', registeredOn: 'Aug 03' },
  { id: 4, name: 'Isha Patel', email: 'isha@college.edu', event: 'Founders Summit', status: 'Waitlist', registeredOn: 'Aug 04' },
  { id: 5, name: 'Kabir Singh', email: 'kabir@college.edu', event: 'HackNova 2026', status: 'Confirmed', registeredOn: 'Aug 05' },
  { id: 6, name: 'Ananya Rao', email: 'ananya@college.edu', event: 'Symphony Night', status: 'Checked-in', registeredOn: 'Aug 06' },
]

export interface PendingOrganizer {
  id: number
  name: string
  email: string
  club: string
  requestedOn: string
}

export const pendingOrganizers: PendingOrganizer[] = [
  { id: 1, name: 'Dev Malhotra', email: 'dev@college.edu', club: 'Robotics Club', requestedOn: 'Aug 10' },
  { id: 2, name: 'Sara Khan', email: 'sara@college.edu', club: 'Debate Society', requestedOn: 'Aug 11' },
  { id: 3, name: 'Vikram Joshi', email: 'vikram@college.edu', club: 'Photography Club', requestedOn: 'Aug 12' },
]

export interface ManagedUser {
  id: number
  name: string
  email: string
  role: 'Student' | 'Organizer' | 'Admin'
  status: 'Active' | 'Suspended'
}

export const managedUsers: ManagedUser[] = [
  { id: 1, name: 'Aarav Sharma', email: 'aarav@college.edu', role: 'Student', status: 'Active' },
  { id: 2, name: 'Coding Club', email: 'coding@college.edu', role: 'Organizer', status: 'Active' },
  { id: 3, name: 'Meera Nair', email: 'meera@college.edu', role: 'Student', status: 'Active' },
  { id: 4, name: 'Music Society', email: 'music@college.edu', role: 'Organizer', status: 'Suspended' },
  { id: 5, name: 'Admin Office', email: 'admin@college.edu', role: 'Admin', status: 'Active' },
]

export const eventCategories = [
  'Hackathon',
  'Workshop',
  'Cultural',
  'Sports',
  'Seminar',
  'Summit',
  'Fest',
]

export const faqs = [
  {
    q: 'Who can create events on EventFlow?',
    a: 'Any verified organizer can create events. Organizer accounts are activated after a quick admin approval to keep campus events trusted.',
  },
  {
    q: 'How do students register for an event?',
    a: 'Browse upcoming events, open any event, and hit Register. You will instantly get a confirmation and a spot is reserved for you.',
  },
  {
    q: 'Is attendance tracked automatically?',
    a: 'Organizers can check attendees in at the venue. Students simply show their pass and get marked present in seconds.',
  },
  {
    q: 'Does it work on mobile?',
    a: 'Yes. EventFlow is fully responsive and designed mobile-first, so you can manage everything from your phone.',
  },
]

export const features = [
  {
    icon: 'CalendarCheck',
    title: 'One-tap Registration',
    desc: 'Discover and register for campus events in seconds with live seat availability.',
  },
  {
    icon: 'QrCode',
    title: 'QR Attendance',
    desc: 'Frictionless check-ins at the venue. No paper, no queues, no chaos.',
  },
  {
    icon: 'BarChart3',
    title: 'Real-time Analytics',
    desc: 'Organizers see registrations, attendance, and engagement as it happens.',
  },
  {
    icon: 'ShieldCheck',
    title: 'Trusted & Verified',
    desc: 'Admin-approved organizers keep every campus event authentic and safe.',
  },
  {
    icon: 'Bell',
    title: 'Smart Reminders',
    desc: 'Never miss an event with timely, personalized notifications.',
  },
  {
    icon: 'Award',
    title: 'Instant Certificates',
    desc: 'Participants receive verifiable certificates the moment an event wraps.',
  },
]

export const steps = [
  { step: '01', title: 'Create an account', desc: 'Sign up as a student or organizer with your college email.' },
  { step: '02', title: 'Discover events', desc: 'Explore curated campus events tailored to your interests.' },
  { step: '03', title: 'Register instantly', desc: 'Reserve your seat with a single tap and get a digital pass.' },
  { step: '04', title: 'Show up & shine', desc: 'Check in with QR, attend, and collect certificates.' },
]
