const Wishlist = require('../models/Wishlist');

// @desc    Get user's wishlist items
// @route   GET /api/v1/wishlist
// @access  Private
exports.getWishlist = async (req, res) => {
  try {
    let wishlist = await Wishlist.findOne({ customer: req.user.id }).populate('vehicles');
    
    // Create wishlist if not already exists
    if (!wishlist) {
      wishlist = await Wishlist.create({ customer: req.user.id, vehicles: [] });
    }

    return res.status(200).json({
      success: true,
      data: wishlist.vehicles
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Toggle vehicle in wishlist (Add/Remove)
// @route   POST /api/v1/wishlist/:vehicleId
// @access  Private
exports.toggleWishlist = async (req, res) => {
  try {
    const { vehicleId } = req.params;
    let wishlist = await Wishlist.findOne({ customer: req.user.id });

    if (!wishlist) {
      wishlist = await Wishlist.create({ customer: req.user.id, vehicles: [] });
    }

    const index = wishlist.vehicles.indexOf(vehicleId);
    let message = '';
    
    if (index === -1) {
      // Add to wishlist
      wishlist.vehicles.push(vehicleId);
      message = 'Added to favorites!';
    } else {
      // Remove from wishlist
      wishlist.vehicles.splice(index, 1);
      message = 'Removed from favorites.';
    }

    await wishlist.save();
    await wishlist.populate('vehicles');

    return res.status(200).json({
      success: true,
      message,
      data: wishlist.vehicles
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
