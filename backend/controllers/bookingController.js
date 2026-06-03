const Booking = require('../models/Booking');
const Vehicle = require('../models/Vehicle');

// @desc    Create a booking
// @route   POST /api/v1/bookings
// @access  Private
exports.createBooking = async (req, res) => {
  try {
    const { vehicleId, startDate, endDate } = req.body;

    if (!vehicleId || !startDate || !endDate) {
      return res.status(400).json({ success: false, message: 'Please provide all booking details (vehicle, start/end dates)' });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (start.getTime() >= end.getTime()) {
      return res.status(400).json({ success: false, message: 'End date must be after start date' });
    }

    if (start.getTime() < new Date().setHours(0, 0, 0, 0)) {
      return res.status(400).json({ success: false, message: 'Start date cannot be in the past' });
    }

    // 1. Get vehicle details and pricing
    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) {
      return res.status(404).json({ success: false, message: 'Vehicle not found' });
    }

    if (vehicle.availabilityStatus === 'Maintenance') {
      return res.status(400).json({ success: false, message: 'Vehicle is currently under maintenance' });
    }

    // 2. Check if the vehicle is already booked for these dates
    const conflictingBooking = await Booking.findOne({
      vehicle: vehicleId,
      status: { $in: ['Pending', 'Confirmed'] },
      $or: [
        { startDate: { $lte: end }, endDate: { $gte: start } }
      ]
    });

    if (conflictingBooking) {
      return res.status(400).json({
        success: false,
        message: 'This vehicle is already reserved for the selected dates'
      });
    }

    // 3. Compute duration & pricing
    const diffTime = Math.abs(end - start);
    let totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (totalDays === 0) totalDays = 1; // Minimum charge 1 day

    const totalPrice = totalDays * vehicle.rentalPricePerDay;

    // 4. Register booking
    const booking = await Booking.create({
      customer: req.user.id,
      vehicle: vehicleId,
      startDate: start,
      endDate: end,
      totalDays,
      totalPrice,
      status: 'Pending',
      paymentStatus: 'Unpaid'
    });

    // Populate details
    await booking.populate('vehicle');

    return res.status(201).json({
      success: true,
      message: 'Vehicle booking initiated!',
      data: booking
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get customer booking history
// @route   GET /api/v1/bookings/my-bookings
// @access  Private
exports.getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ customer: req.user.id })
      .populate('vehicle')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Cancel booking
// @route   PUT /api/v1/bookings/:id/cancel
// @access  Private
exports.cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Check ownership or admin role
    if (booking.customer.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to cancel this booking' });
    }

    if (booking.status === 'Completed') {
      return res.status(400).json({ success: false, message: 'Cannot cancel a completed booking' });
    }

    booking.status = 'Cancelled';
    // If it was already paid, maybe process a refund model trigger
    if (booking.paymentStatus === 'Paid') {
      booking.paymentStatus = 'Refunded';
    }

    await booking.save();

    // Release vehicle availability status if needed
    // Update vehicle status back to Available
    await Vehicle.findByIdAndUpdate(booking.vehicle, { availabilityStatus: 'Available' });

    return res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully!',
      data: booking
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all bookings (Admin only)
// @route   GET /api/v1/bookings
// @access  Private/Admin
exports.getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('customer', 'name email')
      .populate('vehicle')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update booking status (Admin only)
// @route   PUT /api/v1/bookings/:id/status
// @access  Private/Admin
exports.updateBookingStatus = async (req, res) => {
  try {
    const { status, paymentStatus } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (status) booking.status = status;
    if (paymentStatus) booking.paymentStatus = paymentStatus;

    await booking.save();

    // Adjust availability state based on statuses
    if (booking.status === 'Confirmed') {
      await Vehicle.findByIdAndUpdate(booking.vehicle, { availabilityStatus: 'Rented' });
    } else if (booking.status === 'Completed' || booking.status === 'Cancelled') {
      await Vehicle.findByIdAndUpdate(booking.vehicle, { availabilityStatus: 'Available' });
    }

    return res.status(200).json({
      success: true,
      message: 'Booking state updated!',
      data: booking
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
