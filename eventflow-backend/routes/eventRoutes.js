const express = require('express')
const router = express.Router()
const {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  getEventRegistrations,
  registerForEvent,
  cancelRegistration,
} = require('../controllers/eventController')
const { protect, optionalAuth } = require('../middleware/authMiddleware')
const { authorize } = require('../middleware/roleMiddleware')
const { createEventRules, updateEventRules } = require('../middleware/validators')

// Public - anyone can browse/search/filter events
router.get('/', optionalAuth, getEvents)
router.get('/:id', optionalAuth, getEventById)

// Organizer only - create an event
router.post('/', protect, authorize('organizer', 'admin'), createEventRules, createEvent)

// Organizer (owner) or admin - edit/delete an event
router.put('/:id', protect, authorize('organizer', 'admin'), updateEventRules, updateEvent)
router.delete('/:id', protect, authorize('organizer', 'admin'), deleteEvent)

// Organizer (owner) or admin - see who registered for an event
router.get('/:id/registrations', protect, authorize('organizer', 'admin'), getEventRegistrations)

// Student only - register / cancel registration
router.post('/:id/register', protect, authorize('student'), registerForEvent)
router.delete('/:id/register', protect, authorize('student'), cancelRegistration)

module.exports = router
