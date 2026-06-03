import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { 
  Heart, Calendar, Star, Users, Fuel, Settings, AlertTriangle, ShieldCheck, 
  CreditCard, Sparkles, MessageSquare, Plus, ArrowLeft, CheckCircle2 
} from 'lucide-react';

export default function VehicleDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isFavorite, toggleFavorite } = useWishlist();

  const [vehicle, setVehicle] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Gallery current image index
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Booking states
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [bookingDays, setBookingDays] = useState(0);
  const [bookingCost, setBookingCost] = useState(0);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(null); // stores reservation info

  // Checkout Modal Drawer
  const [showCheckout, setShowCheckout] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('Stripe');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [paymentLoading, setPaymentLoading] = useState(false);

  // Add Review form
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');

  // Fetch individual vehicle specs and reviews
  const loadData = async () => {
    try {
      setLoading(true);
      setError('');
      
      const vRes = await axios.get(`http://localhost:5000/api/v1/vehicles/${id}`);
      if (vRes.data.success) {
        setVehicle(vRes.data.data);
      }

      const rRes = await axios.get(`http://localhost:5000/api/v1/reviews/vehicle/${id}`);
      if (rRes.data.success) {
        setReviews(rRes.data.data);
      }
    } catch (err) {
      console.error(err);
      setError('Could not retrieve vehicle details. It might not exist.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  // Compute cost whenever dates change
  useEffect(() => {
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      if (start.getTime() < end.getTime()) {
        const diffTime = Math.abs(end - start);
        let days = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (days === 0) days = 1;
        setBookingDays(days);
        if (vehicle) {
          setBookingCost(days * vehicle.rentalPricePerDay);
        }
        setBookingError('');
      } else {
        setBookingDays(0);
        setBookingCost(0);
      }
    } else {
      setBookingDays(0);
      setBookingCost(0);
    }
  }, [startDate, endDate, vehicle]);

  // Start booking trigger -> unlocks Checkout Drawer
  const handleInitiateBooking = (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    if (!startDate || !endDate) {
      setBookingError('Please select pickup and return dates.');
      return;
    }
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (start.getTime() >= end.getTime()) {
      setBookingError('Return date must be after pickup date.');
      return;
    }
    setBookingError('');
    setShowCheckout(true);
  };

  // Submit complete payment and lock reservation
  const handleCompletePayment = async (e) => {
    e.preventDefault();
    setPaymentLoading(true);
    setBookingError('');
    
    try {
      // 1. Create Booking Record
      const bRes = await axios.post('http://localhost:5000/api/v1/bookings', {
        vehicleId: vehicle._id,
        startDate,
        endDate
      });

      if (!bRes.data.success) {
        throw new Error(bRes.data.message || 'Failed to initialize booking.');
      }

      const bookingData = bRes.data.data;

      // 2. Process simulated/real Payment Intent
      const pRes = await axios.post('http://localhost:5000/api/v1/payments/checkout', {
        bookingId: bookingData._id,
        paymentMethod
      });

      if (pRes.data.success) {
        setBookingSuccess({
          booking: bookingData,
          payment: pRes.data.data,
          message: pRes.data.message
        });
        setShowCheckout(false);
        // Refresh details (availability status changed)
        loadData();
      }
    } catch (err) {
      console.error(err);
      setBookingError(err.response?.data?.message || err.message || 'Checkout failed.');
      setShowCheckout(false);
    } finally {
      setPaymentLoading(false);
    }
  };

  // Submit Rating & Review comment
  const handleAddReview = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    setReviewLoading(true);
    setReviewError('');
    setReviewSuccess('');

    try {
      const res = await axios.post('http://localhost:5000/api/v1/reviews', {
        vehicleId: id,
        rating: reviewRating,
        comment: reviewComment
      });

      if (res.data.success) {
        setReviewSuccess('Thank you for rating this vehicle!');
        setReviewComment('');
        // Reload reviews & average ratings
        loadData();
      }
    } catch (err) {
      console.error(err);
      setReviewError(err.response?.data?.message || 'Failed to submit review. Note: You can only review cars you have successfully rented and completed.');
    } finally {
      setReviewLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary-600 border-r-transparent"></div>
        <p className="text-slate-500 text-xs mt-2">Loading vehicle details...</p>
      </div>
    );
  }

  if (error || !vehicle) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <div className="bg-red-50 text-red-800 p-6 rounded-2xl border border-red-100 shadow-premium">
          <AlertTriangle className="h-10 w-10 text-red-500 mx-auto mb-3" />
          <h3 className="text-lg font-bold m-0">Failed to Load Vehicle</h3>
          <p className="text-xs text-slate-500 mt-2">{error || 'Vehicle record could not be found.'}</p>
          <button 
            onClick={() => navigate('/vehicles')}
            className="mt-4 bg-slate-900 text-white text-xs font-bold px-4 py-2 rounded-lg cursor-pointer"
          >
            Back to fleet list
          </button>
        </div>
      </div>
    );
  }

  const galleryImages = vehicle.images && vehicle.images.length > 0 
    ? vehicle.images 
    : ['https://images.unsplash.com/photo-1542282088-fe8426682b8f?auto=format&fit=crop&w=800&q=80'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans">
      {/* Back link */}
      <button 
        onClick={() => navigate('/vehicles')}
        className="flex items-center space-x-2 text-xs font-bold text-slate-500 hover:text-primary-600 transition-colors mb-6 cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Directory</span>
      </button>

      {/* Main Container Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column (2/3 width): Gallery & Specifications */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Visual Gallery */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-premium overflow-hidden p-4">
            <div className="h-[400px] bg-slate-50 rounded-xl overflow-hidden relative">
              <img 
                src={galleryImages[activeImageIndex]} 
                alt={`${vehicle.brand} ${vehicle.model}`} 
                className="w-full h-full object-contain"
              />
              <button
                onClick={() => toggleFavorite(vehicle._id)}
                className={`absolute top-4 right-4 p-2.5 rounded-full shadow-premium backdrop-blur-md transition-colors cursor-pointer border ${
                  isFavorite(vehicle._id)
                    ? 'bg-red-50 border-red-200 text-red-500'
                    : 'bg-white/90 border-white/10 text-slate-500 hover:text-red-500'
                }`}
              >
                <Heart className={`h-5 w-5 ${isFavorite(vehicle._id) ? 'fill-current' : ''}`} />
              </button>
            </div>

            {/* Thumbnail selector */}
            {galleryImages.length > 1 && (
              <div className="flex space-x-3 mt-4 overflow-x-auto pb-1">
                {galleryImages.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`h-16 w-24 shrink-0 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                      activeImageIndex === idx ? 'border-primary-550 shadow' : 'border-transparent hover:border-slate-300'
                    }`}
                  >
                    <img src={img} alt="Thumbnail" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Description & Vehicle Details */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-premium space-y-6">
            <div>
              <div className="flex items-center space-x-2 text-primary-600 font-bold text-xs uppercase tracking-widest">
                <span>{vehicle.category}</span>
                <span>•</span>
                <span>{vehicle.year}</span>
              </div>
              <h1 className="text-3xl font-extrabold text-slate-900 m-0 mt-1">{vehicle.brand} {vehicle.model}</h1>
            </div>

            <p className="text-slate-650 text-sm leading-relaxed border-t border-slate-50 pt-4">
              {vehicle.description}
            </p>

            {/* Specifications Details Grid */}
            <div className="border-t border-slate-55 pt-6">
              <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-widest mb-4">Specifications</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-semibold">
                
                <div className="bg-slate-50 p-4 rounded-xl space-y-1">
                  <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider block">Capacity</span>
                  <div className="flex items-center space-x-1.5 text-slate-800">
                    <Users className="h-4 w-4 text-primary-500 shrink-0" />
                    <span>{vehicle.seatingCapacity} Passengers</span>
                  </div>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl space-y-1">
                  <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider block">Transmission</span>
                  <div className="flex items-center space-x-1.5 text-slate-800">
                    <Settings className="h-4 w-4 text-primary-500 shrink-0" />
                    <span>{vehicle.transmission}</span>
                  </div>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl space-y-1">
                  <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider block">Fuel Type</span>
                  <div className="flex items-center space-x-1.5 text-slate-800">
                    <Fuel className="h-4 w-4 text-primary-500 shrink-0" />
                    <span>{vehicle.fuelType}</span>
                  </div>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl space-y-1">
                  <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider block">Year Model</span>
                  <div className="flex items-center space-x-1.5 text-slate-800">
                    <Calendar className="h-4 w-4 text-primary-500 shrink-0" />
                    <span>{vehicle.year} Specs</span>
                  </div>
                </div>

              </div>
            </div>
          </div>

          {/* Feedback & Reviews Timeline */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-premium space-y-6">
            <div className="flex items-center justify-between border-b border-slate-50 pb-4">
              <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-widest flex items-center space-x-2">
                <MessageSquare className="h-4 w-4 text-primary-500" />
                <span>Customer Reviews ({reviews.length})</span>
              </h3>
              
              {vehicle.ratingsAverage > 0 && (
                <div className="flex items-center space-x-1 text-amber-500 font-bold text-sm bg-amber-50 px-2.5 py-1 rounded-lg">
                  <Star className="h-4 w-4 fill-current" />
                  <span>{vehicle.ratingsAverage} / 5</span>
                </div>
              )}
            </div>

            {/* List */}
            {reviews.length === 0 ? (
              <p className="text-slate-450 text-xs text-center py-6">No customer feedback has been registered for this model yet.</p>
            ) : (
              <div className="divide-y divide-slate-50 space-y-6">
                {reviews.map((rev) => (
                  <div key={rev._id} className="pt-4 first:pt-0 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-800">{rev.customer?.name || 'Anonymous Renter'}</span>
                      <div className="flex items-center space-x-0.5 text-amber-500">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className={`h-3 w-3 ${i < rev.rating ? 'fill-current' : 'text-slate-200'}`} />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 italic">"{rev.comment}"</p>
                    <span className="text-[10px] text-slate-405 block">Reviewed on {new Date(rev.createdAt).toLocaleDateString()}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Submit rating form */}
            {user ? (
              <form onSubmit={handleAddReview} className="border-t border-slate-100 pt-6 space-y-4">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Write a Review</h4>
                
                {reviewError && (
                  <div className="bg-red-50 text-red-700 text-[11px] p-2.5 rounded-lg border border-red-100">{reviewError}</div>
                )}
                {reviewSuccess && (
                  <div className="bg-green-50 text-green-700 text-[11px] p-2.5 rounded-lg border border-green-100">{reviewSuccess}</div>
                )}

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Rating Stars</label>
                  <div className="flex items-center space-x-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        className="text-amber-500 hover:scale-110 transition-transform cursor-pointer"
                      >
                        <Star className={`h-5 w-5 ${star <= reviewRating ? 'fill-current' : 'text-slate-200'}`} />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Feedback Comment</label>
                  <textarea
                    rows="3"
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Tell us about your rental experience..."
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-lg p-2.5 outline-none focus:border-primary-500"
                    required
                  ></textarea>
                </div>

                <button
                  type="submit"
                  disabled={reviewLoading}
                  className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-4 py-2 rounded-lg text-xs uppercase tracking-wider transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {reviewLoading ? 'Submitting...' : 'Post Review'}
                </button>
              </form>
            ) : (
              <div className="bg-slate-50 p-4 rounded-xl text-center text-xs border border-dashed border-slate-200">
                Please <span onClick={() => navigate('/login')} className="text-primary-600 font-bold hover:underline cursor-pointer">Sign In</span> to submit your review rating.
              </div>
            )}
          </div>

        </div>

        {/* Right Column (1/3 width): Booking details card widget */}
        <div className="space-y-6">
          
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-premium space-y-6">
            
            {/* Header cost details */}
            <div className="flex justify-between items-end border-b border-slate-50 pb-4">
              <div>
                <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider block">Daily Price</span>
                <span className="text-2xl font-extrabold text-slate-900">${vehicle.rentalPricePerDay}</span>
                <span className="text-slate-500 text-xs font-semibold"> / day</span>
              </div>
              
              <span className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded tracking-wider border ${
                vehicle.availabilityStatus === 'Available' 
                  ? 'bg-green-50 border-green-200 text-green-600' 
                  : vehicle.availabilityStatus === 'Rented' 
                  ? 'bg-amber-50 border-amber-200 text-amber-600' 
                  : 'bg-red-50 border-red-200 text-red-600'
              }`}>
                {vehicle.availabilityStatus}
              </span>
            </div>

            {/* Date ranges form */}
            {vehicle.availabilityStatus !== 'Available' ? (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start space-x-2.5">
                <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                <p className="text-xs text-amber-800 leading-relaxed">
                  This vehicle is currently rented out or undergoing mechanical maintenance. Bookings are locked until the vehicle is released.
                </p>
              </div>
            ) : bookingSuccess ? (
              <div className="space-y-4 text-center py-4">
                <div className="bg-green-50 text-green-700 p-4 rounded-xl border border-green-150 space-y-2">
                  <CheckCircle2 className="h-8 w-8 text-green-600 mx-auto" />
                  <h4 className="font-extrabold text-sm m-0">Booking Confirmed!</h4>
                  <p className="text-[11px] leading-relaxed">
                    Your vehicle has been successfully reserved. Review your billing receipt and trip details in your portal.
                  </p>
                </div>
                <button
                  onClick={() => navigate('/dashboard')}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold p-3 rounded-lg text-xs uppercase tracking-wider cursor-pointer"
                >
                  Go to dashboard
                </button>
              </div>
            ) : (
              <form onSubmit={handleInitiateBooking} className="space-y-4">
                
                {bookingError && (
                  <div className="bg-red-50 text-red-700 text-[11px] p-2.5 rounded-lg border border-red-100">{bookingError}</div>
                )}

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Pick-up Date</label>
                  <div className="relative">
                    <input
                      type="date"
                      value={startDate}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-lg p-2.5 outline-none focus:border-primary-500"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Return Date</label>
                  <div className="relative">
                    <input
                      type="date"
                      value={endDate}
                      min={startDate || new Date().toISOString().split('T')[0]}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-lg p-2.5 outline-none focus:border-primary-500"
                      required
                    />
                  </div>
                </div>

                {/* Cost break down summary */}
                {bookingDays > 0 && (
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-2 text-xs font-semibold">
                    <div className="flex justify-between text-slate-500">
                      <span>Daily Charge</span>
                      <span>${vehicle.rentalPricePerDay} x {bookingDays} days</span>
                    </div>
                    <div className="flex justify-between border-t border-slate-200 pt-2 text-slate-900 font-extrabold">
                      <span>Estimated Total</span>
                      <span>${bookingCost}</span>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full bg-primary-600 hover:bg-primary-500 text-white font-bold p-3.5 rounded-lg text-xs uppercase tracking-wider shadow-premium hover:shadow-primary-600/30 transition-all cursor-pointer"
                >
                  Book Vehicle
                </button>
              </form>
            )}

            {/* Support guarantee banner */}
            <div className="border-t border-slate-100 pt-4 flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              <span className="flex items-center space-x-1">
                <ShieldCheck className="h-3.5 w-3.5 text-green-500 shrink-0" />
                <span>Instant Confirmation</span>
              </span>
              <span>•</span>
              <span>Secure checkout</span>
            </div>

          </div>

        </div>

      </div>

      {/* Checkout Payment Drawer Modal Overlay */}
      {showCheckout && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white max-w-md w-full rounded-2xl shadow-premium border border-slate-100 overflow-hidden font-sans p-6 space-y-6">
            
            <div className="flex justify-between items-center border-b border-slate-55 pb-3">
              <h3 className="font-extrabold text-sm uppercase tracking-wider text-slate-900 flex items-center space-x-1.5">
                <CreditCard className="h-4.5 w-4.5 text-primary-550" />
                <span>Checkout Summary</span>
              </h3>
              <button 
                onClick={() => setShowCheckout(false)}
                className="text-slate-450 hover:text-slate-700 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Totals */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-xs font-semibold space-y-1">
              <div className="flex justify-between text-slate-500">
                <span>Vehicle Fleet</span>
                <span className="text-slate-800">{vehicle.brand} {vehicle.model}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Trip Duration</span>
                <span className="text-slate-800">{bookingDays} rental days</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-slate-900 font-extrabold text-sm">
                <span>Grand Total</span>
                <span className="text-primary-600">${bookingCost}</span>
              </div>
            </div>

            {/* Payment options */}
            <form onSubmit={handleCompletePayment} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2">Payment Method</label>
                <div className="grid grid-cols-3 gap-2">
                  {['Stripe', 'PayPal', 'Cash'].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setPaymentMethod(m)}
                      className={`p-2.5 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                        paymentMethod === m 
                          ? 'border-primary-550 bg-primary-50/50 text-primary-650' 
                          : 'border-slate-200 hover:border-slate-350 text-slate-600'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              {/* Form details based on Payment mode selection */}
              {paymentMethod !== 'Cash' ? (
                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Card Number</label>
                    <input
                      type="text"
                      placeholder="4242 4242 4242 4242"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-lg p-2.5 outline-none focus:border-primary-500"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Expiry Date</label>
                      <input
                        type="text"
                        placeholder="MM/YY"
                        value={expiry}
                        onChange={(e) => setExpiry(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-lg p-2.5 outline-none focus:border-primary-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">CVV / CVC</label>
                      <input
                        type="password"
                        placeholder="•••"
                        maxLength="4"
                        value={cvv}
                        onChange={(e) => setCvv(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-lg p-2.5 outline-none focus:border-primary-500"
                        required
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-500 leading-relaxed">
                  <strong>Cash Option Notice:</strong> No upfront payment is required now. You will pay the amount of <strong>${bookingCost}</strong> directly upon vehicle collection.
                </div>
              )}

              <button
                type="submit"
                disabled={paymentLoading}
                className="w-full bg-primary-600 hover:bg-primary-500 text-white font-bold p-3.5 rounded-lg text-xs uppercase tracking-wider shadow-premium hover:shadow-primary-600/30 transition-all disabled:opacity-50 cursor-pointer"
              >
                {paymentLoading ? 'Authorizing checkout...' : paymentMethod === 'Cash' ? 'Confirm cash booking' : 'Authorize payment'}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
