const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: '../.env' }); // load from parent folder if executed in script folder

const User = require('../models/User');
const Vehicle = require('../models/Vehicle');
const Booking = require('../models/Booking');
const Review = require('../models/Review');
const Wishlist = require('../models/Wishlist');
const Payment = require('../models/Payment');

const seedData = async () => {
  try {
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/vehicle_rental';
    console.log('Connecting to database for seeding...');
    await mongoose.connect(MONGODB_URI);
    console.log('Connected.');

    // Clear existing data
    console.log('Clearing existing data...');
    await User.deleteMany();
    await Vehicle.deleteMany();
    await Booking.deleteMany();
    await Review.deleteMany();
    await Wishlist.deleteMany();
    await Payment.deleteMany();
    console.log('Collections cleared.');

    // 1. Seed Users
    console.log('Seeding users...');
    const adminPassword = await bcrypt.hash('admin123', 10);
    const customerPassword = await bcrypt.hash('customer123', 10);

    const adminUser = await User.create({
      name: 'Admin Manager',
      email: 'admin@vehiclerent.com',
      password: adminPassword,
      role: 'admin'
    });

    const customerUser = await User.create({
      name: 'John Doe',
      email: 'john@gmail.com',
      password: customerPassword,
      role: 'customer'
    });

    console.log('Users seeded successfully.');

    // 2. Seed Vehicles
    console.log('Seeding vehicles...');
    const vehiclesData = [
      {
        brand: 'Tesla',
        model: 'Model 3',
        year: 2023,
        category: 'Car',
        fuelType: 'Electric',
        transmission: 'Automatic',
        seatingCapacity: 5,
        rentalPricePerDay: 85,
        description: 'Experience premium electric driving. State-of-the-art autopilot, long battery life, and minimalist interior.',
        images: [
          'https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1536700503339-1e4b06520771?auto=format&fit=crop&w=800&q=80'
        ],
        availabilityStatus: 'Available'
      },
      {
        brand: 'Toyota',
        model: 'Land Cruiser',
        year: 2022,
        category: 'SUV',
        fuelType: 'Petrol',
        transmission: 'Automatic',
        seatingCapacity: 7,
        rentalPricePerDay: 150,
        description: 'Ultimate rugged offroad power and premium comfort. Perfect for long family road trips and challenging terrains.',
        images: [
          'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80'
        ],
        availabilityStatus: 'Available'
      },
      {
        brand: 'Porsche',
        model: '911 Carrera',
        year: 2024,
        category: 'Luxury',
        fuelType: 'Petrol',
        transmission: 'Automatic',
        seatingCapacity: 4,
        rentalPricePerDay: 350,
        description: 'The benchmark high-performance luxury sports car. Stunning handling, powerful acceleration, and prestigious status.',
        images: [
          'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80'
        ],
        availabilityStatus: 'Available'
      },
      {
        brand: 'Mercedes',
        model: 'Sprinter',
        year: 2021,
        category: 'Van',
        fuelType: 'Diesel',
        transmission: 'Automatic',
        seatingCapacity: 12,
        rentalPricePerDay: 180,
        description: 'Spacious high-roof cargo and passenger transport van. Exceptional build quality, safety assists, and passenger luxury.',
        images: [
          'https://images.unsplash.com/photo-1532581291347-9c39cf10a73c?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=800&q=80'
        ],
        availabilityStatus: 'Available'
      },
      {
        brand: 'Harley-Davidson',
        model: 'Iron 883',
        year: 2022,
        category: 'Bike',
        fuelType: 'Petrol',
        transmission: 'Manual',
        seatingCapacity: 1,
        rentalPricePerDay: 75,
        description: 'Authentic American cruiser motorcycle. Raw attitude, rumbling performance, and classical dark custom style.',
        images: [
          'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=800&q=80'
        ],
        availabilityStatus: 'Available'
      },
      {
        brand: 'Range Rover',
        model: 'Sport',
        year: 2023,
        category: 'Luxury',
        fuelType: 'Hybrid',
        transmission: 'Automatic',
        seatingCapacity: 5,
        rentalPricePerDay: 250,
        description: 'Refined modern SUV design. Elegant, hybrid power efficiency, and premium comfort for elite travelers.',
        images: [
          'https://images.unsplash.com/photo-1508974239320-0a029497e820?auto=format&fit=crop&w=800&q=80'
        ],
        availabilityStatus: 'Available'
      }
    ];

    const seededVehicles = await Vehicle.insertMany(vehiclesData);
    console.log(`${seededVehicles.length} vehicles seeded successfully.`);

    // 3. Seed Booking & Payment History (Simulated)
    console.log('Seeding mock bookings and payments history...');
    
    // Create one completed booking with reviews for Tesla Model 3
    const tesla = seededVehicles[0];
    const completedBooking = await Booking.create({
      customer: customerUser._id,
      vehicle: tesla._id,
      startDate: new Date('2026-05-10'),
      endDate: new Date('2026-05-15'),
      totalDays: 5,
      totalPrice: 425,
      status: 'Completed',
      paymentStatus: 'Paid'
    });

    await Payment.create({
      booking: completedBooking._id,
      customer: customerUser._id,
      amount: 425,
      paymentMethod: 'Stripe',
      transactionId: 'TXN-INITIAL-SEED-PAY',
      status: 'Success'
    });

    // Create review for this completed booking
    await Review.create({
      vehicle: tesla._id,
      customer: customerUser._id,
      rating: 5,
      comment: 'Excellent electric driving range and smooth service. Tesla Model 3 was absolutely spotless!'
    });

    // Create one upcoming active/confirmed booking for Toyota Land Cruiser
    const toyota = seededVehicles[1];
    const activeBooking = await Booking.create({
      customer: customerUser._id,
      vehicle: toyota._id,
      startDate: new Date('2026-07-01'),
      endDate: new Date('2026-07-05'),
      totalDays: 4,
      totalPrice: 600,
      status: 'Confirmed',
      paymentStatus: 'Paid'
    });

    await Payment.create({
      booking: activeBooking._id,
      customer: customerUser._id,
      amount: 600,
      paymentMethod: 'PayPal',
      transactionId: 'TXN-ACTIVE-SEED-PAY',
      status: 'Success'
    });

    // Update land cruiser status to Rented
    toyota.availabilityStatus = 'Rented';
    await toyota.save();

    console.log('Completed seeding all demo/testing data successfully.');
    process.exit(0);
  } catch (error) {
    console.error('Error during data seeding process:', error.message);
    process.exit(1);
  }
};

seedData();
