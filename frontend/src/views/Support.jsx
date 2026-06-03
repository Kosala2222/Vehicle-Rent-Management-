import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, HelpCircle, CheckCircle } from 'lucide-react';

export default function Support() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    // Simulate API query log
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      setName('');
      setEmail('');
      setMessage('');
    }, 1200);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 font-sans">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 m-0">Contact Our Help Desk</h1>
        <p className="text-slate-500 text-xs mt-2 font-semibold uppercase tracking-wider">Get in touch with support coordinates</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Columns (1/3 width): Contact info */}
        <div className="bg-slate-900 text-slate-350 p-6 rounded-2xl border border-slate-800 space-y-6 flex flex-col justify-between shadow-premium">
          <div className="space-y-4">
            <h2 className="text-base font-extrabold text-white uppercase tracking-widest border-b border-slate-800 pb-3">Office coordinates</h2>
            
            <div className="flex items-start space-x-3 text-xs leading-relaxed">
              <MapPin className="h-5 w-5 text-primary-500 shrink-0 mt-0.5" />
              <div>
                <strong className="block text-white">Headquarters</strong>
                <span>100 Galle Road, Colombo 03, Sri Lanka.</span>
              </div>
            </div>

            <div className="flex items-start space-x-3 text-xs">
              <Phone className="h-5 w-5 text-primary-500 shrink-0 mt-0.5" />
              <div>
                <strong className="block text-white">Phone Support</strong>
                <span>+94 11 234 5678</span>
              </div>
            </div>

            <div className="flex items-start space-x-3 text-xs">
              <Mail className="h-5 w-5 text-primary-500 shrink-0 mt-0.5" />
              <div>
                <strong className="block text-white">Email Address</strong>
                <span>support@autoglide.com</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-[11px] leading-relaxed">
            Every booking is backed by 24/7 complimentary roadside assistance and customer support coordination.
          </div>
        </div>

        {/* Right Columns (2/3 width): Message form */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-100 shadow-premium space-y-6">
          <h2 className="text-base font-extrabold text-slate-900 uppercase tracking-widest border-b border-slate-50 pb-3">Submit a Support Ticket</h2>
          
          {success && (
            <div className="bg-green-50 text-green-700 p-4 rounded-xl border border-green-150 space-y-2 text-center text-xs">
              <CheckCircle className="h-8 w-8 text-green-600 mx-auto" />
              <h4 className="font-extrabold m-0 text-sm">Message Sent Successfully!</h4>
              <p className="text-[11px] max-w-sm mx-auto leading-relaxed">
                Thank you for contacting AutoGlide. A support representative has logged your ticket and will respond to your registered email shortly.
              </p>
              <button 
                onClick={() => setSuccess(false)}
                className="mt-2 text-primary-650 font-bold hover:underline"
              >
                Submit another message
              </button>
            </div>
          )}

          {!success && (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-lg p-2.5 outline-none focus:border-primary-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="john@gmail.com"
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-lg p-2.5 outline-none focus:border-primary-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Describe your query / Issue details</label>
                <textarea
                  rows="5"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us what you need support with (e.g. Booking cancellation help, payment issues, specifications query)..."
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-lg p-2.5 outline-none focus:border-primary-500"
                  required
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-5 py-3 rounded-lg flex items-center space-x-2 text-xs uppercase tracking-wider transition-colors disabled:opacity-50 cursor-pointer"
              >
                <Send className="h-4 w-4 text-primary-400" />
                <span>{loading ? 'Submitting query...' : 'Send Message'}</span>
              </button>
            </form>
          )}

        </div>

      </div>
    </div>
  );
}
