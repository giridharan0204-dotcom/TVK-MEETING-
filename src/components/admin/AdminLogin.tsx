import React, { useState } from 'react';
import { loginAdmin } from '../../services/authService';
import { isFirebaseConfigured } from '../../firebase/config';
import { ShieldCheck, Lock, Mail, Loader2, ArrowLeft, KeyRound, AlertTriangle } from 'lucide-react';
import { PageView } from '../../types';

interface AdminLoginProps {
  onLoginSuccess: () => void;
  onNavigate: (page: PageView) => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onLoginSuccess, onNavigate }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const firebaseReady = isFirebaseConfigured();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError('Please enter your admin email and password.');
      return;
    }

    setLoading(true);
    try {
      const result = await loginAdmin(email, password);
      if (result.success) {
        onLoginSuccess();
      } else {
        setError(result.error || 'Invalid credentials or login failed.');
      }
    } catch (err: any) {
      setError('Unable to log in. Please check your credentials and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#6b0c0c] text-[#ffe600] flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md px-4">
        
        {/* Top Back Link */}
        <div className="mb-6 flex items-center justify-between">
          <button
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-2 text-sm font-bold text-[#ffe600] hover:text-[#ffff00] py-2 px-3.5 rounded-full hover:bg-[#4a0606] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#ffe600]" />
            <span>Back to Public Website</span>
          </button>

          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#4a0606] border border-[#ffe600]/40 text-xs font-bold">
            <span className={`w-2 h-2 rounded-full ${firebaseReady ? 'bg-green-400' : 'bg-red-400'}`}></span>
            <span>{firebaseReady ? 'Firebase Connected' : 'Offline'}</span>
          </div>
        </div>

        {/* Brand Header */}
        <div className="text-center space-y-2 mb-8">
          <img 
            src="/images/tvk-logo.png" 
            alt="TVK Official Logo" 
            className="w-20 h-20 object-contain mx-auto mb-2 drop-shadow-md"
          />
          <h1 className="text-3xl font-black text-[#ffe600] tracking-tight">
            TVK Admin Portal
          </h1>
          <p className="text-sm text-[#fff380]">
            Sign in with Firebase Authentication to manage meeting schedules and attendee registrations.
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-[#4a0606] py-8 px-6 sm:px-10 rounded-2xl border-2 border-[#ffe600]/50 shadow-2xl space-y-6">
          
          {error && (
            <div className="p-4 rounded-xl bg-[#2e0303] border-2 border-[#ffff00] text-[#ffe600] space-y-2 text-sm">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-[#ffff00] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Authentication Notice</p>
                  <p className="text-xs text-[#fff380] mt-1 leading-relaxed">{error}</p>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            
            {/* Email Field */}
            <div className="space-y-1.5">
              <label htmlFor="admin-email" className="block text-sm font-bold text-[#ffe600]">
                Admin Email <span className="text-[#ffff00]">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#ffe600]">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="Enter admin email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#ffe600]/40 bg-[#380404] text-[#ffff00] placeholder-[#fff380]/40 focus:outline-hidden focus:ring-2 focus:ring-[#ffe600] focus:border-[#ffe600] text-sm font-medium"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <label htmlFor="admin-password" className="block text-sm font-bold text-[#ffe600]">
                Password <span className="text-[#ffff00]">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#ffe600]">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="admin-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#ffe600]/40 bg-[#380404] text-[#ffff00] placeholder-[#fff380]/40 focus:outline-hidden focus:ring-2 focus:ring-[#ffe600] focus:border-[#ffe600] text-sm font-medium"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              id="admin-login-submit-btn"
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 bg-[#ffe600] hover:bg-[#ffff00] active:bg-[#ffd000] disabled:opacity-75 text-[#420404] font-black text-base rounded-full shadow-custom hover:scale-101 transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin text-[#420404]" />
                  <span>Authenticating Admin...</span>
                </>
              ) : (
                <>
                  <KeyRound className="w-5 h-5 text-[#420404]" />
                  <span>Login to Admin Dashboard</span>
                </>
              )}
            </button>
          </form>

        </div>

        {/* Security Footer Notice */}
        <div className="mt-8 text-center text-xs text-[#fff380]/70 flex items-center justify-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#ffe600]" />
          <span>Secured with Firebase Authentication & Zero-Trust Firestore Rules</span>
        </div>

      </div>
    </div>
  );
};
