import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { Car, Heart, User, LogOut, Shield, Calendar, Menu, X } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { wishlist } = useWishlist();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 bg-slate-950/95 text-white border-b border-slate-800 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 text-white hover:text-primary-400 transition-colors">
            <div className="bg-primary-600 p-2 rounded-lg text-white">
              <Car className="h-6 w-6" />
            </div>
            <span className="font-extrabold text-xl tracking-wider uppercase font-sans">
              Auto<span className="text-primary-500">Glide</span>
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex space-x-8 text-sm font-semibold">
            <Link 
              to="/" 
              className={`hover:text-primary-400 transition-colors py-2 ${isActive('/') ? 'text-primary-400 border-b-2 border-primary-500' : 'text-slate-300'}`}
            >
              Home
            </Link>
            <Link 
              to="/vehicles" 
              className={`hover:text-primary-400 transition-colors py-2 ${isActive('/vehicles') ? 'text-primary-400 border-b-2 border-primary-500' : 'text-slate-300'}`}
            >
              Browse Vehicles
            </Link>
            <Link 
              to="/support" 
              className={`hover:text-primary-400 transition-colors py-2 ${isActive('/support') ? 'text-primary-400 border-b-2 border-primary-500' : 'text-slate-300'}`}
            >
              Contact Support
            </Link>
          </div>

          {/* Desktop Right items */}
          <div className="hidden md:flex items-center space-x-6">
            {user ? (
              <>
                {/* Wishlist Link */}
                <Link to="/dashboard" className="relative p-2 text-slate-300 hover:text-red-500 transition-colors">
                  <Heart className="h-5 w-5" />
                  {wishlist.length > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full font-bold">
                      {wishlist.length}
                    </span>
                  )}
                </Link>

                {/* Role Switcher Links */}
                {user.role === 'admin' && (
                  <Link 
                    to="/admin" 
                    className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-primary-400 px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider border border-slate-700 transition-all"
                  >
                    <Shield className="h-4 w-4 text-primary-500" />
                    <span>Admin Panel</span>
                  </Link>
                )}

                {/* Dashboard Profile */}
                <Link 
                  to="/dashboard" 
                  className="flex items-center space-x-2 text-slate-300 hover:text-white transition-colors"
                >
                  <div className="bg-primary-650 h-8 w-8 rounded-full flex items-center justify-center border border-slate-800">
                    <User className="h-4 w-4 text-primary-400" />
                  </div>
                  <span className="text-sm font-medium">{user.name.split(' ')[0]}</span>
                </Link>

                {/* Logout Button */}
                <button
                  onClick={() => {
                    logout();
                    navigate('/login');
                  }}
                  className="text-slate-400 hover:text-white p-2 rounded-lg hover:bg-slate-900 transition-all"
                  title="Logout"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </>
            ) : (
              <div className="flex items-center space-x-4">
                <Link 
                  to="/login" 
                  className="text-slate-300 hover:text-white font-medium text-sm transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="bg-primary-600 hover:bg-primary-500 text-white px-5 py-2.5 rounded-lg text-sm font-semibold shadow-premium hover:shadow-primary-600/30 transition-all"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu toggle */}
          <div className="md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-slate-300 hover:text-white p-2"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Panel */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-slate-950 border-b border-slate-800 px-4 py-4 space-y-3 font-semibold text-sm">
          <Link 
            to="/" 
            onClick={() => setMobileMenuOpen(false)}
            className="block text-slate-300 hover:text-primary-400 py-2 border-b border-slate-900"
          >
            Home
          </Link>
          <Link 
            to="/vehicles" 
            onClick={() => setMobileMenuOpen(false)}
            className="block text-slate-300 hover:text-primary-400 py-2 border-b border-slate-900"
          >
            Browse Vehicles
          </Link>
          <Link 
            to="/support" 
            onClick={() => setMobileMenuOpen(false)}
            className="block text-slate-300 hover:text-primary-400 py-2 border-b border-slate-900"
          >
            Contact Support
          </Link>

          {user ? (
            <div className="pt-2 space-y-3">
              <Link 
                to="/dashboard" 
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center space-x-2 text-slate-300 hover:text-primary-400"
              >
                <User className="h-4 w-4" />
                <span>Dashboard / Profile</span>
              </Link>
              {user.role === 'admin' && (
                <Link 
                  to="/admin" 
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center space-x-2 text-primary-450 hover:text-white"
                >
                  <Shield className="h-4 w-4" />
                  <span>Admin Dashboard</span>
                </Link>
              )}
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  logout();
                  navigate('/login');
                }}
                className="flex items-center space-x-2 text-slate-400 hover:text-red-400 w-full text-left"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col space-y-2 pt-2 border-t border-slate-900">
              <Link 
                to="/login" 
                onClick={() => setMobileMenuOpen(false)}
                className="text-center text-slate-300 hover:text-white py-2"
              >
                Sign In
              </Link>
              <Link 
                to="/register" 
                onClick={() => setMobileMenuOpen(false)}
                className="bg-primary-600 hover:bg-primary-500 text-center text-white py-2 rounded-lg"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
