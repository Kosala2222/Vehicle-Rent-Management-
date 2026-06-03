const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema({
  brand: {
    type: String,
    required: [true, 'Brand is required'],
    trim: true
  },
  model: {
    type: String,
    required: [true, 'Model is required'],
    trim: true
  },
  year: {
    type: Number,
    required: [true, 'Year is required']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['Car', 'SUV', 'Van', 'Bike', 'Luxury']
  },
  fuelType: {
    type: String,
    required: [true, 'Fuel Type is required'],
    enum: ['Petrol', 'Diesel', 'Hybrid', 'Electric']
  },
  transmission: {
    type: String,
    required: [true, 'Transmission is required'],
    enum: ['Manual', 'Automatic']
  },
  seatingCapacity: {
    type: Number,
    required: [true, 'Seating Capacity is required']
  },
  rentalPricePerDay: {
    type: Number,
    required: [true, 'Rental Price per day is required']
  },
  description: {
    type: String,
    required: [true, 'Description is required']
  },
  images: {
    type: [String],
    default: []
  },
  availabilityStatus: {
    type: String,
    enum: ['Available', 'Rented', 'Maintenance'],
    default: 'Available'
  },
  ratingsAverage: {
    type: Number,
    default: 0
  },
  ratingsCount: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Vehicle', vehicleSchema);
