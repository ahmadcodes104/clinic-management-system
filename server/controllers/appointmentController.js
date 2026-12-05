const asyncHandler = require('express-async-handler');
const Appointment = require('../models/Appointment');
const Slot = require('../models/Slot');
const User = require('../models/User'); 
const Doctor = require('../models/Doctor');

// @desc    Book an appointment
// @route   POST /api/appointments/book
// @access  Private/Patient
const bookAppointment = asyncHandler(async (req, res) => {
  const { doctorId, date, timeSlot } = req.body;
  const patientId = req.user._id; // Get patient ID from the authenticated user

  // 1. Create a date range for the entire day (Timezone-proof)
  const startOfDay = new Date(date);
  startOfDay.setUTCHours(0, 0, 0, 0);
  
  const endOfDay = new Date(date);
  endOfDay.setUTCHours(23, 59, 59, 999);

  // 2. Check if the slot record exists for this doctor on this date range
  const slotRecord = await Slot.findOne({ 
      doctor: doctorId, 
      date: { $gte: startOfDay, $lte: endOfDay } 
  });
  
  if (!slotRecord) {
    res.status(404);
    throw new Error('No slots available for this doctor on this date');
  }

  // 3. Find the specific time slot within the record
  const specificSlot = slotRecord.slots.find(s => s.time === timeSlot);

  if (!specificSlot) {
    res.status(404);
    throw new Error('Invalid time slot');
  }

  // 4. Check if it's already booked (Prevent Double Booking!)
  if (specificSlot.isBooked) {
    res.status(400);
    throw new Error('This time slot is already booked');
  }

  // 5. Create the appointment
  const appointment = await Appointment.create({
    patient: patientId,
    doctor: doctorId,
    date: startOfDay, // Save as a proper Date object
    timeSlot
  });

  // 6. Mark the slot as booked in the database
  specificSlot.isBooked = true;
  await slotRecord.save();

  res.status(201).json(appointment);
});

// @desc    Get patient's appointments
// @route   GET /api/appointments/my-appointments
// @access  Private/Patient
const getMyAppointments = asyncHandler(async (req, res) => {
  // Find appointments and populate the doctor
  const appointments = await Appointment.find({ patient: req.user._id })
    .populate('doctor', 'specialization user')
    .populate({
      path: 'doctor',
      populate: {
        path: 'user',
        select: 'name'
      }
    });

  // Manually extract doctor info to ensure it works
  const response = await Promise.all(appointments.map(async (app) => {
    let doctorName = 'Unknown';
    let specialization = 'General';
    
    if (app.doctor) {
      specialization = app.doctor.specialization || 'General';
      
      if (app.doctor.user && app.doctor.user.name) {
        doctorName = app.doctor.user.name;
      }
    }

    return {
      _id: app._id,
      date: app.date,
      timeSlot: app.timeSlot,
      status: app.status,
      doctorName: doctorName,
      specialization: specialization
    };
  }));

  res.json(response);
});

// @desc    Get all appointments (Admin only)
// @route   GET /api/appointments/admin/all
// @access  Private/Admin
const getAllAppointments = asyncHandler(async (req, res) => {
  // 1. Find all appointments and populate basic references
  const appointments = await Appointment.find({})
    .populate('patient', 'name email phone')
    .populate('doctor', 'specialization user');

  // 2. Manually fetch names to avoid nested populate crashes
  const response = await Promise.all(appointments.map(async (app) => {
    let patientName = 'Unknown Patient';
    let patientEmail = 'N/A';
    let doctorName = 'Unknown Doctor';

    if (app.patient) {
      patientName = app.patient.name || 'Unknown Patient';
      patientEmail = app.patient.email || 'N/A';
    }

    if (app.doctor && app.doctor.user) {
      const docUser = await User.findById(app.doctor.user).select('name');
      if (docUser) doctorName = docUser.name;
    }

    return {
      _id: app._id,
      date: app.date,
      timeSlot: app.timeSlot,
      status: app.status,
      patientName,
      patientEmail,
      doctorName,
      specialization: app.doctor ? app.doctor.specialization : 'General'
    };
  }));

  res.json(response);
});

// @desc    Update appointment status (Admin/Doctor only)
// @route   PUT /api/appointments/admin/:id
// @access  Private/Admin
const updateAppointmentStatus = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);

  if (appointment) {
    appointment.status = req.body.status || appointment.status;
    
    // If cancelled, we should probably free up the slot (Optional but good practice)
    if (req.body.status === 'cancelled') {
      const slotRecord = await Slot.findOne({ doctor: appointment.doctor, date: appointment.date });
      if (slotRecord) {
        const slot = slotRecord.slots.find(s => s.time === appointment.timeSlot);
        if (slot) slot.isBooked = false;
        await slotRecord.save();
      }
    }

    const updatedAppointment = await appointment.save();
    res.json(updatedAppointment);
  } else {
    res.status(404);
    throw new Error('Appointment not found');
  }
});

// @desc    Get available slots for a doctor on a specific date
// @route   GET /api/appointments/slots/:doctorId
// @access  Public
// @desc    Get available slots for a doctor on a specific date
// @route   GET /api/appointments/slots/:doctorId
// @access  Public
const getAvailableSlots = asyncHandler(async (req, res) => {
  const { doctorId } = req.params;
  const { date } = req.query; // e.g., "2026-08-10"

  // Create a date range for the entire day to prevent timezone mismatches
  const startOfDay = new Date(date);
  startOfDay.setUTCHours(0, 0, 0, 0);
  
  const endOfDay = new Date(date);
  endOfDay.setUTCHours(23, 59, 59, 999);

  // Find slots that fall anywhere within this 24-hour window
  const slotRecord = await Slot.findOne({ 
      doctor: doctorId, 
      date: { $gte: startOfDay, $lte: endOfDay } 
  });

  if (!slotRecord) {
    return res.json([]); // Return empty array if no slots exist
  }

  res.json(slotRecord.slots);
});

// @desc    Get doctor's appointments
// @route   GET /api/appointments/doctor/my-appointments
// @access  Private/Doctor
const getDoctorAppointments = asyncHandler(async (req, res) => {
  // Find the doctor profile for this user
  const doctor = await Doctor.findOne({ user: req.user._id });
  
  if (!doctor) {
    res.status(404);
    throw new Error('Doctor profile not found');
  }

  // Find all appointments for this doctor
  const appointments = await Appointment.find({ doctor: doctor._id })
    .populate('patient', 'name email phone')
    .populate('doctor', 'specialization');

  res.json(appointments);
});

module.exports = { bookAppointment, getMyAppointments, getAllAppointments, updateAppointmentStatus,getAvailableSlots, getDoctorAppointments };
