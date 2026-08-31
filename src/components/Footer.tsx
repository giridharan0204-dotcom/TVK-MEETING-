import React from 'react';
import { PageView } from '../types';
import { ShieldCheck } from 'lucide-react';

interface FooterProps {
  onNavigate: (page: PageView) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="w-full max-w-full overflow-hidden bg-[#320303]/95 backdrop-blur-md text-[#ffe600] border-t border-[#ffe600]/30 relative z-10">
      <div className="w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          
          {/* Brand & Portal Title */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-center md:justify-start gap-2.5 sm:gap-3">
              <img 
                src="/images/tvk-logo.png" 
                alt="TVK Logo" 
                className="w-8 h-8 sm:w-10 sm:h-10 object-contain shrink-0"
              />
              <span className="text-base sm:text-lg font-black text-[#ffe600] tracking-tight font-display">
                TVK Meeting Registration Portal
              </span>
            </div>
            <p className="text-xs text-[#fff380]/80 max-w-md mx-auto md:mx-0">
              Official attendee and delegate registration platform for Tamizhaga Vettri Kazhagam assemblies and conferences.
            </p>
          </div>

          {/* Quick Links */}
          <div className="flex flex-wrap justify-center gap-4 sm:gap-6 text-xs sm:text-sm font-bold text-[#ffe600]">
            <button
              id="footer-nav-home"
              onClick={() => { onNavigate('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className="hover:text-[#ffff00] transition-colors cursor-pointer min-h-[40px] inline-flex items-center"
            >
              Home
            </button>
            <button
              id="footer-nav-meeting"
              onClick={() => { onNavigate('meeting'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className="hover:text-[#ffff00] transition-colors cursor-pointer min-h-[40px] inline-flex items-center"
            >
              Meeting Schedule
            </button>
            <button
              id="footer-nav-register"
              onClick={() => { onNavigate('register'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className="hover:text-[#ffff00] transition-colors cursor-pointer min-h-[40px] inline-flex items-center"
            >
              Register Pass
            </button>
            <button
              id="footer-nav-contact"
              onClick={() => { onNavigate('contact'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className="hover:text-[#ffff00] transition-colors cursor-pointer min-h-[40px] inline-flex items-center"
            >
              Contact Support
            </button>
          </div>

        </div>

        {/* Bottom Copyright bar & Admin Access */}
        <div className="mt-6 sm:mt-8 pt-5 sm:pt-6 border-t border-[#ffe600]/20 flex flex-col sm:flex-row items-center justify-between text-xs text-[#fff380]/70 gap-3 sm:gap-4 text-center sm:text-left">
          <p>© 2026 Tamizhaga Vettri Kazhagam. All Rights Reserved.</p>
          <div className="flex items-center justify-center gap-4">
            <button
              id="footer-admin-login-link"
              onClick={() => { onNavigate('admin'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className="text-[#ffe600] hover:text-[#ffff00] font-bold flex items-center gap-1.5 cursor-pointer py-1.5 px-3 rounded-full hover:bg-[#ffe600]/10 transition-colors"
            >
              <ShieldCheck className="w-4 h-4 text-[#ffe600]" />
              <span>Admin Login</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
