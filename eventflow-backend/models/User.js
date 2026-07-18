const mongoose = require('mongoose')

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false, // never return password by default
    },
    role: {
      type: String,
      enum: ['student', 'organizer', 'admin'],
      default: 'student',
    },
    department: {
      type: String,
      default: '',
    },
    // Organizer accounts must be approved by an admin before they can log in
    isApproved: {
      type: Boolean,
      default: function () {
        // students and admins don't need approval, only organizers do
        return this.role !== 'organizer'
      },
    },
    // Organizers can be rejected by an admin, hiding them from the pending list
    isRejected: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }, // adds createdAt and updatedAt automatically
)

module.exports = mongoose.model('User', userSchema)
