import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { 
  User, Calendar, Heart, Shield, RefreshCw, AlertTriangle, Key, 
  MapPin, CheckCircle, XCircle, Trash2, ShieldCheck, Mail 
} from 'lucide-react';

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, token, updateProfile } = useAuth();
  const { wishlist, toggleFavorite } = useWishlist();

  // Active Tab: 'bookings' | 'wishlist' | 'profile'
  const [activeTab, setActiveTab] = useState('bookings');

  // Bookings list state
  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [bookingsError, setBookingsError] = useState('');

  // Profile forms
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');

  // Hydrate profile fields once user is loaded
  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
    }
  }, [user]);

  // Fetch bookings history
  const fetchBookings = async () => {
    setBookingsLoading(true);
    setBookingsError('');
    try {
      const res = await axios.get('http://localhost:5000/api/v1/bookings/my-bookings');
      if (res.data.success) {
        setBookings(res.data.data);
      }
    } catch (err) {
      console.error(err);
      setBookingsError('Could not retrieve booking history log.');
    } finally {
      setBookingsLoading(false);
    }
  };

  useEffect(() => {
    if (user && token) {
      fetchBookings();
    }
  }, [user, token]);

  // Cancel booking
  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you absolutely sure you want to cancel this booking?')) return;
    try {
      const res = await axios.put(`http://localhost:5000/api/v1/bookings/${bookingId}/cancel`);
      if (res.data.success) {
        alert('Booking cancelled successfully.');
        // Refresh bookings history
        fetchBookings();
      }
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to cancel booking.');
    }
  };

  // Update profile handler
  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileLoading(true);
    setProfileError('');
    setProfileSuccess('');

    try {
      const res = await updateProfile(name, email, password || undefined);
      if (res.success) {
        setProfileSuccess('Account profile updated successfully!');
        setPassword('');
      } else {
        setProfileError(res.message);
      }
    } catch (err) {
      setProfileError('An unexpected error occurred.');
    } finally {
      setProfileLoading(false);
    }
  };

  // Map status badges
  const renderStatusBadge = (status) => {
    switch (status) {
      case 'Pending':
        return <span className="bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-bold px-2 py-0.5 rounded uppercase">Pending</span>;
      case 'Confirmed':
        return <span className="bg-green-50 text-green-700 border border-green-200 text-[10px] font-bold px-2 py-0.5 rounded uppercase">Confirmed</span>;
      case 'Completed':
        return <span className="bg-primary-50 text-primary-700 border border-primary-200 text-[10px] font-bold px-2 py-0.5 rounded uppercase">Completed</span>;
      case 'Cancelled':
        return <span className="bg-red-50 text-red-700 border border-red-200 text-[10px] font-bold px-2 py-0.5 rounded uppercase">Cancelled</span>;
      default:
        return null;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans">
      
      {/* Title Header area */}
      <div className="flex flex-col md:flex-row items-center justify-between border-b border-slate-100 pb-6 mb-8 gap-4">
        <div className="flex items-center space-x-4">
          <div className="bg-slate-900 text-white h-14 w-14 rounded-full flex items-center justify-center border border-slate-800 shadow">
            <User className="h-6 w-6 text-primary-400" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 m-0">{user?.name}</h1>
            <p className="text-slate-500 text-xs mt-0.5 flex items-center space-x-1">
              <Mail className="h-3.5 w-3.5" />
              <span>{user?.email}</span>
              <span className="text-slate-300">|</span>
              <span className="bg-slate-100 text-slate-650 px-2 py-0.5 rounded text-[10px] font-bold uppercase">{user?.role}</span>
            </p>
          </div>
        </div>

        {/* Option toggler panels */}
        <div className="flex space-x-2 bg-slate-100 p-1.5 rounded-xl border border-slate-200/50">
          <button
            onClick={() => setActiveTab('bookings')}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'bookings' 
                ? 'bg-white text-slate-905 shadow-sm' 
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Bookings History
          </button>
          
          <button
            onClick={() => setActiveTab('wishlist')}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'wishlist' 
                ? 'bg-white text-slate-905 shadow-sm' 
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Wishlist ({wishlist.length})
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'profile' 
                ? 'bg-white text-slate-905 shadow-sm' 
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Account Details
          </button>
        </div>
      </div>

      {/* Main Tab Views */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-premium p-6 min-h-[400px]">
        
        {/* TAB 1: Booking Histories */}
        {activeTab === 'bookings' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center pb-2">
              <h2 className="text-lg font-extrabold text-slate-900 m-0 uppercase tracking-widest flex items-center space-x-2">
                <Calendar className="h-4.5 w-4.5 text-primary-500" />
                <span>My Trip Reservations</span>
              </h2>
              <button 
                onClick={fetchBookings}
                className="text-slate-400 hover:text-slate-800 p-1.5 rounded hover:bg-slate-50 transition-colors"
                title="Refresh booking list"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
            </div>

            {bookingsLoading ? (
              <div className="text-center py-12 text-slate-500 text-xs">
                Retrieving booking logs...
              </div>
            ) : bookingsError ? (
              <div className="bg-red-50 text-red-800 text-xs p-4 rounded-xl border border-red-100 text-center">{bookingsError}</div>
            ) : bookings.length === 0 ? (
              <div className="text-center py-16 text-slate-400 space-y-3">
                <span className="text-4xl">🚗</span>
                <h3 className="text-sm font-bold text-slate-800 m-0">No Trips Scheduled</h3>
                <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
                  You haven't reserved any vehicles yet. Explore our directory and lock in your upcoming destination vehicle!
                </p>
                <Link
                  to="/vehicles"
                  className="inline-block bg-primary-600 hover:bg-primary-500 text-white font-bold px-4 py-2 rounded-lg text-xs uppercase tracking-wider shadow"
                >
                  Browse Fleet
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                      <th className="pb-3">Vehicle Details</th>
                      <th className="pb-3">Duration Dates</th>
                      <th className="pb-3">Days</th>
                      <th className="pb-3">Receipt Cost</th>
                      <th className="pb-3">Status</th>
                      <th className="pb-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {bookings.map((booking) => (
                      <tr key={booking._id} className="align-middle">
                        <td className="py-4">
                          <Link 
                            to={`/vehicles/${booking.vehicle?._id}`} 
                            className="flex items-center space-x-3 group"
                          >
                            <img 
                              src={booking.vehicle?.images?.[0] || 'https://images.unsplash.com/photo-1542282088-fe8426682b8f?auto=format&fit=crop&w=150&q=80'} 
                              alt="Car" 
                              className="h-10 w-16 object-cover rounded-lg bg-slate-50" 
                            />
                            <div>
                              <span className="font-extrabold text-slate-900 group-hover:text-primary-600 transition-colors">
                                {booking.vehicle?.brand} {booking.vehicle?.model}
                              </span>
                              <span className="text-[10px] text-slate-400 block font-mono">ID: {booking._id.substr(-8).toUpperCase()}</span>
                            </div>
                          </Link>
                        </td>
                        <td className="py-4">
                          <span className="font-semibold text-slate-750">
                            {new Date(booking.startDate).toLocaleDateString()} - {new Date(booking.endDate).toLocaleDateString()}
                          </span>
                        </td>
                        <td className="py-4 text-slate-500 font-bold">{booking.totalDays} Days</td>
                        <td className="py-4 font-extrabold text-slate-900">${booking.totalPrice}</td>
                        <td className="py-4">{renderStatusBadge(booking.status)}</td>
                        <td className="py-4 text-right">
                          {booking.status === 'Pending' && (
                            <button
                              onClick={() => handleCancelBooking(booking._id)}
                              className="bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                            >
                              Cancel Booking
                            </button>
                          )}
                          {booking.status === 'Completed' && (
                            <span className="text-slate-400 text-[10px] font-bold uppercase tracking-widest flex items-center justify-end space-x-1">
                              <ShieldCheck className="h-4 w-4 text-green-500" />
                              <span>Completed</span>
                            </span>
                          )}
                          {booking.status === 'Cancelled' && (
                            <span className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Released</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Wishlist Grid */}
        {activeTab === 'wishlist' && (
          <div className="space-y-6">
            <h2 className="text-lg font-extrabold text-slate-900 m-0 uppercase tracking-widest flex items-center space-x-2">
              <Heart className="h-4.5 w-4.5 text-red-500" />
              <span>Favorite Cars</span>
            </h2>

            {wishlist.length === 0 ? (
              <div className="text-center py-16 text-slate-400 space-y-3">
                <span className="text-4xl">❤️</span>
                <h3 className="text-sm font-bold text-slate-800 m-0">Favorites List is Empty</h3>
                <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
                  Browse our high-quality rental selection and click the heart icon on any card to catalogue them here!
                </p>
                <Link
                  to="/vehicles"
                  className="inline-block bg-primary-600 hover:bg-primary-500 text-white font-bold px-4 py-2 rounded-lg text-xs uppercase tracking-wider shadow"
                >
                  Browse Directory
                </Link>
              </div>
            ) : (
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-xs text-slate-500 leading-relaxed text-center">
                Wishlist counts: {wishlist.length} item(s) currently bookmarked. Toggle catalogs dynamically by visiting the vehicle detail pages or catalog listing grids.
                <div className="mt-4">
                  <Link
                    to="/vehicles"
                    className="inline-block bg-slate-900 hover:bg-slate-800 text-white font-bold px-4 py-2 rounded-lg text-[10px] uppercase tracking-wider"
                  >
                    Go Book favorites now
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Profile Settings Update */}
        {activeTab === 'profile' && (
          <div className="space-y-6 max-w-md">
            <h2 className="text-lg font-extrabold text-slate-900 m-0 uppercase tracking-widest flex items-center space-x-2">
              <User className="h-4.5 w-4.5 text-primary-500" />
              <span>Update Profile Info</span>
            </h2>

            {profileError && (
              <div className="bg-red-50 text-red-750 text-xs p-3 rounded-lg border border-red-100">{profileError}</div>
            )}
            {profileSuccess && (
              <div className="bg-green-50 text-green-755 text-xs p-3 rounded-lg border border-green-100">{profileSuccess}</div>
            )}

            <form onSubmit={handleUpdateProfile} className="space-y-4 text-xs font-semibold">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-lg p-2.5 outline-none focus:border-primary-500"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-lg p-2.5 outline-none focus:border-primary-500"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">New Password (Leave blank to keep current)</label>
                <div className="relative">
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-lg p-2.5 outline-none focus:border-primary-500"
                  />
                  <Key className="absolute right-3 top-3 h-4 w-4 text-slate-400" />
                </div>
              </div>

              <button
                type="submit"
                disabled={profileLoading}
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-5 py-3 rounded-lg text-xs uppercase tracking-wider transition-colors disabled:opacity-50 cursor-pointer"
              >
                {profileLoading ? 'Updating credentials...' : 'Save Profile Changes'}
              </button>
            </form>
          </div>
        )}

      </div>
    </div>
  );
}
