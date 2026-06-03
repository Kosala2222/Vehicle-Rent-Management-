import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { Search, Heart, SlidersHorizontal, Users, Fuel, Settings, RotateCcw, Calendar, Star } from 'lucide-react';

export default function Vehicles() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isFavorite, toggleFavorite } = useWishlist();
  const { user } = useAuth();

  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Extract query parameters from URL on load
  const queryParams = new URLSearchParams(location.search);

  // States for filter inputs
  const [search, setSearch] = useState(queryParams.get('search') || '');
  const [category, setCategory] = useState(queryParams.get('category') || '');
  const [brand, setBrand] = useState(queryParams.get('brand') || '');
  const [transmission, setTransmission] = useState(queryParams.get('transmission') || '');
  const [fuelType, setFuelType] = useState(queryParams.get('fuelType') || '');
  const [minPrice, setMinPrice] = useState(queryParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(queryParams.get('maxPrice') || '');
  const [startDate, setStartDate] = useState(queryParams.get('startDate') || '');
  const [endDate, setEndDate] = useState(queryParams.get('endDate') || '');

  // Function to build and trigger vehicles fetch
  const fetchVehicles = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (search) params.search = search;
      if (category) params.category = category;
      if (brand) params.brand = brand;
      if (transmission) params.transmission = transmission;
      if (fuelType) params.fuelType = fuelType;
      if (minPrice) params.minPrice = minPrice;
      if (maxPrice) params.maxPrice = maxPrice;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const res = await axios.get('http://localhost:5000/api/v1/vehicles', { params });
      if (res.data.success) {
        setVehicles(res.data.data);
      }
    } catch (err) {
      console.error(err);
      setError('Could not retrieve vehicle fleet. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Run fetch whenever location search params change
  useEffect(() => {
    fetchVehicles();
  }, [location.search]);

  // Apply filters by pushing new query string to router
  const applyFilters = (e) => {
    if (e) e.preventDefault();

    let query = [];
    if (search) query.push(`search=${search}`);
    if (category) query.push(`category=${category}`);
    if (brand) query.push(`brand=${brand}`);
    if (transmission) query.push(`transmission=${transmission}`);
    if (fuelType) query.push(`fuelType=${fuelType}`);
    if (minPrice) query.push(`minPrice=${minPrice}`);
    if (maxPrice) query.push(`maxPrice=${maxPrice}`);
    if (startDate) query.push(`startDate=${startDate}`);
    if (endDate) query.push(`endDate=${endDate}`);

    navigate(`/vehicles${query.length > 0 ? '?' + query.join('&') : ''}`);
  };

  // Reset all filters
  const resetFilters = () => {
    setSearch('');
    setCategory('');
    setBrand('');
    setTransmission('');
    setFuelType('');
    setMinPrice('');
    setMaxPrice('');
    setStartDate('');
    setEndDate('');
    navigate('/vehicles');
  };

  const handleFavoriteClick = async (e, vehicleId) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      navigate('/login');
      return;
    }
    await toggleFavorite(vehicleId);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans">
      <div className="flex flex-col md:flex-row gap-8">
        
        {/* Left Column: Sidebar Filters Panel */}
        <div className="w-full md:w-1/4 shrink-0">
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-premium sticky top-28 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <span className="font-extrabold text-sm uppercase tracking-wider flex items-center space-x-2 text-slate-900">
                <SlidersHorizontal className="h-4 w-4 text-primary-500" />
                <span>Filters</span>
              </span>
              <button 
                onClick={resetFilters}
                className="text-xs text-slate-400 hover:text-primary-600 flex items-center space-x-1 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset</span>
              </button>
            </div>

            {/* Filters Form */}
            <form onSubmit={applyFilters} className="space-y-4">
              {/* Category */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-lg p-2.5 outline-none focus:border-primary-500"
                >
                  <option value="">All Categories</option>
                  <option value="Car">Sedan / Hatchback</option>
                  <option value="SUV">SUV / Crossover</option>
                  <option value="Van">Van / Cargo</option>
                  <option value="Bike">Motorcycle</option>
                  <option value="Luxury">Luxury Specialist</option>
                </select>
              </div>

              {/* Price Range */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Price Per Day ($)</label>
                <div className="flex items-center space-x-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="w-1/2 bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-lg p-2.5 outline-none focus:border-primary-500"
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="w-1/2 bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-lg p-2.5 outline-none focus:border-primary-500"
                  />
                </div>
              </div>

              {/* Transmission */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Transmission</label>
                <select
                  value={transmission}
                  onChange={(e) => setTransmission(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-lg p-2.5 outline-none focus:border-primary-500"
                >
                  <option value="">All Transmissions</option>
                  <option value="Manual">Manual</option>
                  <option value="Automatic">Automatic</option>
                </select>
              </div>

              {/* Fuel Type */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Fuel Type</label>
                <select
                  value={fuelType}
                  onChange={(e) => setFuelType(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-lg p-2.5 outline-none focus:border-primary-500"
                >
                  <option value="">All Fuel Types</option>
                  <option value="Petrol">Petrol</option>
                  <option value="Diesel">Diesel</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="Electric">Electric</option>
                </select>
              </div>

              {/* Date Availability Range Check */}
              <div className="border-t border-slate-100 pt-4 space-y-4">
                <span className="block text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                  Check Dates Availability
                </span>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Pick-up</label>
                  <input
                    type="date"
                    value={startDate}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-lg p-2.5 outline-none focus:border-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Return</label>
                  <input
                    type="date"
                    value={endDate}
                    min={startDate || new Date().toISOString().split('T')[0]}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-lg p-2.5 outline-none focus:border-primary-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-primary-600 hover:bg-primary-500 text-white font-bold p-3 rounded-lg text-xs tracking-wider uppercase shadow-premium hover:shadow-primary-600/20 transition-all cursor-pointer"
              >
                Apply Filters
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Fleet Grid */}
        <div className="w-full md:w-3/4 space-y-6">
          {/* Search Bar & Header */}
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 m-0">Explore Our Fleet</h1>
              <p className="text-slate-500 text-xs mt-1">Found {vehicles.length} high-quality vehicles matches</p>
            </div>
            
            {/* Global Search Input */}
            <form onSubmit={applyFilters} className="w-full sm:w-80 relative">
              <input
                type="text"
                placeholder="Search brand or model..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl p-3 pr-10 outline-none text-slate-850 text-xs focus:border-primary-500 shadow-premium"
              />
              <button 
                type="submit"
                className="absolute right-3 top-3.5 text-slate-400 hover:text-primary-600 cursor-pointer"
              >
                <Search className="h-4 w-4" />
              </button>
            </form>
          </div>

          {/* Listing Grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 py-12">
              {[...Array(6)].map((_, idx) => (
                <div key={idx} className="bg-white h-96 rounded-2xl border border-slate-100 animate-pulse"></div>
              ))}
            </div>
          ) : error ? (
            <div className="bg-red-50 text-red-700 text-sm p-4 rounded-xl border border-red-100 text-center py-10">
              {error}
            </div>
          ) : vehicles.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center shadow-premium">
              <span className="text-slate-400 text-4xl block mb-4 font-sans font-semibold">🚗</span>
              <h3 className="text-lg font-bold text-slate-800 m-0">No Vehicles Match Your Query</h3>
              <p className="text-slate-500 text-xs mt-1 max-w-sm mx-auto leading-relaxed">
                We couldn't locate any vehicles matching those filters. Try broadening your criteria or resetting filters.
              </p>
              <button
                onClick={resetFilters}
                className="mt-4 bg-slate-900 hover:bg-slate-800 text-white font-bold px-5 py-2.5 rounded-lg text-xs tracking-wider uppercase transition-colors"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {vehicles.map((car) => (
                <Link
                  key={car._id}
                  to={`/vehicles/${car._id}`}
                  className="bg-white rounded-2xl border border-slate-100 shadow-premium overflow-hidden group hover:border-primary-400/50 hover:shadow-premium-hover transition-all duration-300 flex flex-col h-full"
                >
                  {/* Image and badges */}
                  <div className="h-48 bg-slate-100 relative overflow-hidden shrink-0">
                    <img
                      src={car.images && car.images[0] ? car.images[0] : 'https://images.unsplash.com/photo-1542282088-fe8426682b8f?auto=format&fit=crop&w=800&q=80'}
                      alt={`${car.brand} ${car.model}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3 flex flex-col space-y-2">
                      <span className="bg-slate-950/80 text-white text-[9px] font-extrabold tracking-widest uppercase px-2 py-1 rounded border border-slate-800 backdrop-blur-sm">
                        {car.category}
                      </span>
                    </div>
                    
                    {/* Favorite Button */}
                    <button
                      onClick={(e) => handleFavoriteClick(e, car._id)}
                      className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md shadow-premium border transition-all cursor-pointer ${
                        isFavorite(car._id)
                          ? 'bg-red-50 border-red-200 text-red-500'
                          : 'bg-white/80 border-white/20 text-slate-500 hover:text-red-500 hover:bg-white'
                      }`}
                    >
                      <Heart className={`h-4 w-4 ${isFavorite(car._id) ? 'fill-current' : ''}`} />
                    </button>
                  </div>

                  {/* Core details */}
                  <div className="p-5 flex flex-col justify-between flex-grow">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">{car.brand}</span>
                        
                        {/* Rating indicator */}
                        {car.ratingsAverage > 0 ? (
                          <div className="flex items-center space-x-1 text-amber-500 text-xs font-semibold bg-amber-50 px-2 py-0.5 rounded">
                            <Star className="h-3 w-3 fill-current" />
                            <span>{car.ratingsAverage}</span>
                          </div>
                        ) : (
                          <span className="text-[10px] text-slate-400">No ratings yet</span>
                        )}
                      </div>
                      <h3 className="text-base font-extrabold text-slate-900 group-hover:text-primary-600 transition-colors m-0 truncate">
                        {car.model} <span className="text-slate-400 font-medium text-xs">({car.year})</span>
                      </h3>

                      {/* Specifications row */}
                      <div className="grid grid-cols-3 gap-2 border-y border-slate-50 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                        <div className="flex items-center space-x-1">
                          <Users className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          <span>{car.seatingCapacity} Seats</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Fuel className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">{car.fuelType}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Settings className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">{car.transmission}</span>
                        </div>
                      </div>
                    </div>

                    {/* Bottom Pricing Row */}
                    <div className="flex items-center justify-between mt-4 pt-2 border-t border-slate-50">
                      <div>
                        <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Price per day</span>
                        <div className="text-slate-900 font-extrabold text-base">
                          ${car.rentalPricePerDay} <span className="text-slate-550 font-medium text-xs">/ day</span>
                        </div>
                      </div>
                      
                      <span className="bg-primary-50 text-primary-700 font-bold px-3 py-2 rounded-lg text-xs tracking-wider uppercase group-hover:bg-primary-600 group-hover:text-white transition-all shadow-sm">
                        View Details
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
