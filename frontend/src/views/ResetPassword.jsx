import React, { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, CheckSquare, ArrowRight } from 'lucide-react';

export default function ResetPassword() {
  const location = useLocation();
  const navigate = useNavigate();
  const { resetPassword } = useAuth();

  // Extract reset token from URL
  const query = new URLSearchParams(location.search);
  const token = query.get('token') || '';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (!token) {
      setError('Password recovery token is invalid or missing.');
      return;
    }

    setLoading(true);
    try {
      const res = await resetPassword(token, password);
      if (res.success) {
        setSuccess(res.message || 'Password updated successfully!');
      } else {
        setError(res.message);
      }
    } catch (err) {
      setError('An error occurred during password updates.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md w-full mx-auto my-20 p-6 bg-white rounded-2xl border border-slate-100 shadow-premium font-sans space-y-6">
      
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 m-0">Reset Password</h1>
        <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Provide a secure new password for your account</p>
      </div>

      {error && (
        <div className="bg-red-50 text-red-750 text-xs p-3 rounded-lg border border-red-100">{error}</div>
      )}
      {success && (
        <div className="bg-green-50 text-green-755 text-xs p-4 rounded-xl border border-green-100 text-center space-y-3">
          <p>{success}</p>
          <button 
            onClick={() => navigate('/login')}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold p-3 rounded-lg text-xs uppercase tracking-wider cursor-pointer"
          >
            Go Sign In
          </button>
        </div>
      )}

      {!success && (
        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">New Password</label>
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

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Confirm New Password</label>
            <div className="relative">
              <input
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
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
            <CheckSquare className="h-4 w-4" />
            <span>{loading ? 'Updating credentials...' : 'Reset Password'}</span>
          </button>
        </form>
      )}

    </div>
  );
}
