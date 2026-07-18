const User = require('../models/User')
const Event = require('../models/Event')

// @route   GET /api/admin/users
// @access  Private (admin only)
const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 })
    res.json(
      users.map((u) => ({
        id: u._id,
        name: u.name,
        email: u.email,
        role: u.role,
        department: u.department,
        isApproved: u.isApproved,
        isRejected: u.isRejected,
        createdAt: u.createdAt,
      })),
    )
  } catch (error) {
    next(error)
  }
}

// @route   DELETE /api/admin/users/:id
// @access  Private (admin only)
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    if (user.role === 'admin') {
      return res.status(400).json({ message: 'Admin accounts cannot be deleted' })
    }

    await user.deleteOne()
    res.json({ message: 'User deleted successfully' })
  } catch (error) {
    next(error)
  }
}

// @route   GET /api/admin/organizers/pending
// @access  Private (admin only)
const getPendingOrganizers = async (req, res, next) => {
  try {
    const pending = await User.find({ role: 'organizer', isApproved: false, isRejected: false }).sort({
      createdAt: -1,
    })
    res.json(
      pending.map((u) => ({
        id: u._id,
        name: u.name,
        email: u.email,
        department: u.department,
        requestedOn: u.createdAt,
      })),
    )
  } catch (error) {
    next(error)
  }
}

// @route   PUT /api/admin/approve-organizer/:id
// @access  Private (admin only)
// Body: { approve: true | false }  -> approve or reject the organizer
const approveOrganizer = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    if (user.role !== 'organizer') {
      return res.status(400).json({ message: 'Only organizer accounts require approval' })
    }

    const approve = req.body.approve !== false // defaults to true

    if (approve) {
      user.isApproved = true
      user.isRejected = false
    } else {
      user.isApproved = false
      user.isRejected = true
    }

    await user.save()

    res.json({
      message: approve ? 'Organizer approved' : 'Organizer rejected',
      user: { id: user._id, name: user.name, email: user.email, isApproved: user.isApproved },
    })
  } catch (error) {
    next(error)
  }
}

// @route   GET /api/admin/events
// @access  Private (admin only)
const getAllEvents = async (req, res, next) => {
  try {
    const events = await Event.find().populate('organizer', 'name email').sort({ createdAt: -1 })
    res.json(
      events.map((e) => ({
        id: e._id,
        title: e.title,
        category: e.category,
        venue: e.venue,
        date: e.date,
        organizer: e.organizer?.name || 'Unknown',
        registeredCount: e.registeredStudents.length,
        maxParticipants: e.maxParticipants,
      })),
    )
  } catch (error) {
    next(error)
  }
}

// @route   DELETE /api/admin/events/:id
// @access  Private (admin only)
const deleteEventAsAdmin = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id)
    if (!event) {
      return res.status(404).json({ message: 'Event not found' })
    }
    await event.deleteOne()
    res.json({ message: 'Event deleted successfully' })
  } catch (error) {
    next(error)
  }
}

// @route   GET /api/admin/stats
// @access  Private (admin only)
const getStats = async (req, res, next) => {
  try {
    const [totalUsers, totalStudents, totalOrganizers, totalEvents, pendingApprovals] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'organizer' }),
      Event.countDocuments(),
      User.countDocuments({ role: 'organizer', isApproved: false, isRejected: false }),
    ])

    res.json({
      totalUsers,
      totalStudents,
      totalOrganizers,
      totalEvents,
      pendingApprovals,
    })
  } catch (error) {
    next(error)
  }
}

module.exports = {
  getAllUsers,
  deleteUser,
  getPendingOrganizers,
  approveOrganizer,
  getAllEvents,
  deleteEventAsAdmin,
  getStats,
}
