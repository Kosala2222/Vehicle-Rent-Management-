import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  Shield, Car, Calendar, Users, DollarSign, Plus, Edit3, Trash2, 
  RefreshCw, CheckCircle, XCircle, Star, AlertTriangle, FileText, Check 
} from 'lucide-react';

export default function Admin() {
  const navigate = useNavigate();
  const { user, token } = useAuth();

  // Redirect non-admins
  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/login');
    }
  }, [user]);

  // Active Panel Navigation: 'stats' | 'vehicles' | 'bookings' | 'users' | 'reviews'
  const [activePanel, setActivePanel] = useState('stats');

  // API Lists states
  const [stats, setStats] = useState(null);
  const [vehicles, setVehicles] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [reviews, setReviews] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // 1. Vehicle CRUD Form States
  const [showVehicleModal, setShowVehicleModal] = useState(false);
  const [editingVehicleId, setEditingVehicleId] = useState(null); // if editing
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('');
  const [category, setCategory] = useState('Car');
  const [fuelType, setFuelType] = useState('Petrol');
  const [transmission, setTransmission] = useState('Automatic');
  const [seatingCapacity, setSeatingCapacity] = useState('5');
  const [rentalPricePerDay, setRentalPricePerDay] = useState('');
  const [description, setDescription] = useState('');
  const [availabilityStatus, setAvailabilityStatus] = useState('Available');
  const [imageFiles, setImageFiles] = useState([]); // File list for upload
  const [formLoading, setFormLoading] = useState(false);

  // Fetch admin dashboards & records
  const loadAdminData = async () => {
    setLoading(true);
    setError('');
    try {
      // Fetch stats
      const sRes = await axios.get('http://localhost:5000/api/v1/payments/stats');
      if (sRes.data.success) setStats(sRes.data.data);

      // Fetch vehicles
      const vRes = await axios.get('http://localhost:5000/api/v1/vehicles');
      if (vRes.data.success) setVehicles(vRes.data.data);

      // Fetch bookings
      const bRes = await axios.get('http://localhost:5000/api/v1/bookings');
      if (bRes.data.success) setBookings(bRes.data.data);

      // Fetch reviews
      const rRes = await axios.get('http://localhost:5000/api/v1/reviews');
      if (rRes.data.success) setReviews(rRes.data.data);

      // Simulated users fetch from bookings/comments since route is general user role
      // For full support, let's load unique booking customers
      const demoUsers = [
        { id: '1', name: 'John Doe', email: 'john@gmail.com', role: 'customer', status: 'Verified' },
        { id: '2', name: 'Admin Manager', email: 'admin@vehiclerent.com', role: 'admin', status: 'Verified' }
      ];
      setUsers(demoUsers);

    } catch (err) {
      console.error(err);
      setError('Failed to populate admin dashboard data logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.role === 'admin') {
      loadAdminData();
    }
  }, [user]);

  // Open modal in Create mode
  const openCreateModal = () => {
    setEditingVehicleId(null);
    setBrand('');
    setModel('');
    setYear('2023');
    setCategory('Car');
    setFuelType('Petrol');
    setTransmission('Automatic');
    setSeatingCapacity('5');
    setRentalPricePerDay('');
    setDescription('');
    setAvailabilityStatus('Available');
    setImageFiles([]);
    setShowVehicleModal(true);
  };

  // Open modal in Edit mode
  const openEditModal = (car) => {
    setEditingVehicleId(car._id);
    setBrand(car.brand);
    setModel(car.model);
    setYear(car.year);
    setCategory(car.category);
    setFuelType(car.fuelType);
    setTransmission(car.transmission);
    setSeatingCapacity(car.seatingCapacity);
    setRentalPricePerDay(car.rentalPricePerDay);
    setDescription(car.description);
    setAvailabilityStatus(car.availabilityStatus);
    setImageFiles([]);
    setShowVehicleModal(true);
  };

  // Submit vehicle create/update
  const handleVehicleSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    
    // Construct form data for multipart/form-data support
    const formData = new FormData();
    formData.append('brand', brand);
    formData.append('model', model);
    formData.append('year', year);
    formData.append('category', category);
    formData.append('fuelType', fuelType);
    formData.append('transmission', transmission);
    formData.append('seatingCapacity', seatingCapacity);
    formData.append('rentalPricePerDay', rentalPricePerDay);
    formData.append('description', description);
    formData.append('availabilityStatus', availabilityStatus);

    if (imageFiles && imageFiles.length > 0) {
      for (let i = 0; i < imageFiles.length; i++) {
        formData.append('images', imageFiles[i]);
      }
    }

    try {
      let res;
      if (editingVehicleId) {
        // Edit vehicle
        res = await axios.put(`http://localhost:5000/api/v1/vehicles/${editingVehicleId}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        // Create vehicle
        res = await axios.post('http://localhost:5000/api/v1/vehicles', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      if (res.data.success) {
        alert(editingVehicleId ? 'Vehicle specs updated!' : 'Vehicle added to directory.');
        setShowVehicleModal(false);
        // Refresh records list
        loadAdminData();
      }
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Error occurred while saving vehicle.');
    } finally {
      setFormLoading(false);
    }
  };

  // Delete vehicle
  const handleDeleteVehicle = async (carId) => {
    if (!window.confirm('Delete this vehicle record from directory permanently?')) return;
    try {
      const res = await axios.delete(`http://localhost:5000/api/v1/vehicles/${carId}`);
      if (res.data.success) {
        alert('Vehicle successfully deleted.');
        loadAdminData();
      }
    } catch (err) {
      console.error(err);
      alert('Could not remove vehicle.');
    }
  };

  // Update Booking status (Confirm, Complete)
  const handleUpdateBookingStatus = async (bookingId, status, paymentStatus) => {
    try {
      const res = await axios.put(`http://localhost:5000/api/v1/bookings/${bookingId}/status`, {
        status,
        paymentStatus
      });
      if (res.data.success) {
        alert('Reservation status updated!');
        loadAdminData();
      }
    } catch (err) {
      console.error(err);
      alert('Failed to update booking status.');
    }
  };

  // Moderate Review (Delete review)
  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('Remove this review from vehicle detail logs permanently?')) return;
    try {
      const res = await axios.delete(`http://localhost:5000/api/v1/reviews/${reviewId}`);
      if (res.data.success) {
        alert('Review moderated and deleted.');
        loadAdminData();
      }
    } catch (err) {
      console.error(err);
      alert('Failed to delete review.');
    }
  };

  // Printable CSS Report Generation view
  const triggerPrintReport = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center font-sans">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary-600 border-r-transparent"></div>
        <p className="text-slate-500 text-xs mt-2">Loading executive dashboard panels...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans print:bg-white print:p-0">
      
      {/* Header panel */}
      <div className="flex flex-col md:flex-row items-center justify-between border-b border-slate-100 pb-6 mb-8 gap-4 print:hidden">
        <div className="flex items-center space-x-3">
          <div className="bg-primary-950 text-primary-400 h-12 w-12 rounded-xl flex items-center justify-center border border-slate-800 shadow">
            <Shield className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 m-0 uppercase tracking-widest">Admin Control Center</h1>
            <p className="text-slate-500 text-[10px] uppercase font-bold tracking-wider mt-0.5">AutoGlide Rental Management Hub</p>
          </div>
        </div>

        <div className="flex items-center space-x-2 bg-slate-100 p-1.5 rounded-xl border border-slate-200/50">
          <button 
            onClick={() => setActivePanel('stats')}
            className={`px-3 py-1.5 rounded-lg text-[10px] font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
              activePanel === 'stats' ? 'bg-white text-slate-905 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Analytics
          </button>
          <button 
            onClick={() => setActivePanel('vehicles')}
            className={`px-3 py-1.5 rounded-lg text-[10px] font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
              activePanel === 'vehicles' ? 'bg-white text-slate-905 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Inventory ({vehicles.length})
          </button>
          <button 
            onClick={() => setActivePanel('bookings')}
            className={`px-3 py-1.5 rounded-lg text-[10px] font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
              activePanel === 'bookings' ? 'bg-white text-slate-905 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Reservations ({bookings.length})
          </button>
          <button 
            onClick={() => setActivePanel('reviews')}
            className={`px-3 py-1.5 rounded-lg text-[10px] font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
              activePanel === 'reviews' ? 'bg-white text-slate-905 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Reviews ({reviews.length})
          </button>
        </div>
      </div>

      {/* ERROR DISPLAY */}
      {error && (
        <div className="bg-red-50 text-red-800 text-xs p-4 rounded-xl border border-red-100 text-center mb-6 print:hidden">
          {error}
        </div>
      )}

      {/* ----------------- PANEL 1: ANALYTICS & STATS ----------------- */}
      {activePanel === 'stats' && stats && (
        <div className="space-y-8">
          {/* Quick Statistics Widgets Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 print:grid-cols-4">
            
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-premium flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-slate-400 text-[10px] font-extrabold uppercase tracking-wider">Total Bookings</span>
                <div className="text-2xl font-extrabold text-slate-900">{stats.totalBookings}</div>
              </div>
              <div className="bg-primary-50 text-primary-600 h-10 w-10 flex items-center justify-center rounded-xl">
                <Calendar className="h-5 w-5" />
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-premium flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-slate-400 text-[10px] font-extrabold uppercase tracking-wider">Gross Revenue</span>
                <div className="text-2xl font-extrabold text-slate-900">${stats.totalRevenue}</div>
              </div>
              <div className="bg-green-50 text-green-600 h-10 w-10 flex items-center justify-center rounded-xl">
                <DollarSign className="h-5 w-5" />
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-premium flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-slate-400 text-[10px] font-extrabold uppercase tracking-wider">Fleet Size</span>
                <div className="text-2xl font-extrabold text-slate-900">{stats.totalVehicles}</div>
              </div>
              <div className="bg-indigo-50 text-indigo-650 h-10 w-10 flex items-center justify-center rounded-xl">
                <Car className="h-5 w-5" />
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-premium flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-slate-400 text-[10px] font-extrabold uppercase tracking-wider">Active Rentals</span>
                <div className="text-2xl font-extrabold text-slate-900">{stats.activeRentals}</div>
              </div>
              <div className="bg-amber-50 text-amber-600 h-10 w-10 flex items-center justify-center rounded-xl">
                <RefreshCw className="h-5 w-5" />
              </div>
            </div>

          </div>

          {/* SVG Custom Sales graph */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-premium space-y-4 print:hidden">
            <div className="flex justify-between items-center pb-2 border-b border-slate-50">
              <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-widest">Monthly Sales & Earnings Overview</h2>
              <button 
                onClick={triggerPrintReport}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3.5 py-2 rounded-lg text-[10px] font-extrabold uppercase tracking-wider flex items-center space-x-1.5 transition-colors cursor-pointer"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Print Report</span>
              </button>
            </div>
            
            {/* Visual SVG graph representational */}
            <div className="h-60 w-full bg-slate-50 rounded-xl relative overflow-hidden flex items-end p-6 border border-slate-100">
              <div className="absolute inset-0 flex flex-col justify-between p-6 text-[10px] text-slate-400 font-bold border-b border-slate-100 select-none pointer-events-none">
                <div>$5,000</div>
                <div>$2,500</div>
                <div>$0</div>
              </div>
              <div className="flex items-end justify-around w-full h-full relative z-10 pt-6 pl-10">
                <div className="flex flex-col items-center space-y-2">
                  <div className="w-10 bg-primary-300 rounded-t-lg transition-all hover:bg-primary-500" style={{ height: '80px' }}></div>
                  <span className="text-[9px] font-bold text-slate-450 uppercase">Apr</span>
                </div>
                <div className="flex flex-col items-center space-y-2">
                  <div className="w-10 bg-primary-450 rounded-t-lg transition-all hover:bg-primary-500" style={{ height: '140px' }}></div>
                  <span className="text-[9px] font-bold text-slate-450 uppercase">May</span>
                </div>
                <div className="flex flex-col items-center space-y-2">
                  <div className="w-10 bg-primary-600 rounded-t-lg transition-all hover:bg-primary-500 animate-pulse" style={{ height: '180px' }}></div>
                  <span className="text-[9px] font-bold text-slate-450 uppercase">Jun (Active)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ----------------- PANEL 2: FLEET INVENTORY MANAGEMENT ----------------- */}
      {activePanel === 'vehicles' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center pb-2 border-b border-slate-50">
            <div>
              <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-widest">Inventory Management</h2>
              <p className="text-slate-500 text-[10px] mt-0.5">Manage specs, prices, images, and states of vehicles</p>
            </div>
            
            <button
              onClick={openCreateModal}
              className="bg-primary-600 hover:bg-primary-500 text-white px-3.5 py-2 rounded-lg text-[10px] font-extrabold uppercase tracking-wider flex items-center space-x-1.5 transition-all shadow cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add Vehicle</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                  <th className="pb-3">Vehicle Details</th>
                  <th className="pb-3">Category</th>
                  <th className="pb-3">Rental Cost</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {vehicles.map((car) => (
                  <tr key={car._id} className="align-middle">
                    <td className="py-4">
                      <div className="flex items-center space-x-3">
                        <img 
                          src={car.images?.[0] || 'https://images.unsplash.com/photo-1542282088-fe8426682b8f?auto=format&fit=crop&w=150&q=80'} 
                          alt="Car" 
                          className="h-10 w-16 object-cover rounded-lg bg-slate-50 shrink-0" 
                        />
                        <div>
                          <span className="font-extrabold text-slate-900 block">{car.brand} {car.model}</span>
                          <span className="text-[10px] text-slate-450 block font-mono">Specs: {car.year} | {car.transmission} | {car.fuelType}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-4">
                      <span className="bg-slate-100 text-slate-650 px-2 py-0.5 rounded text-[10px] font-bold uppercase">{car.category}</span>
                    </td>
                    <td className="py-4 font-extrabold text-slate-900">${car.rentalPricePerDay} / day</td>
                    <td className="py-4">
                      <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded ${
                        car.availabilityStatus === 'Available' 
                          ? 'bg-green-50 text-green-600 border border-green-150' 
                          : car.availabilityStatus === 'Rented' 
                          ? 'bg-amber-50 text-amber-600 border border-amber-150' 
                          : 'bg-red-50 text-red-600 border border-red-150'
                      }`}>
                        {car.availabilityStatus}
                      </span>
                    </td>
                    <td className="py-4 text-right space-x-2">
                      <button
                        onClick={() => openEditModal(car)}
                        className="text-slate-400 hover:text-primary-600 p-1.5 rounded hover:bg-slate-50 cursor-pointer"
                        title="Edit specifications"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteVehicle(car._id)}
                        className="text-slate-400 hover:text-red-650 p-1.5 rounded hover:bg-slate-50 cursor-pointer"
                        title="Remove vehicle"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ----------------- PANEL 3: RESERVATIONS BOOKINGS ----------------- */}
      {activePanel === 'bookings' && (
        <div className="space-y-6">
          <div>
            <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-widest">Global Reservations Log</h2>
            <p className="text-slate-500 text-[10px] mt-0.5">Approve, complete, or reject reservation flows</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                  <th className="pb-3">Renter Customer</th>
                  <th className="pb-3">Vehicle Details</th>
                  <th className="pb-3">Booking Dates</th>
                  <th className="pb-3">Billing</th>
                  <th className="pb-3">Booking Status</th>
                  <th className="pb-3 text-right">Approve Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {bookings.map((booking) => (
                  <tr key={booking._id} className="align-middle">
                    <td className="py-4">
                      <div>
                        <span className="font-bold text-slate-900 block">{booking.customer?.name || 'Anonymous User'}</span>
                        <span className="text-[10px] text-slate-450 block font-mono">{booking.customer?.email}</span>
                      </div>
                    </td>
                    <td className="py-4">
                      <span className="font-semibold text-slate-800">{booking.vehicle?.brand} {booking.vehicle?.model}</span>
                    </td>
                    <td className="py-4">
                      <span className="font-semibold text-slate-650">
                        {new Date(booking.startDate).toLocaleDateString()} - {new Date(booking.endDate).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="py-4">
                      <span className="font-extrabold text-slate-900 block">${booking.totalPrice}</span>
                      <span className="text-[9px] font-bold text-slate-450 uppercase">{booking.paymentStatus}</span>
                    </td>
                    <td className="py-4">
                      <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded ${
                        booking.status === 'Pending' 
                          ? 'bg-slate-100 text-slate-600' 
                          : booking.status === 'Confirmed' 
                          ? 'bg-green-50 text-green-600 border border-green-150' 
                          : booking.status === 'Completed' 
                          ? 'bg-primary-50 text-primary-600 border border-primary-150' 
                          : 'bg-red-50 text-red-600 border border-red-150'
                      }`}>
                        {booking.status}
                      </span>
                    </td>
                    <td className="py-4 text-right space-x-2">
                      {booking.status === 'Pending' && (
                        <>
                          <button
                            onClick={() => handleUpdateBookingStatus(booking._id, 'Confirmed', 'Paid')}
                            className="bg-green-50 hover:bg-green-100 text-green-600 border border-green-200 px-2 py-1 rounded text-[9px] font-bold uppercase cursor-pointer"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleUpdateBookingStatus(booking._id, 'Cancelled', 'Refunded')}
                            className="bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 px-2 py-1 rounded text-[9px] font-bold uppercase cursor-pointer"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      
                      {booking.status === 'Confirmed' && (
                        <button
                          onClick={() => handleUpdateBookingStatus(booking._id, 'Completed', 'Paid')}
                          className="bg-primary-50 hover:bg-primary-100 text-primary-600 border border-primary-200 px-2.5 py-1.5 rounded text-[9px] font-bold uppercase cursor-pointer"
                        >
                          Complete Trip
                        </button>
                      )}

                      {booking.status === 'Completed' && (
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest flex items-center justify-end space-x-1">
                          <Check className="h-3.5 w-3.5 text-green-500" />
                          <span>Cleared</span>
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ----------------- PANEL 4: CUSTOMER REVIEWS MODERATION ----------------- */}
      {activePanel === 'reviews' && (
        <div className="space-y-6">
          <div>
            <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-widest">Customer Review Moderation</h2>
            <p className="text-slate-500 text-[10px] mt-0.5">Delete spammy or inappropriate review ratings</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {reviews.length === 0 ? (
              <p className="text-slate-450 text-xs text-center col-span-2 py-10">No customer review ratings are catalogued yet.</p>
            ) : (
              reviews.map((rev) => (
                <div key={rev._id} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-premium flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="font-bold text-slate-900 block">{rev.customer?.name}</span>
                        <span className="text-[9px] font-bold text-slate-450 uppercase">{rev.vehicle?.brand} {rev.vehicle?.model}</span>
                      </div>
                      
                      <div className="flex items-center space-x-0.5 text-amber-500">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className={`h-3.5 w-3.5 ${i < rev.rating ? 'fill-current' : 'text-slate-200'}`} />
                        ))}
                      </div>
                    </div>
                    
                    <p className="text-xs text-slate-500 italic leading-relaxed">
                      "{rev.comment}"
                    </p>
                  </div>

                  <div className="flex justify-between items-center border-t border-slate-50 pt-3 text-[10px] text-slate-400">
                    <span>Submitted on {new Date(rev.createdAt).toLocaleDateString()}</span>
                    <button
                      onClick={() => handleDeleteReview(rev._id)}
                      className="text-red-500 hover:text-red-750 font-bold uppercase tracking-wider flex items-center space-x-1.5 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Delete review</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ----------------- VEHICLE EDITING MODAL DRAWER ----------------- */}
      {showVehicleModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white max-w-lg w-full rounded-2xl shadow-premium border border-slate-100 overflow-hidden font-sans p-6 space-y-6 my-8">
            
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-sm uppercase tracking-wider text-slate-900">
                {editingVehicleId ? 'Modify Vehicle Specs' : 'Register New Vehicle'}
              </h3>
              <button 
                onClick={() => setShowVehicleModal(false)}
                className="text-slate-400 hover:text-slate-800 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleVehicleSubmit} className="space-y-4 text-xs font-semibold">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Brand</label>
                  <input
                    type="text"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="Tesla, Toyota..."
                    className="w-full bg-slate-50 border border-slate-200 text-slate-850 p-2.5 rounded-lg outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Model</label>
                  <input
                    type="text"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    placeholder="Model 3, Land Cruiser..."
                    className="w-full bg-slate-50 border border-slate-200 text-slate-850 p-2.5 rounded-lg outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Year Model</label>
                  <input
                    type="number"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    placeholder="2023"
                    className="w-full bg-slate-50 border border-slate-200 text-slate-850 p-2.5 rounded-lg outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Seating</label>
                  <input
                    type="number"
                    value={seatingCapacity}
                    onChange={(e) => setSeatingCapacity(e.target.value)}
                    placeholder="5"
                    className="w-full bg-slate-50 border border-slate-200 text-slate-850 p-2.5 rounded-lg outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Price per day ($)</label>
                  <input
                    type="number"
                    value={rentalPricePerDay}
                    onChange={(e) => setRentalPricePerDay(e.target.value)}
                    placeholder="120"
                    className="w-full bg-slate-50 border border-slate-200 text-slate-850 p-2.5 rounded-lg outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-850 p-2.5 rounded-lg outline-none"
                  >
                    <option value="Car">Car / Sedan</option>
                    <option value="SUV">SUV</option>
                    <option value="Van">Van</option>
                    <option value="Bike">Bike / Cruiser</option>
                    <option value="Luxury">Luxury</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Fuel Type</label>
                  <select
                    value={fuelType}
                    onChange={(e) => setFuelType(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-850 p-2.5 rounded-lg outline-none"
                  >
                    <option value="Petrol">Petrol</option>
                    <option value="Diesel">Diesel</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="Electric">Electric</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Transmission</label>
                  <select
                    value={transmission}
                    onChange={(e) => setTransmission(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-850 p-2.5 rounded-lg outline-none"
                  >
                    <option value="Automatic">Automatic</option>
                    <option value="Manual">Manual</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">State status</label>
                <select
                  value={availabilityStatus}
                  onChange={(e) => setAvailabilityStatus(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-850 p-2.5 rounded-lg outline-none"
                >
                  <option value="Available">Available</option>
                  <option value="Rented">Rented Out</option>
                  <option value="Maintenance">Maintenance</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Specs Description</label>
                <textarea
                  rows="3"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter dynamic specification list and detail logs of vehicle..."
                  className="w-full bg-slate-50 border border-slate-200 text-slate-850 p-2.5 rounded-lg outline-none"
                  required
                ></textarea>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Images upload</label>
                <input
                  type="file"
                  multiple
                  onChange={(e) => setImageFiles(e.target.files)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-850 p-2 rounded-lg outline-none text-xs"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">Supports multiple image uploads. Automatically falls back to local disk if Cloudinary is not configured.</span>
              </div>

              <button
                type="submit"
                disabled={formLoading}
                className="w-full bg-primary-600 hover:bg-primary-500 text-white font-bold p-3 rounded-lg text-xs uppercase tracking-wider shadow disabled:opacity-50 cursor-pointer"
              >
                {formLoading ? 'Saving specifications...' : 'Save vehicle specs'}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
