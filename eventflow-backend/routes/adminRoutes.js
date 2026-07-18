const express = require('express')
const router = express.Router()
const {
  getAllUsers,
  deleteUser,
  getPendingOrganizers,
  approveOrganizer,
  getAllEvents,
  deleteEventAsAdmin,
  getStats,
} = require('../controllers/adminController')
const { protect } = require('../middleware/authMiddleware')
const { authorize } = require('../middleware/roleMiddleware')
const { approveOrganizerRules } = require('../middleware/validators')

// Every route in this file is admin-only
router.use(protect, authorize('admin'))

router.get('/users', getAllUsers)
router.delete('/users/:id', deleteUser)

router.get('/organizers/pending', getPendingOrganizers)
router.put('/approve-organizer/:id', approveOrganizerRules, approveOrganizer)

router.get('/events', getAllEvents)
router.delete('/events/:id', deleteEventAsAdmin)

router.get('/stats', getStats)

module.exports = router
