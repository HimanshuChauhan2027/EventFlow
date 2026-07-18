const jwt = require('jsonwebtoken')
const User = require('../models/User')

// Verifies the JWT sent in the Authorization header and attaches
// the logged-in user (without password) to req.user
const protect = async (req, res, next) => {
  try {
    let token

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1]
    }

    if (!token) {
      return res.status(401).json({ message: 'Not authorized, no token provided' })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    const user = await User.findById(decoded.id)
    if (!user) {
      return res.status(401).json({ message: 'Not authorized, user no longer exists' })
    }

    req.user = user
    next()
  } catch (error) {
    return res.status(401).json({ message: 'Not authorized, token failed or expired' })
  }
}

// Like `protect`, but does not fail the request if there is no token.
// Used on public routes (like viewing events) that behave slightly
// differently when the visitor happens to be logged in.
const optionalAuth = async (req, res, next) => {
  try {
    let token
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1]
    }

    if (!token) return next()

    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    const user = await User.findById(decoded.id)
    if (user) req.user = user

    next()
  } catch (error) {
    // invalid/expired token on a public route - just continue as a guest
    next()
  }
}

module.exports = { protect, optionalAuth }
