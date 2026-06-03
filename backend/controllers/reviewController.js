const Review = require('../models/Review');
const Vehicle = require('../models/Vehicle');
const Booking = require('../models/Booking');

// @desc    Submit rating and review for vehicle
// @route   POST /api/v1/reviews
// @access  Private
exports.createReview = async (req, res) => {
  try {
    const { vehicleId, rating, comment } = req.body;

    if (!vehicleId || !rating || !comment) {
      return res.status(400).json({ success: false, message: 'Please provide vehicle ID, rating, and review comment' });
    }

    // Verify if customer has rented this vehicle before allowing review
    const hasRented = await Booking.findOne({
      customer: req.user.id,
      vehicle: vehicleId,
      status: 'Completed'
    });

    if (!hasRented) {
      return res.status(400).json({
        success: false,
        message: 'You can only review vehicles that you have rented and completed.'
      });
    }

    // Check if customer already submitted a review
    const alreadyReviewed = await Review.findOne({
      vehicle: vehicleId,
      customer: req.user.id
    });

    if (alreadyReviewed) {
      return res.status(400).json({ success: false, message: 'You have already reviewed this vehicle' });
    }

    const review = await Review.create({
      vehicle: vehicleId,
      customer: req.user.id,
      rating: Number(rating),
      comment
    });

    return res.status(201).json({
      success: true,
      message: 'Thank you for your rating and feedback!',
      data: review
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get reviews for specific vehicle
// @route   GET /api/v1/reviews/vehicle/:id
// @access  Public
exports.getVehicleReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ vehicle: req.params.id })
      .populate('customer', 'name')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete review (Admin only/Moderator)
// @route   DELETE /api/v1/reviews/:id
// @access  Private/Admin
exports.deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    await Review.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      success: true,
      message: 'Review deleted successfully'
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all reviews (Admin only)
// @route   GET /api/v1/reviews
// @access  Private/Admin
exports.getAllReviews = async (req, res) => {
  try {
    const reviews = await Review.find()
      .populate('customer', 'name email')
      .populate('vehicle', 'brand model')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
