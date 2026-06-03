import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Calendar, Shield, Award, Sparkles, Navigation, ArrowRight } from 'lucide-react';

export default function Home() {
  const navigate = useNavigate();
  const [category, setCategory] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const handleQuickSearch = (e) => {
    e.preventDefault();
    let queryParams = [];
    if (category) queryParams.push(`category=${category}`);
    if (startDate) queryParams.push(`startDate=${startDate}`);
    if (endDate) queryParams.push(`endDate=${endDate}`);
    
    const queryString = queryParams.length > 0 ? `?${queryParams.join('&')}` : '';
    navigate(`/vehicles${queryString}`);
  };

  const featuredCategories = [
    { name: 'Car', label: 'Sedans & Hatchbacks', img: 'https://images.unsplash.com/photo-1542282088-fe8426682b8f?auto=format&fit=crop&w=400&q=80', count: '12 Cars available' },
    { name: 'SUV', label: 'Premium SUVs', img: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=400&q=80', count: '8 SUVs available' },
    { name: 'Luxury', label: 'Luxury Specials', img: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=400&q=80', count: '5 Premium available' },
    { name: 'Bike', label: 'Sports & Cruisers', img: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=400&q=80', count: '10 Bikes available' }
  ];

  return (
    <div className="bg-slate-50 font-sans pb-12">
      {/* Premium Hero Section */}
      <div 
        className="relative min-h-[600px] flex items-center bg-cover bg-center py-20"
        style={{ 
          backgroundImage: `linear-gradient(to right, rgba(15, 23, 42, 0.95), rgba(15, 23, 42, 0.6)), url('https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1920&q=80')` 
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full text-white">
          <div className="max-w-2xl space-y-6">
            <div className="inline-flex items-center space-x-2 bg-primary-600/20 text-primary-400 px-3 py-1.5 rounded-full text-xs font-bold border border-primary-500/30">
              <Sparkles className="h-4 w-4" />
              <span>THE ULTIMATE VEHICLE RENTAL FLEET</span>
            </div>
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-tight text-white m-0">
              Rent Premium Vehicles <br />
              <span className="text-primary-500">Without Overpaying</span>
            </h1>
            <p className="text-base sm:text-lg text-slate-300 font-medium max-w-lg">
              Explore your destination with our impeccably maintained fleet of sedans, rugged off-road SUVs, luxury specials, and cruisers. 
            </p>
          </div>
        </div>
      </div>

      {/* Advanced Quick-Search Filter Panel */}
      <div className="max-w-5xl mx-auto px-4 -mt-16 relative z-10">
        <form 
          onSubmit={handleQuickSearch}
          className="bg-white p-6 rounded-2xl shadow-premium border border-slate-100 grid grid-cols-1 md:grid-cols-4 gap-4 items-end"
        >
          <div>
            <label className="block text-xs font-bold text-slate-505 uppercase tracking-wider mb-2">Category</label>
            <div className="relative">
              <select 
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-805 text-sm rounded-lg p-3 outline-none focus:border-primary-500 transition-colors"
              >
                <option value="">All Categories</option>
                <option value="Car">Sedan / Hatchback</option>
                <option value="SUV">SUV / Crossover</option>
                <option value="Van">Van / Cargo</option>
                <option value="Bike">Motorcycle</option>
                <option value="Luxury">Luxury Specialist</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-505 uppercase tracking-wider mb-2">Pick-up Date</label>
            <div className="relative">
              <input 
                type="date" 
                value={startDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-805 text-sm rounded-lg p-3 outline-none focus:border-primary-500 transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-505 uppercase tracking-wider mb-2">Return Date</label>
            <div className="relative">
              <input 
                type="date" 
                value={endDate}
                min={startDate || new Date().toISOString().split('T')[0]}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-805 text-sm rounded-lg p-3 outline-none focus:border-primary-500 transition-colors"
              />
            </div>
          </div>

          <button 
            type="submit"
            className="w-full bg-primary-600 hover:bg-primary-500 text-white font-bold p-3 rounded-lg flex items-center justify-center space-x-2 shadow-premium hover:shadow-primary-600/30 transition-all cursor-pointer h-[46px]"
          >
            <Search className="h-4 w-4" />
            <span>Search Fleet</span>
          </button>
        </form>
      </div>

      {/* Featured Fleet Categories */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 m-0">Browse By Category</h2>
          <p className="text-slate-500 text-sm mt-2">Find the absolute best match for your upcoming travel style and budget</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredCategories.map((cat, idx) => (
            <div 
              key={idx}
              onClick={() => navigate(`/vehicles?category=${cat.name}`)}
              className="bg-white rounded-xl shadow-premium border border-slate-100 hover:border-primary-400 overflow-hidden group cursor-pointer transition-all hover:-translate-y-1.5 duration-355"
            >
              <div className="h-44 overflow-hidden relative">
                <img 
                  src={cat.img} 
                  alt={cat.label} 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 to-transparent"></div>
                <div className="absolute bottom-4 left-4 text-white">
                  <span className="bg-primary-600/90 text-[10px] font-bold tracking-widest uppercase px-2.5 py-1 rounded">
                    {cat.name}
                  </span>
                </div>
              </div>
              <div className="p-5 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900 m-0">{cat.label}</h3>
                  <p className="text-[11px] text-slate-500 mt-1">{cat.count}</p>
                </div>
                <div className="bg-slate-50 group-hover:bg-primary-50 p-2 rounded-full transition-colors">
                  <ArrowRight className="h-4 w-4 text-slate-500 group-hover:text-primary-600" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Why Choose AutoGlide Features */}
      <div className="bg-slate-900 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-extrabold tracking-tight text-white m-0">The AutoGlide Advantage</h2>
            <p className="text-slate-400 text-sm mt-2">Every vehicle rental is backed by our customer-first service guarantee</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-slate-950/40 border border-slate-800 p-8 rounded-2xl text-center space-y-4">
              <div className="bg-primary-600/20 text-primary-500 h-14 w-14 flex items-center justify-center rounded-2xl mx-auto border border-primary-550/30">
                <Shield className="h-7 w-7" />
              </div>
              <h3 className="text-lg font-bold text-white m-0">Fully Insured Fleet</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Rent with total peace of mind. Every vehicle in our fleet is fully covered by comprehensive insurance policies and liability protections.
              </p>
            </div>

            <div className="bg-slate-950/40 border border-slate-800 p-8 rounded-2xl text-center space-y-4">
              <div className="bg-primary-600/20 text-primary-500 h-14 w-14 flex items-center justify-center rounded-2xl mx-auto border border-primary-550/30">
                <Navigation className="h-7 w-7" />
              </div>
              <h3 className="text-lg font-bold text-white m-0">Free 24/7 Assistance</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Our support desk is always active. Get immediate roadside assistance, towing support, or fleet swap coordinate solutions at any hour.
              </p>
            </div>

            <div className="bg-slate-950/40 border border-slate-800 p-8 rounded-2xl text-center space-y-4">
              <div className="bg-primary-600/20 text-primary-500 h-14 w-14 flex items-center justify-center rounded-2xl mx-auto border border-primary-550/30">
                <Award className="h-7 w-7" />
              </div>
              <h3 className="text-lg font-bold text-white m-0">Best Rate Guarantee</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Premium vehicles, transparent pricing. We guarantee zero hidden booking expenses and provide top customer rental bargains.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
