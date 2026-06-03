const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  vehicle: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vehicle',
    required: true
  },
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  rating: {
    type: Number,
    required: [true, 'Please provide a rating'],
    min: 1,
    max: 5
  },
  comment: {
    type: String,
    required: [true, 'Please provide a review comment']
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Avoid duplicate reviews by the same customer on the same vehicle
reviewSchema.index({ vehicle: 1, customer: 1 }, { unique: true });

// Static method to calculate average rating
reviewSchema.statics.calculateAverageRating = async function(vehicleId) {
  const stats = await this.aggregate([
    { $match: { vehicle: vehicleId } },
    {
      $group: {
        _id: '$vehicle',
        nRating: { $sum: 1 },
        avgRating: { $avg: '$rating' }
      }
    }
  ]);

  if (stats.length > 0) {
    await mongoose.model('Vehicle').findByIdAndUpdate(vehicleId, {
      ratingsAverage: Math.round(stats[0].avgRating * 10) / 10,
      ratingsCount: stats[0].nRating
    });
  } else {
    await mongoose.model('Vehicle').findByIdAndUpdate(vehicleId, {
      ratingsAverage: 0,
      ratingsCount: 0
    });
  }
};

// Call calculateAverageRating after save
reviewSchema.post('save', function() {
  this.constructor.calculateAverageRating(this.vehicle);
});

// Call calculateAverageRating after delete
reviewSchema.post('findOneAndDelete', async function(doc) {
  if (doc) {
    await doc.constructor.calculateAverageRating(doc.vehicle);
  }
});

module.exports = mongoose.model('Review', reviewSchema);
