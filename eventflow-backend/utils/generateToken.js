const jwt = require('jsonwebtoken')

// Creates a signed JWT that stores the user's id and role.
// The frontend sends this back in the Authorization header on every request.
const generateToken = (userId, role) => {
  return jwt.sign({ id: userId, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  })
}

module.exports = generateToken
