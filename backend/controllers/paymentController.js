const Payment = require('../models/Payment');
const Booking = require('../models/Booking');
const Vehicle = require('../models/Vehicle');
const User = require('../models/User');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || 'mock');

// @desc    Process vehicle payment
// @route   POST /api/v1/payments/checkout
// @access  Private
exports.checkoutPayment = async (req, res) => {
  try {
    const { bookingId, paymentMethod, cardDetails } = req.body;

    if (!bookingId || !paymentMethod) {
      return res.status(400).json({ success: false, message: 'Booking ID and payment method are required' });
    }

    const booking = await Booking.findById(bookingId).populate('vehicle');
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.paymentStatus === 'Paid') {
      return res.status(400).json({ success: false, message: 'This booking has already been paid' });
    }

    let transactionId = 'TXN-' + Math.random().toString(36).substr(2, 9).toUpperCase();
    let status = 'Success';
    let receiptUrl = `https://receipt-generator.example.com/receipts/${transactionId}.pdf`;

    // Process payment integration mock/real logic
    if (paymentMethod === 'Stripe') {
      if (process.env.STRIPE_SECRET_KEY && process.env.STRIPE_SECRET_KEY !== 'mock_stripe_key') {
        try {
          // Real Stripe processing (Simulated payment intent completion)
          const paymentIntent = await stripe.paymentIntents.create({
            amount: booking.totalPrice * 100, // Stripe charges in cents
            currency: 'usd',
            payment_method_types: ['card'],
            metadata: { bookingId: booking._id.toString() }
          });
          transactionId = paymentIntent.id;
        } catch (stripeErr) {
          console.error('Stripe real checkout error:', stripeErr);
          return res.status(400).json({ success: false, message: stripeErr.message });
        }
      } else {
        // Standard mock Stripe transaction ID
        transactionId = 'STRIPE-MOCK-' + Date.now();
      }
    } else if (paymentMethod === 'PayPal') {
      transactionId = 'PAYPAL-MOCK-' + Date.now();
    } else if (paymentMethod === 'Cash') {
      status = 'Pending'; // Cash payments remain pending until admin verifies and marks Paid
      transactionId = 'CASH-REF-' + Date.now();
    }

    // Create payment entry
    const payment = await Payment.create({
      booking: bookingId,
      customer: req.user.id,
      amount: booking.totalPrice,
      paymentMethod,
      transactionId,
      status,
      receiptUrl
    });

    // Update booking state if payment succeeded immediately
    if (status === 'Success') {
      booking.paymentStatus = 'Paid';
      booking.status = 'Confirmed';
      await booking.save();

      // Set vehicle status to Rented
      await Vehicle.findByIdAndUpdate(booking.vehicle, { availabilityStatus: 'Rented' });
    } else if (paymentMethod === 'Cash') {
      booking.paymentStatus = 'Unpaid';
      await booking.save();
    }

    return res.status(200).json({
      success: true,
      message: paymentMethod === 'Cash' 
        ? 'Cash reservation locked! Please pay upon vehicle collection.' 
        : 'Payment successfully processed!',
      data: payment
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get customer payment history
// @route   GET /api/v1/payments/history
// @access  Private
exports.getPaymentHistory = async (req, res) => {
  try {
    const payments = await Payment.find({ customer: req.user.id })
      .populate('booking')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: payments.length,
      data: payments
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get dashboard metrics & revenue analytics (Admin only)
// @route   GET /api/v1/payments/stats
// @access  Private/Admin
exports.getAdminStats = async (req, res) => {
  try {
    // 1. Core analytics
    const totalUsers = await User.countDocuments({ role: 'customer' });
    const totalVehicles = await Vehicle.countDocuments();
    const totalBookings = await Booking.countDocuments();
    
    // Revenue calculations (Stripe + PayPal + Confirmed Cash)
    const successPayments = await Payment.find({ status: 'Success' });
    const totalRevenue = successPayments.reduce((acc, pay) => acc + pay.amount, 0);

    // 2. Active rentals count
    const activeRentals = await Booking.countDocuments({ status: 'Confirmed' });

    // 3. Category distribution data
    const categoryStats = await Vehicle.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);

    // 4. Monthly Revenue simulation (Group success payments by month)
    const monthlyRevenue = await Payment.aggregate([
      { $match: { status: 'Success' } },
      {
        $group: {
          _id: { $month: '$createdAt' },
          revenue: { $sum: '$amount' }
        }
      },
      { $sort: { '_id': 1 } }
    ]);

    // Map month integers to names
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const revenueByMonth = monthlyRevenue.map(m => ({
      month: monthNames[m._id - 1] || `Month ${m._id}`,
      revenue: m.revenue
    }));

    return res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalVehicles,
        totalBookings,
        totalRevenue,
        activeRentals,
        categoryStats,
        revenueByMonth: revenueByMonth.length > 0 ? revenueByMonth : [{ month: 'June', revenue: totalRevenue }]
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
