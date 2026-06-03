const express = require('express');
const router = express.Router();
const {
  getWishlist,
  toggleWishlist
} = require('../controllers/wishlistController');
const { protect } = require('../middleware/auth');

router.use(protect); // All wishlist routes require authentication

router.route('/')
  .get(getWishlist);

router.route('/:vehicleId')
  .post(toggleWishlist);

module.exports = router;
