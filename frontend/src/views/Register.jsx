import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Lock, UserPlus, ArrowRight, ShieldAlert } from 'lucide-react';

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await register(name, email, password);
      if (res.success) {
        setSuccess(res.message || 'Registration successful! You are now logged in automatically.');
        setName('');
        setEmail('');
        setPassword('');
      } else {
        setError(res.message);
      }
    } catch (err) {
      setError('An unexpected registration failure occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md w-full mx-auto my-20 p-6 bg-white rounded-2xl border border-slate-100 shadow-premium font-sans space-y-6">
      
      {/* Title */}
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 m-0">Create Account</h1>
        <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Sign up to reserve vehicles instantly</p>
      </div>

      {/* Success alert */}
      {success && (
        <div className="bg-green-50 text-green-750 text-xs p-4 rounded-xl border border-green-150 leading-relaxed text-center space-y-2">
          <ShieldAlert className="h-6 w-6 text-green-600 mx-auto" />
          <h4 className="font-extrabold m-0">Verification Link Triggered!</h4>
          <p className="text-[11px]">{success}</p>
        </div>
      )}

      {/* Error alert */}
      {error && (
        <div className="bg-red-50 text-red-750 text-xs p-3 rounded-lg border border-red-150">
          {error}
        </div>
      )}

      {/* Form */}
      {!success && (
        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Full Name</label>
            <div className="relative">
              <input
                type="text"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-lg p-2.5 pl-10 outline-none focus:border-primary-500"
                required
              />
              <User className="absolute left-3 top-3 h-4 w-4 text-slate-405" />
            </div>
          </div>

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
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Password</label>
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
            <UserPlus className="h-4 w-4" />
            <span>{loading ? 'Creating account...' : 'Create Account'}</span>
          </button>
        </form>
      )}

      {/* Footer link */}
      <div className="border-t border-slate-50 pt-4 text-center text-xs text-slate-500">
        Already have an account?{' '}
        <Link 
          to="/login" 
          className="text-primary-600 font-bold hover:underline inline-flex items-center space-x-1"
        >
          <span>Sign in</span>
          <ArrowRight className="h-3 w-3" />
        </Link>
      </div>

    </div>
  );
}
