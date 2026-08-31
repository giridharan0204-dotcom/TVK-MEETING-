import React from 'react';
import { PageView } from '../types';
import { ShieldCheck } from 'lucide-react';

interface FooterProps {
  onNavigate: (page: PageView) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="w-full max-w-full overflow-hidden bg-[#380404]/90 backdrop-blur-md text-[#ffe600] border-t border-[#ffe600]/30 relative z-10">
      <div className="w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          
          {/* Brand & Portal Title */}
          <div className="space-y-2">
            <div className="flex items-center justify-center md:justify-start gap-2.5 sm:gap-3">
              <img 
                src="/images/tvk-logo.png" 
                alt="TVK Logo" 
                className="w-8 h-8 sm:w-10 sm:h-10 object-contain shrink-0"
              />
              <span className="text-base sm:text-lg font-bold text-[#ffe600] tracking-tight">
                TVK Meeting Registration Portal
              </span>
            </div>
            <p className="text-xs text-[#fff380]/80 max-w-md mx-auto md:mx-0">
              Official attendee and delegate registration platform for upcoming TVK assemblies and conferences.
            </p>
          </div>

          {/* Quick Links */}
          <div className="flex flex-wrap justify-center gap-4 sm:gap-6 text-xs sm:text-sm font-bold text-[#ffe600]">
            <button
              id="footer-nav-home"
              onClick={() => { onNavigate('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className="hover:text-[#ffff00] hover:underline transition-colors cursor-pointer"
            >
              Home
            </button>
            <button
              id="footer-nav-meeting"
              onClick={() => { onNavigate('meeting'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className="hover:text-[#ffff00] hover:underline transition-colors cursor-pointer"
            >
              Meeting
            </button>
            <button
              id="footer-nav-register"
              onClick={() => { onNavigate('register'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className="hover:text-[#ffff00] hover:underline transition-colors cursor-pointer"
            >
              Register
            </button>
            <button
              id="footer-nav-contact"
              onClick={() => { onNavigate('contact'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className="hover:text-[#ffff00] hover:underline transition-colors cursor-pointer"
            >
              Contact
            </button>
            <button
              id="footer-nav-admin"
              onClick={() => { onNavigate('admin'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className="text-[#fff380]/80 hover:text-[#ffff00] transition-colors cursor-pointer inline-flex items-center gap-1.5"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin Portal</span>
            </button>
          </div>

        </div>

        {/* Bottom Copyright bar */}
        <div className="mt-6 sm:mt-8 pt-6 sm:pt-8 border-t border-[#ffe600]/20 flex flex-col sm:flex-row items-center justify-between text-xs text-[#fff380]/70 gap-3 sm:gap-4 text-center sm:text-left">
          <p>© 2026 All Rights Reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <button
              id="footer-admin-login-link"
              onClick={() => { onNavigate('admin'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className="text-[#ffe600] hover:text-[#ffff00] underline font-bold flex items-center gap-1 cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin Login</span>
            </button>
            <div className="flex items-center gap-1.5 font-bold text-[#ffe600]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#ffe600]" />
              <span>TVK Meeting Portal</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
