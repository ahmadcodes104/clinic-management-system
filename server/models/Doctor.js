const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  specialization: { type: String, required: true },
  experience: { type: Number, required: true },
  bio: { type: String },
  consultationFee: { type: Number, required: true },
  isAvailable: { type: Boolean, default: true },
  image: { type: String, default: '' } // <--- The new image field
}, { timestamps: true });

module.exports = mongoose.model('Doctor', doctorSchema);