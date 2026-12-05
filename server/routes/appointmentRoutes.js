const express = require('express');
const router = express.Router();
const { bookAppointment, getMyAppointments, getAllAppointments, updateAppointmentStatus,getAvailableSlots,getDoctorAppointments } = require('../controllers/appointmentController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// Both routes require the user to be logged in
router.post('/book', protect, bookAppointment);
router.get('/my-appointments', protect, getMyAppointments);

module.exports = router;
// Admin Routes
router.get('/admin/all', protect, authorize('admin'), getAllAppointments);
router.put('/admin/:id', protect, authorize('admin', 'doctor'), updateAppointmentStatus);

router.get('/slots/:doctorId', getAvailableSlots);

// Doctor Route
router.get('/doctor/my-appointments', protect, authorize('doctor'), getDoctorAppointments);