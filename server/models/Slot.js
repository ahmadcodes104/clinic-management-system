const mongoose = require('mongoose');

const slotSchema = new mongoose.Schema({
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  slots: [
    {
      time: String, // e.g., "10:00 AM"
      isBooked: { type: Boolean, default: false }
    }
  ]
}, {
  timestamps: true
});

module.exports = mongoose.model('Slot', slotSchema);