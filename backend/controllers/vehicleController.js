const Vehicle = require('../models/Vehicle');
const Booking = require('../models/Booking');
const { uploadImages } = require('../middleware/upload');

// @desc    Get all vehicles (with filtering & search)
// @route   GET /api/v1/vehicles
// @access  Public
exports.getVehicles = async (req, res) => {
  try {
    const { category, brand, minPrice, maxPrice, transmission, fuelType, startDate, endDate, search } = req.query;

    let query = {};

    // 1. Basic specifications filters
    if (category) query.category = category;
    if (brand) query.brand = new RegExp(brand, 'i');
    if (transmission) query.transmission = transmission;
    if (fuelType) query.fuelType = fuelType;

    // 2. Pricing range
    if (minPrice || maxPrice) {
      query.rentalPricePerDay = {};
      if (minPrice) query.rentalPricePerDay.$gte = Number(minPrice);
      if (maxPrice) query.rentalPricePerDay.$lte = Number(maxPrice);
    }

    // 3. Search query (matches brand or model or description)
    if (search) {
      query.$or = [
        { brand: { $regex: search, $options: 'i' } },
        { model: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // 4. Availability Date Filter
    // Exclude vehicles that are already booked/rented in the chosen timeframe
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);

      if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
        // Find overlapping bookings
        const bookedVehicles = await Booking.find({
          status: { $in: ['Pending', 'Confirmed'] },
          $or: [
            { startDate: { $lte: end }, endDate: { $gte: start } }
          ]
        }).distinct('vehicle');

        query._id = { $nin: bookedVehicles };
      }
    }

    // Always fetch vehicles that are not in Maintenance
    query.availabilityStatus = { $ne: 'Maintenance' };

    const vehicles = await Vehicle.find(query).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: vehicles.length,
      data: vehicles
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get individual vehicle details
// @route   GET /api/v1/vehicles/:id
// @access  Public
exports.getVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) {
      return res.status(404).json({ success: false, message: 'Vehicle not found' });
    }
    return res.status(200).json({ success: true, data: vehicle });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new vehicle
// @route   POST /api/v1/vehicles
// @access  Private/Admin
exports.createVehicle = async (req, res) => {
  try {
    const {
      brand,
      model,
      year,
      category,
      fuelType,
      transmission,
      seatingCapacity,
      rentalPricePerDay,
      description,
      availabilityStatus
    } = req.body;

    // Handle files upload
    let imageUrls = [];
    if (req.files && req.files.length > 0) {
      imageUrls = await uploadImages(req.files);
    }

    const vehicle = await Vehicle.create({
      brand,
      model,
      year: Number(year),
      category,
      fuelType,
      transmission,
      seatingCapacity: Number(seatingCapacity),
      rentalPricePerDay: Number(rentalPricePerDay),
      description,
      images: imageUrls,
      availabilityStatus: availabilityStatus || 'Available'
    });

    return res.status(201).json({
      success: true,
      message: 'Vehicle created successfully!',
      data: vehicle
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update vehicle details
// @route   PUT /api/v1/vehicles/:id
// @access  Private/Admin
exports.updateVehicle = async (req, res) => {
  try {
    let vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) {
      return res.status(404).json({ success: false, message: 'Vehicle not found' });
    }

    const fieldsToUpdate = { ...req.body };

    // Parse numeric fields if supplied as string
    if (fieldsToUpdate.year) fieldsToUpdate.year = Number(fieldsToUpdate.year);
    if (fieldsToUpdate.seatingCapacity) fieldsToUpdate.seatingCapacity = Number(fieldsToUpdate.seatingCapacity);
    if (fieldsToUpdate.rentalPricePerDay) fieldsToUpdate.rentalPricePerDay = Number(fieldsToUpdate.rentalPricePerDay);

    // Handle files upload (append or replace)
    if (req.files && req.files.length > 0) {
      const newUrls = await uploadImages(req.files);
      // Append new images or replace, let's append by default
      fieldsToUpdate.images = [...(vehicle.images || []), ...newUrls];
    }

    vehicle = await Vehicle.findByIdAndUpdate(req.params.id, fieldsToUpdate, {
      new: true,
      runValidators: true
    });

    return res.status(200).json({
      success: true,
      message: 'Vehicle updated successfully!',
      data: vehicle
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete vehicle
// @route   DELETE /api/v1/vehicles/:id
// @access  Private/Admin
exports.deleteVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) {
      return res.status(404).json({ success: false, message: 'Vehicle not found' });
    }

    // Delete matching bookings/reviews/wishlist items or simply remove vehicle
    await Vehicle.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      success: true,
      message: 'Vehicle successfully removed from directory'
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
