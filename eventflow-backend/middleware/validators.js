const { body, validationResult } = require('express-validator')

// Runs after a validator chain - if any rule failed, respond with 400
// and a simple list of messages instead of continuing to the controller.
const handleValidation = (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: 'Validation failed',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    })
  }
  next()
}

const registerRules = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('A valid email is required').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').optional().isIn(['student', 'organizer']).withMessage('Role must be student or organizer'),
  handleValidation,
]

const loginRules = [
  body('email').isEmail().withMessage('A valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
  handleValidation,
]

const createEventRules = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('venue').trim().notEmpty().withMessage('Venue is required'),
  body('date').trim().notEmpty().withMessage('Date is required'),
  body('time').trim().notEmpty().withMessage('Time is required'),
  body('startsAt').isISO8601().withMessage('startsAt must be a valid date/time'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('maxParticipants').isInt({ min: 1 }).withMessage('Maximum participants must be at least 1'),
  handleValidation,
]

const updateEventRules = [
  body('title').optional().trim().notEmpty().withMessage('Title cannot be empty'),
  body('description').optional().trim().notEmpty().withMessage('Description cannot be empty'),
  body('venue').optional().trim().notEmpty().withMessage('Venue cannot be empty'),
  body('date').optional().trim().notEmpty().withMessage('Date cannot be empty'),
  body('time').optional().trim().notEmpty().withMessage('Time cannot be empty'),
  body('startsAt').optional().isISO8601().withMessage('startsAt must be a valid date/time'),
  body('category').optional().trim().notEmpty().withMessage('Category cannot be empty'),
  body('maxParticipants').optional().isInt({ min: 1 }).withMessage('Maximum participants must be at least 1'),
  handleValidation,
]

const approveOrganizerRules = [
  body('approve').optional().isBoolean().withMessage('approve must be true or false'),
  handleValidation,
]

module.exports = {
  registerRules,
  loginRules,
  createEventRules,
  updateEventRules,
  approveOrganizerRules,
}
