const Event = require('../models/Event')

// Shapes an event document for the frontend, matching the CampusEvent shape
// the UI already expects (id, seatsTotal, seatsRemaining, status, etc.)
const buildEventResponse = (event, userId) => {
  const seatsTotal = event.maxParticipants
  const seatsRemaining = Math.max(seatsTotal - event.registeredStudents.length, 0)
  const now = new Date()
  const startsAt = new Date(event.startsAt)
  const status = startsAt < now ? 'past' : 'upcoming'

  return {
    id: event._id,
    title: event.title,
    description: event.description,
    category: event.category,
    venue: event.venue,
    date: event.date,
    time: event.time,
    startsAt: event.startsAt,
    organizer: event.organizer?.name || 'Unknown organizer',
    organizerId: event.organizer?._id || event.organizer,
    banner: event.image || '/placeholder.svg',
    seatsTotal,
    seatsRemaining,
    status,
    registeredCount: event.registeredStudents.length,
    isRegistered: userId ? event.registeredStudents.some((s) => s.toString() === userId.toString()) : false,
    createdAt: event.createdAt,
  }
}

// @route   GET /api/events
// @access  Public (search + filter via query params: ?search=&category=&organizerId=)
const getEvents = async (req, res, next) => {
  try {
    const { search, category, organizerId } = req.query
    const query = {}

    if (search) {
      query.$or = [{ title: { $regex: search, $options: 'i' } }, { description: { $regex: search, $options: 'i' } }]
    }

    if (category) {
      query.category = category
    }

    if (organizerId) {
      query.organizer = organizerId
    }

    const events = await Event.find(query).populate('organizer', 'name email').sort({ startsAt: 1 })

    res.json(events.map((e) => buildEventResponse(e, req.user?._id)))
  } catch (error) {
    next(error)
  }
}

// @route   GET /api/events/:id
// @access  Public
const getEventById = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id).populate('organizer', 'name email')

    if (!event) {
      return res.status(404).json({ message: 'Event not found' })
    }

    res.json(buildEventResponse(event, req.user?._id))
  } catch (error) {
    next(error)
  }
}

// @route   POST /api/events
// @access  Private (organizer only, must be approved)
const createEvent = async (req, res, next) => {
  try {
    const { title, description, venue, date, time, startsAt, category, image, maxParticipants } = req.body

    if (!title || !description || !venue || !date || !time || !startsAt || !category || !maxParticipants) {
      return res.status(400).json({ message: 'Please fill in all required fields' })
    }

    const event = await Event.create({
      title,
      description,
      venue,
      date,
      time,
      startsAt,
      category,
      image,
      maxParticipants,
      organizer: req.user._id,
      registeredStudents: [],
    })

    const populated = await event.populate('organizer', 'name email')

    res.status(201).json(buildEventResponse(populated, req.user._id))
  } catch (error) {
    next(error)
  }
}

// @route   PUT /api/events/:id
// @access  Private (only the organizer who created the event, or admin)
const updateEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id)

    if (!event) {
      return res.status(404).json({ message: 'Event not found' })
    }

    const isOwner = event.organizer.toString() === req.user._id.toString()
    const isAdmin = req.user.role === 'admin'

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'You are not allowed to edit this event' })
    }

    const editableFields = ['title', 'description', 'venue', 'date', 'time', 'startsAt', 'category', 'image', 'maxParticipants']
    editableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        event[field] = req.body[field]
      }
    })

    await event.save()
    const populated = await event.populate('organizer', 'name email')

    res.json(buildEventResponse(populated, req.user._id))
  } catch (error) {
    next(error)
  }
}

// @route   DELETE /api/events/:id
// @access  Private (only the organizer who created the event, or admin)
const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id)

    if (!event) {
      return res.status(404).json({ message: 'Event not found' })
    }

    const isOwner = event.organizer.toString() === req.user._id.toString()
    const isAdmin = req.user.role === 'admin'

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'You are not allowed to delete this event' })
    }

    await event.deleteOne()

    res.json({ message: 'Event deleted successfully' })
  } catch (error) {
    next(error)
  }
}

// @route   GET /api/events/:id/registrations
// @access  Private (organizer who owns the event, or admin)
const getEventRegistrations = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id).populate('registeredStudents', 'name email department')

    if (!event) {
      return res.status(404).json({ message: 'Event not found' })
    }

    const isOwner = event.organizer.toString() === req.user._id.toString()
    const isAdmin = req.user.role === 'admin'

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'You are not allowed to view these registrations' })
    }

    res.json(event.registeredStudents)
  } catch (error) {
    next(error)
  }
}

// @route   POST /api/events/:id/register
// @access  Private (student only)
const registerForEvent = async (req, res, next) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ message: 'Only students can register for events' })
    }

    const event = await Event.findById(req.params.id)
    if (!event) {
      return res.status(404).json({ message: 'Event not found' })
    }

    const alreadyRegistered = event.registeredStudents.some((s) => s.toString() === req.user._id.toString())
    if (alreadyRegistered) {
      return res.status(400).json({ message: 'You are already registered for this event' })
    }

    if (event.registeredStudents.length >= event.maxParticipants) {
      return res.status(400).json({ message: 'This event is fully booked' })
    }

    event.registeredStudents.push(req.user._id)
    await event.save()
    const populated = await event.populate('organizer', 'name email')

    res.json({ message: 'Registered successfully', event: buildEventResponse(populated, req.user._id) })
  } catch (error) {
    next(error)
  }
}

// @route   DELETE /api/events/:id/register
// @access  Private (student only)
const cancelRegistration = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id)
    if (!event) {
      return res.status(404).json({ message: 'Event not found' })
    }

    const wasRegistered = event.registeredStudents.some((s) => s.toString() === req.user._id.toString())
    if (!wasRegistered) {
      return res.status(400).json({ message: 'You are not registered for this event' })
    }

    event.registeredStudents = event.registeredStudents.filter((s) => s.toString() !== req.user._id.toString())
    await event.save()
    const populated = await event.populate('organizer', 'name email')

    res.json({ message: 'Registration cancelled', event: buildEventResponse(populated, req.user._id) })
  } catch (error) {
    next(error)
  }
}

module.exports = {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  getEventRegistrations,
  registerForEvent,
  cancelRegistration,
}
