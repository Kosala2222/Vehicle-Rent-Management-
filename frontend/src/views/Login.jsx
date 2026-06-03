import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, LogIn, ArrowRight, ShieldCheck } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await login(email, password);
      if (res.success) {
        // Redirect to dashboard or admin based on user role
        if (res.user.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/dashboard');
        }
      } else {
        setError(res.message);
      }
    } catch (err) {
      setError('An unexpected login error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md w-full mx-auto my-20 p-6 bg-white rounded-2xl border border-slate-100 shadow-premium font-sans space-y-6">
      
      {/* Title */}
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 m-0">Welcome Back</h1>
        <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Sign in to manage bookings and favorites</p>
      </div>

      {/* Error alert */}
      {error && (
        <div className="bg-red-50 text-red-750 text-xs p-3 rounded-lg border border-red-150 leading-relaxed">
          {error}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold">
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Email Address</label>
          <div className="relative">
            <input
              type="email"
              placeholder="john@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-lg p-2.5 pl-10 outline-none focus:border-primary-500"
              required
            />
            <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-405" />
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Password</label>
            <Link 
              to="/forgot-password" 
              className="text-[10px] font-bold text-primary-600 hover:underline"
            >
              Forgot Password?
            </Link>
          </div>
          <div className="relative">
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-lg p-2.5 pl-10 outline-none focus:border-primary-500"
              required
            />
            <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-405" />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-primary-600 hover:bg-primary-500 text-white font-bold p-3.5 rounded-lg flex items-center justify-center space-x-2 text-xs uppercase tracking-wider shadow-premium disabled:opacity-50 cursor-pointer"
        >
          <LogIn className="h-4 w-4" />
          <span>{loading ? 'Signing in...' : 'Sign In'}</span>
        </button>
      </form>

      {/* Footer info link */}
      <div className="border-t border-slate-50 pt-4 text-center text-xs text-slate-500">
        Don't have an account?{' '}
        <Link 
          to="/register" 
          className="text-primary-600 font-bold hover:underline inline-flex items-center space-x-1"
        >
          <span>Sign up</span>
          <ArrowRight className="h-3 w-3" />
        </Link>
      </div>

    </div>
  );
}
