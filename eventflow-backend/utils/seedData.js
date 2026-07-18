// Run with: npm run seed
// Creates a default Admin account, one approved Organizer, one Student,
// and a handful of sample events so the frontend has data to display
// straight after setup.
require('dotenv').config()
const bcrypt = require('bcryptjs')
const connectDB = require('../config/db')
const User = require('../models/User')
const Event = require('../models/Event')

const hash = async (plain) => {
  const salt = await bcrypt.genSalt(10)
  return bcrypt.hash(plain, salt)
}

const seed = async () => {
  await connectDB()

  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@eventflow.edu').toLowerCase()
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123'
  const adminName = process.env.ADMIN_NAME || 'Admin Office'

  // --- Admin ---
  let admin = await User.findOne({ email: adminEmail })
  if (!admin) {
    admin = await User.create({
      name: adminName,
      email: adminEmail,
      password: await hash(adminPassword),
      role: 'admin',
      isApproved: true,
    })
    console.log(`Admin created -> ${adminEmail} / ${adminPassword}`)
  } else {
    console.log(`Admin already exists -> ${adminEmail}`)
  }

  // --- Sample approved organizer ---
  let organizer = await User.findOne({ email: 'codingclub@eventflow.edu' })
  if (!organizer) {
    organizer = await User.create({
      name: 'Coding Club',
      email: 'codingclub@eventflow.edu',
      password: await hash('Organizer@123'),
      role: 'organizer',
      department: 'Computer Science',
      isApproved: true,
    })
    console.log('Sample organizer created -> codingclub@eventflow.edu / Organizer@123')
  }

  // --- Sample organizer pending approval (to demo the admin approval flow) ---
  let pendingOrganizer = await User.findOne({ email: 'musicsociety@eventflow.edu' })
  if (!pendingOrganizer) {
    pendingOrganizer = await User.create({
      name: 'Music Society',
      email: 'musicsociety@eventflow.edu',
      password: await hash('Organizer@123'),
      role: 'organizer',
      department: 'Fine Arts',
      isApproved: false,
    })
    console.log('Pending organizer created -> musicsociety@eventflow.edu / Organizer@123 (awaiting approval)')
  }

  // --- Sample student ---
  let student = await User.findOne({ email: 'alex.johnson@eventflow.edu' })
  if (!student) {
    student = await User.create({
      name: 'Alex Johnson',
      email: 'alex.johnson@eventflow.edu',
      password: await hash('Student@123'),
      role: 'student',
      department: 'Computer Science',
    })
    console.log('Sample student created -> alex.johnson@eventflow.edu / Student@123')
  }

  // --- Sample events (only created once, skipped if events already exist) ---
  const eventCount = await Event.countDocuments()
  if (eventCount === 0) {
    await Event.insertMany([
      {
        title: 'HackNova 2026',
        description: 'A 36-hour flagship hackathon where students build products that matter.',
        venue: 'Innovation Hall, Block C',
        date: 'Aug 22, 2026',
        time: '9:00 AM',
        startsAt: new Date('2026-08-22T09:00:00'),
        category: 'Hackathon',
        image: '',
        organizer: organizer._id,
        maxParticipants: 400,
        registeredStudents: [],
      },
      {
        title: 'Symphony Night',
        description: 'An evening of orchestral and contemporary performances by the campus music society.',
        venue: 'Open Air Amphitheatre',
        date: 'Aug 30, 2026',
        time: '6:30 PM',
        startsAt: new Date('2026-08-30T18:30:00'),
        category: 'Cultural',
        image: '',
        organizer: organizer._id,
        maxParticipants: 800,
        registeredStudents: [student._id],
      },
      {
        title: 'Founders Summit',
        description: 'Meet student founders and industry leaders for talks and networking.',
        venue: 'Auditorium A',
        date: 'Sep 05, 2026',
        time: '10:00 AM',
        startsAt: new Date('2026-09-05T10:00:00'),
        category: 'Summit',
        image: '',
        organizer: organizer._id,
        maxParticipants: 300,
        registeredStudents: [],
      },
    ])
    console.log('Sample events created')
  } else {
    console.log('Events already exist, skipping event seed')
  }

  console.log('\nSeed complete.')
  process.exit(0)
}

seed().catch((err) => {
  console.error('Seeding failed:', err)
  process.exit(1)
})
