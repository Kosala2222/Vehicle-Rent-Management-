import React from 'react';
import { Link } from 'react-router-dom';
import { Car, Mail, Phone, MapPin, ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-900 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Logo & Description */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center space-x-2 text-white">
              <div className="bg-primary-600 p-2 rounded-lg text-white">
                <Car className="h-5 w-5" />
              </div>
              <span className="font-extrabold text-lg tracking-wider uppercase">
                Auto<span className="text-primary-550">Glide</span>
              </span>
            </Link>
            <p className="text-xs leading-relaxed text-slate-500">
              Premium vehicle rentals made seamless. Rent cars, SUVs, luxury vehicles, vans, and bikes at competitive rates with full insurance and round-the-clock roadside assistance.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Quick Navigation</h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/" className="hover:text-white transition-colors">Home</Link>
              </li>
              <li>
                <Link to="/vehicles" className="hover:text-white transition-colors">Browse Vehicles</Link>
              </li>
              <li>
                <Link to="/support" className="hover:text-white transition-colors">Contact Support</Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition-colors">Sign In</Link>
              </li>
            </ul>
          </div>

          {/* Vehicle Fleet */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Vehicle Categories</h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/vehicles?category=Car" className="hover:text-white transition-colors">Sedans & Hatchbacks</Link>
              </li>
              <li>
                <Link to="/vehicles?category=SUV" className="hover:text-white transition-colors">SUVs & Crossovers</Link>
              </li>
              <li>
                <Link to="/vehicles?category=Luxury" className="hover:text-white transition-colors">Premium & Luxury Cars</Link>
              </li>
              <li>
                <Link to="/vehicles?category=Bike" className="hover:text-white transition-colors">Motorcycles & Cruisers</Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Contact & Support</h3>
            <ul className="space-y-3 text-xs">
              <li className="flex items-start space-x-2.5">
                <MapPin className="h-4 w-4 text-primary-500 shrink-0" />
                <span className="text-slate-500">100 Galle Road, Colombo 03, Sri Lanka.</span>
              </li>
              <li className="flex items-center space-x-2.5">
                <Phone className="h-4 w-4 text-primary-500 shrink-0" />
                <span className="text-slate-500">+94 11 234 5678</span>
              </li>
              <li className="flex items-center space-x-2.5">
                <Mail className="h-4 w-4 text-primary-500 shrink-0" />
                <span className="text-slate-500">support@autoglide.com</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Banner */}
        <div className="mt-12 pt-8 border-t border-slate-905 flex flex-col md:flex-row items-center justify-between text-xs text-slate-600">
          <p>© {new Date().getFullYear()} AutoGlide Rentals. All rights reserved.</p>
          <div className="flex items-center space-x-1 mt-4 md:mt-0 bg-slate-900/60 px-3 py-1.5 rounded border border-slate-800">
            <ShieldCheck className="h-4 w-4 text-green-500" />
            <span>Secure 256-bit SSL booking engine</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
