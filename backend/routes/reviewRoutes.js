const express = require('express');
const router = express.Router();
const {
  createReview,
  getVehicleReviews,
  deleteReview,
  getAllReviews
} = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/auth');

router.route('/')
  .get(protect, authorize('admin'), getAllReviews)
  .post(protect, createReview);

router.get('/vehicle/:id', getVehicleReviews);
router.delete('/:id', protect, authorize('admin'), deleteReview);

module.exports = router;
