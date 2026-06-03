import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, HelpCircle, ArrowLeft } from 'lucide-react';

export default function ForgotPassword() {
  const { forgotPassword } = useAuth();

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await forgotPassword(email);
      if (res.success) {
        setSuccess(res.message || 'Password reset link sent to your email.');
        setEmail('');
      } else {
        setError(res.message);
      }
    } catch (err) {
      setError('Failed to trigger reset. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md w-full mx-auto my-20 p-6 bg-white rounded-2xl border border-slate-100 shadow-premium font-sans space-y-6">
      
      {/* Back to sign in */}
      <Link 
        to="/login" 
        className="inline-flex items-center space-x-1.5 text-xs font-bold text-slate-500 hover:text-primary-650 transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Sign In</span>
      </Link>

      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 m-0">Recover Password</h1>
        <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Provide your email address to receive recovery credentials</p>
      </div>

      {error && (
        <div className="bg-red-50 text-red-750 text-xs p-3 rounded-lg border border-red-100">{error}</div>
      )}
      {success && (
        <div className="bg-green-50 text-green-755 text-xs p-3 rounded-lg border border-green-100">{success}</div>
      )}

      {!success && (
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

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold p-3.5 rounded-lg flex items-center justify-center space-x-2 text-xs uppercase tracking-wider shadow-premium disabled:opacity-50 cursor-pointer"
          >
            <HelpCircle className="h-4 w-4 text-primary-400 animate-bounce" />
            <span>{loading ? 'Sending link...' : 'Send Recovery Link'}</span>
          </button>
        </form>
      )}

    </div>
  );
}
