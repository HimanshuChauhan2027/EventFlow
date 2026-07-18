const bcrypt = require('bcryptjs')
const User = require('../models/User')
const generateToken = require('../utils/generateToken')

// Shapes the user object we send back to the frontend (never send the password)
const buildUserResponse = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  department: user.department,
  isApproved: user.isApproved,
})

// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, role, department } = req.body

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' })
    }

    const allowedRoles = ['student', 'organizer']
    const finalRole = allowedRoles.includes(role) ? role : 'student'
    // Admin accounts can only be created via the seed script, never through this route

    const existingUser = await User.findOne({ email: email.toLowerCase() })
    if (existingUser) {
      return res.status(400).json({ message: 'An account with this email already exists' })
    }

    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(password, salt)

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: finalRole,
      department: department || '',
    })

    const token = generateToken(user._id, user.role)

    res.status(201).json({
      message:
        finalRole === 'organizer'
          ? 'Account created. Your organizer account is pending admin approval.'
          : 'Account created successfully',
      token,
      user: buildUserResponse(user),
    })
  } catch (error) {
    next(error)
  }
}

// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' })
    }

    // password has select: false in the schema, so we explicitly ask for it here
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password')

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    if (user.role === 'organizer' && !user.isApproved) {
      return res.status(403).json({
        message: user.isRejected
          ? 'Your organizer request was rejected by the admin. Contact support for help.'
          : 'Your organizer account is still pending admin approval',
      })
    }

    const token = generateToken(user._id, user.role)

    res.json({
      message: 'Login successful',
      token,
      user: buildUserResponse(user),
    })
  } catch (error) {
    next(error)
  }
}

// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res, next) => {
  try {
    res.json({ user: buildUserResponse(req.user) })
  } catch (error) {
    next(error)
  }
}

// @route   PUT /api/auth/me
// @access  Private
const updateMe = async (req, res, next) => {
  try {
    const { name, department } = req.body

    if (name) req.user.name = name
    if (department !== undefined) req.user.department = department

    await req.user.save()

    res.json({ message: 'Profile updated', user: buildUserResponse(req.user) })
  } catch (error) {
    next(error)
  }
}

module.exports = { registerUser, loginUser, getMe, updateMe }
