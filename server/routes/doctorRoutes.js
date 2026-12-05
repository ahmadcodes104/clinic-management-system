const express = require('express');
const router = express.Router();
const { 
    getDoctors, 
    getDoctorById, 
    createDoctor, 
    updateDoctor, 
    deleteDoctor 
} = require('../controllers/doctorController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware'); // <--- THIS WAS MISSING!

// Public routes
router.get('/', getDoctors);
router.get('/:id', getDoctorById);

// Admin only routes
router.post('/', protect, authorize('admin'), upload, createDoctor);
router.put('/:id', protect, authorize('admin'), updateDoctor);
router.delete('/:id', protect, authorize('admin'), deleteDoctor);

module.exports = router;