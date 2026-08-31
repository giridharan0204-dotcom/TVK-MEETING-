import React, { useState, useEffect } from 'react';
import { PageView } from '../types';
import { Menu, X, Calendar, UserPlus, ShieldCheck, PhoneCall, Home, Share2 } from 'lucide-react';
import { SocialShareModal } from './SocialShareModal';
import { motion, AnimatePresence } from 'motion/react';

interface NavbarProps {
  currentPage: PageView;
  onNavigate: (page: PageView) => void;
  isAdminLoggedIn?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPage, onNavigate, isAdminLoggedIn = false }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('home');

  // Track window scroll to add elevation and spy active section
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      setIsScrolled(scrollY > 20);

      if (currentPage === 'home') {
        const meetingSection = document.getElementById('meeting-section');
        const contactSection = document.getElementById('contact-section');

        if (contactSection && scrollY >= contactSection.offsetTop - 300) {
          setActiveSection('contact');
        } else if (meetingSection && scrollY >= meetingSection.offsetTop - 250) {
          setActiveSection('meeting');
        } else {
          setActiveSection('home');
        }
      } else {
        setActiveSection(currentPage);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, [currentPage]);

  // Smooth scroll helper
  const handleScrollToSection = (sectionId: string, fallbackPage: PageView) => {
    setMobileMenuOpen(false);
    
    if (currentPage === 'home') {
      if (sectionId === 'hero-section' || sectionId === 'top') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        const target = document.getElementById(sectionId);
        if (target) {
          const navOffset = 80;
          const elementPosition = target.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.pageYOffset - navOffset;
          window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
        }
      }
    } else {
      onNavigate(fallbackPage);
      setTimeout(() => {
        if (sectionId === 'hero-section' || sectionId === 'top') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          const target = document.getElementById(sectionId);
          if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
          }
        }
      }, 100);
    }
  };

  const isLinkActive = (key: string) => {
    if (currentPage === 'home') {
      return activeSection === key;
    }
    return currentPage === key;
  };

  return (
    <header 
      className={`sticky top-0 z-50 transition-all duration-300 ${
        isScrolled 
          ? 'bg-[#380303]/95 backdrop-blur-xl border-b border-[#ffe600]/35 shadow-[0_8px_30px_rgba(0,0,0,0.6)] py-2' 
          : 'bg-[#4a0606]/90 backdrop-blur-md border-b border-[#ffe600]/25 shadow-md py-3 sm:py-3.5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-2">
          
          {/* Brand Logo / Identity */}
          <button 
            id="brand-logo-btn"
            onClick={() => handleScrollToSection('hero-section', 'home')}
            className="flex items-center gap-2 sm:gap-3 text-left group focus:outline-hidden cursor-pointer min-w-0 min-h-[44px]"
          >
            <div className="relative shrink-0">
              <img 
                src="/images/tvk-logo.png" 
                alt="TVK Official Logo" 
                className="h-8 sm:h-10 md:h-12 w-auto max-w-[36px] sm:max-w-[48px] object-contain shrink-0 transition-transform duration-300 group-hover:scale-108 drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]"
              />
              <div className="absolute -inset-1 rounded-full bg-[#ffe600]/10 blur-xs group-hover:bg-[#ffe600]/25 transition-colors -z-10" />
            </div>

            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-1 sm:gap-1.5">
                <span className="text-lg sm:text-2xl font-black text-[#ffe600] tracking-tight leading-none drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)] font-display group-hover:text-[#ffff20] transition-colors">
                  TVK
                </span>
                <span className="text-[9px] sm:text-xs text-[#fff380] font-extrabold uppercase tracking-wider bg-[#2a0202]/90 px-1.5 sm:px-2 py-0.5 rounded-full border border-[#ffe600]/40 shadow-xs hidden xs:inline-block">
                  Portal
                </span>
              </div>
              <span className="text-[10px] sm:text-[11px] text-[#fff8cc]/85 font-semibold tracking-normal font-tamil hidden md:inline-block group-hover:text-[#ffe600] transition-colors truncate">
                தமிழக வெற்றிக் கழகம்
              </span>
            </div>
          </button>

          {/* Desktop Navigation Links with Smooth Scroll Spy & Hover Glow */}
          <nav className="hidden md:flex items-center gap-1.5 lg:gap-2 font-bold text-sm bg-[#2e0303]/70 p-1.5 rounded-full border border-[#ffe600]/25 backdrop-blur-md shadow-inner">
            <button
              id="nav-home-btn"
              onClick={() => handleScrollToSection('hero-section', 'home')}
              className={`px-4 py-2 rounded-full transition-all duration-200 cursor-pointer flex items-center gap-1.5 ${
                isLinkActive('home')
                  ? 'bg-[#ffe600] text-[#380303] font-black shadow-md scale-102'
                  : 'text-[#fff8cc]/85 hover:text-[#ffe600] hover:bg-[#520606]/80'
              }`}
            >
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </button>

            <button
              id="nav-meeting-btn"
              onClick={() => handleScrollToSection('meeting-section', 'meeting')}
              className={`px-4 py-2 rounded-full transition-all duration-200 cursor-pointer flex items-center gap-1.5 ${
                isLinkActive('meeting')
                  ? 'bg-[#ffe600] text-[#380303] font-black shadow-md scale-102'
                  : 'text-[#fff8cc]/85 hover:text-[#ffe600] hover:bg-[#520606]/80'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Meeting</span>
            </button>

            <button
              id="nav-register-btn"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigate('register');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`px-4 py-2 rounded-full transition-all duration-200 cursor-pointer flex items-center gap-1.5 ${
                currentPage === 'register'
                  ? 'bg-[#ffe600] text-[#380303] font-black shadow-md scale-102'
                  : 'text-[#fff8cc]/85 hover:text-[#ffe600] hover:bg-[#520606]/80'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Register</span>
            </button>

            <button
              id="nav-contact-btn"
              onClick={() => handleScrollToSection('contact-section', 'contact')}
              className={`px-4 py-2 rounded-full transition-all duration-200 cursor-pointer flex items-center gap-1.5 ${
                isLinkActive('contact')
                  ? 'bg-[#ffe600] text-[#380303] font-black shadow-md scale-102'
                  : 'text-[#fff8cc]/85 hover:text-[#ffe600] hover:bg-[#520606]/80'
              }`}
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>Contact</span>
            </button>
          </nav>

          {/* Primary CTA button & Admin Access */}
          <div className="hidden md:flex items-center gap-2.5 lg:gap-3">
            {/* Share Invitation Button */}
            <button
              id="nav-share-btn"
              onClick={() => setShareModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-[#2b0202] hover:bg-[#380303] text-[#ffe600] font-bold text-xs rounded-full border border-[#ffe600]/40 transition-all duration-200 hover:border-[#ffe600] cursor-pointer hover:shadow-xs min-h-[40px]"
              title="Share meeting invitation on WhatsApp or Twitter"
            >
              <Share2 className="w-3.5 h-3.5 text-[#ffe600]" />
              <span>Share</span>
            </button>

            {isAdminLoggedIn && (
              <button
                id="nav-admin-dashboard-btn"
                onClick={() => {
                  onNavigate('admin');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-[#2b0202] hover:bg-[#200101] text-[#ffe600] font-bold text-xs rounded-full border border-[#ffe600]/40 transition-all duration-200 hover:border-[#ffe600] cursor-pointer hover:shadow-xs min-h-[40px]"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#ffe600]" />
                <span>Admin Panel</span>
              </button>
            )}

            <button
              id="nav-cta-register-btn"
              onClick={() => {
                onNavigate('register');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="group relative inline-flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-[#ffe600] via-[#ffd700] to-[#ffec3d] hover:from-[#ffff20] hover:to-[#ffd700] active:scale-98 text-[#3d0404] font-black text-sm rounded-full shadow-[0_4px_16px_rgba(255,230,0,0.3)] hover:shadow-[0_6px_24px_rgba(255,230,0,0.5)] transition-all duration-200 cursor-pointer transform hover:-translate-y-0.5 min-h-[40px]"
            >
              <UserPlus className="w-4 h-4 text-[#3d0404] transition-transform duration-200 group-hover:scale-115" />
              <span>Register Now</span>
            </button>
          </div>

          {/* Mobile Menu Toggle Button */}
          <div className="md:hidden flex items-center gap-2">
            <button
              id="mobile-menu-toggle-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Menu"
              className="p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#ffe600] bg-[#380404] border border-[#ffe600]/30 hover:text-[#ffff20] hover:bg-[#4a0606] transition-all focus:outline-hidden cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Dropdown Navigation Drawer with Motion Transitions */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="md:hidden border-t border-[#ffe600]/30 bg-[#350303]/98 backdrop-blur-2xl px-4 pt-3 pb-6 space-y-2 shadow-2xl overflow-hidden"
          >
            <button
              id="mobile-nav-home-btn"
              onClick={() => handleScrollToSection('hero-section', 'home')}
              className={`w-full min-h-[44px] text-left px-4 py-3 rounded-xl text-sm font-black transition-all flex items-center justify-between cursor-pointer ${
                isLinkActive('home') 
                  ? 'bg-[#ffe600] text-[#380303] shadow-md font-black' 
                  : 'text-[#fff8cc] hover:bg-[#4a0606] border border-transparent hover:border-[#ffe600]/20'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Home className="w-4 h-4" />
                <span>Home</span>
              </div>
              {isLinkActive('home') && <span className="w-2 h-2 rounded-full bg-[#380303]"></span>}
            </button>

            <button
              id="mobile-nav-meeting-btn"
              onClick={() => handleScrollToSection('meeting-section', 'meeting')}
              className={`w-full min-h-[44px] text-left px-4 py-3 rounded-xl text-sm font-black transition-all flex items-center justify-between cursor-pointer ${
                isLinkActive('meeting') 
                  ? 'bg-[#ffe600] text-[#380303] shadow-md font-black' 
                  : 'text-[#fff8cc] hover:bg-[#4a0606] border border-transparent hover:border-[#ffe600]/20'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Calendar className="w-4 h-4" />
                <span>Meeting Schedule</span>
              </div>
              {isLinkActive('meeting') && <span className="w-2 h-2 rounded-full bg-[#380303]"></span>}
            </button>

            <button
              id="mobile-nav-register-btn"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigate('register');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`w-full min-h-[44px] text-left px-4 py-3 rounded-xl text-sm font-black transition-all flex items-center justify-between cursor-pointer ${
                currentPage === 'register' 
                  ? 'bg-[#ffe600] text-[#380303] shadow-md font-black' 
                  : 'text-[#fff8cc] hover:bg-[#4a0606] border border-transparent hover:border-[#ffe600]/20'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <UserPlus className="w-4 h-4" />
                <span>Register for Pass</span>
              </div>
              {currentPage === 'register' && <span className="w-2 h-2 rounded-full bg-[#380303]"></span>}
            </button>

            <button
              id="mobile-nav-contact-btn"
              onClick={() => handleScrollToSection('contact-section', 'contact')}
              className={`w-full min-h-[44px] text-left px-4 py-3 rounded-xl text-sm font-black transition-all flex items-center justify-between cursor-pointer ${
                isLinkActive('contact') 
                  ? 'bg-[#ffe600] text-[#380303] shadow-md font-black' 
                  : 'text-[#fff8cc] hover:bg-[#4a0606] border border-transparent hover:border-[#ffe600]/20'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <PhoneCall className="w-4 h-4" />
                <span>Contact & Channels</span>
              </div>
              {isLinkActive('contact') && <span className="w-2 h-2 rounded-full bg-[#380303]"></span>}
            </button>

            <button
              id="mobile-nav-share-btn"
              onClick={() => {
                setMobileMenuOpen(false);
                setShareModalOpen(true);
              }}
              className="w-full min-h-[44px] text-left px-4 py-3 rounded-xl text-sm font-black transition-all flex items-center justify-between cursor-pointer text-[#fff8cc] hover:bg-[#4a0606] border border-[#ffe600]/20"
            >
              <div className="flex items-center gap-2.5 text-[#ffe600]">
                <Share2 className="w-4 h-4 text-[#ffe600]" />
                <span>Share Invitation</span>
              </div>
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-[#ffe600]/15 text-[#ffe600]">WhatsApp & X</span>
            </button>

            {isAdminLoggedIn && (
              <button
                id="mobile-nav-admin-btn"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigate('admin');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="w-full min-h-[44px] text-left px-4 py-2.5 rounded-xl text-xs font-bold text-[#ffe600] bg-[#2a0202] border border-[#ffe600]/40 flex items-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-[#ffe600]" />
                <span>Open Admin Dashboard</span>
              </button>
            )}

            <div className="pt-2">
              <button
                id="mobile-nav-cta-register-btn"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigate('register');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="w-full min-h-[44px] flex items-center justify-center gap-2 py-3 px-4 bg-gradient-to-r from-[#ffe600] to-[#ffd700] active:scale-98 text-[#380303] font-black text-sm rounded-full shadow-[0_4px_14px_rgba(255,230,0,0.35)] cursor-pointer"
              >
                <UserPlus className="w-4 h-4 text-[#380303]" />
                <span>Register Now</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Social Media Share Modal */}
      <SocialShareModal
        isOpen={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
      />
    </header>
  );
};

