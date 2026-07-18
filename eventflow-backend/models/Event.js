const mongoose = require('mongoose')

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
    },
    venue: {
      type: String,
      required: [true, 'Venue is required'],
    },
    date: {
      type: String, // stored as display string e.g. "Aug 22, 2026" to match frontend
      required: [true, 'Date is required'],
    },
    time: {
      type: String, // e.g. "9:00 AM"
      required: [true, 'Time is required'],
    },
    // ISO timestamp used for the countdown / sorting on the frontend
    startsAt: {
      type: Date,
      required: [true, 'Start date/time is required'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
    },
    image: {
      type: String, // URL or base64 data URL
      default: '',
    },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    maxParticipants: {
      type: Number,
      required: [true, 'Maximum participants is required'],
      min: 1,
    },
    registeredStudents: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
  },
  { timestamps: true },
)

module.exports = mongoose.model('Event', eventSchema)
