const express = require('express');
const router = express.Router();
const {
  createBooking,
  getMyBookings,
  cancelBooking,
  getAllBookings,
  updateBookingStatus
} = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/auth');

router.route('/')
  .get(protect, authorize('admin'), getAllBookings)
  .post(protect, createBooking);

router.get('/my-bookings', protect, getMyBookings);

router.put('/:id/cancel', protect, cancelBooking);
router.put('/:id/status', protect, authorize('admin'), updateBookingStatus);

module.exports = router;
