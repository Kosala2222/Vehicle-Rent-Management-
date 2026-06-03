const express = require('express');
const router = express.Router();
const {
  checkoutPayment,
  getPaymentHistory,
  getAdminStats
} = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/auth');

router.post('/checkout', protect, checkoutPayment);
router.get('/history', protect, getPaymentHistory);
router.get('/stats', protect, authorize('admin'), getAdminStats);

module.exports = router;
