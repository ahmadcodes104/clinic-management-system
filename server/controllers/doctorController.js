const asyncHandler = require('express-async-handler');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Slot = require('../models/Slot');

// @desc    Get all doctors
// @route   GET /api/doctors
// @access  Public
const getDoctors = asyncHandler(async (req, res) => {
  const doctors = await Doctor.find({ isAvailable: true }).populate('user', 'name email');
  res.json(doctors);
});

// @desc    Get doctor by ID
// @route   GET /api/doctors/:id
// @access  Public
const getDoctorById = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id).populate('user', 'name email');
  
  if (doctor) {
    res.json(doctor);
  } else {
    res.status(404);
    throw new Error('Doctor not found');
  }
});

// @desc    Create a new doctor profile and user account (Admin only)
// @route   POST /api/doctors
// @access  Private/Admin
const createDoctor = asyncHandler(async (req, res) => {
  const { name, email, password, phone, specialization, experience, bio, consultationFee } = req.body;

  // 1. Check if user already exists
  const userExists = await User.findOne({ email });
  if (userExists) {
    res.status(400);
    throw new Error('A user with this email already exists');
  }

  // 2. Create the User (with role 'doctor')
  const user = await User.create({
    name,
    email,
    password,
    phone: phone || '',
    role: 'doctor'
  });

  // 3. Create the Doctor Profile linked to this user
  const doctor = await Doctor.create({
    user: user._id,
    specialization,
    experience,
    bio,
    consultationFee,
    image: req.file ? `/uploads/${req.file.filename}` : '' // Save image path if uploaded
  });

  // 4. AUTOMATICALLY GENERATE SLOTS FOR THE NEXT 30 DAYS
  const today = new Date();
  today.setHours(0, 0, 0, 0); 
  const workingHours = ["09:00 AM", "10:00 AM", "11:00 AM", "02:00 PM", "03:00 PM", "04:00 PM"];

  for (let i = 0; i < 30; i++) {
    const slotDate = new Date(today);
    slotDate.setDate(today.getDate() + i);

    const slotExists = await Slot.findOne({ doctor: doctor._id, date: slotDate });
    if (!slotExists) {
      await Slot.create({
        doctor: doctor._id,
        date: slotDate,
        slots: workingHours.map(time => ({ time, isBooked: false }))
      });
    }
  }

  res.status(201).json(doctor);
});

// @desc    Update a doctor
// @route   PUT /api/doctors/:id
// @access  Private/Admin
const updateDoctor = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);

  if (doctor) {
    doctor.specialization = req.body.specialization || doctor.specialization;
    doctor.experience = req.body.experience || doctor.experience;
    doctor.bio = req.body.bio || doctor.bio;
    doctor.consultationFee = req.body.consultationFee || doctor.consultationFee;
    doctor.isAvailable = req.body.isAvailable !== undefined ? req.body.isAvailable : doctor.isAvailable;
    
    if (req.file) {
      doctor.image = `/uploads/${req.file.filename}`;
    }

    const updatedDoctor = await doctor.save();
    res.json(updatedDoctor);
  } else {
    res.status(404);
    throw new Error('Doctor not found');
  }
});

// @desc    Delete a doctor
// @route   DELETE /api/doctors/:id
// @access  Private/Admin
const deleteDoctor = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);

  if (doctor) {
    await doctor.deleteOne();
    res.json({ message: 'Doctor removed' });
  } else {
    res.status(404);
    throw new Error('Doctor not found');
  }
});

module.exports = {
  getDoctors,
  getDoctorById,
  createDoctor,
  updateDoctor,
  deleteDoctor
};