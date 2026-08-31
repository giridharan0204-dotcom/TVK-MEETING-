import React, { useState } from 'react';
import { PageView, MeetingInfo, RegistrationRecord } from '../types';
import { upcomingMeeting } from '../data/meetingData';
import { Calendar, MapPin, ArrowRight, Share2, Users, Sparkles } from 'lucide-react';
import { SocialShareModal } from './SocialShareModal';
import { getMeetingCapacityStats } from '../utils/capacityUtils';
import { motion } from 'motion/react';

interface HeroProps {
  onNavigate: (page: PageView) => void;
  onScrollToMeeting?: () => void;
  meeting?: MeetingInfo;
  registrations?: RegistrationRecord[];
}

export const Hero: React.FC<HeroProps> = ({ onNavigate, onScrollToMeeting, meeting, registrations = [] }) => {
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const currentMeeting = meeting || upcomingMeeting;
  const stats = getMeetingCapacityStats(currentMeeting, registrations);
  const isRegOpen = currentMeeting.registrationOpen !== false && !stats.isFull;

  return (
    <section 
      id="hero-section" 
      className="relative w-full max-w-full overflow-hidden pt-4 pb-10 md:py-10 lg:py-14 bg-gradient-to-b from-[#4a0606]/85 via-[#400404]/80 to-[#350303]/90 backdrop-blur-[4px] text-[#ffe600] border-b border-[#ffe600]/25"
    >
      {/* Background ambient lighting accents safely clipped within section */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-0 left-1/4 w-96 h-96 max-w-full bg-[#ffe600]/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 max-w-full bg-[#ff4d4d]/5 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        
        {/* Top Header Row with TVK Badge and Centered Ideology Banner */}
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="relative flex items-center justify-between sm:justify-center mb-5 sm:mb-6 md:mb-8 gap-2 w-full max-w-full"
        >
          {/* Top-Left Corner Badge & Tamil Wing Label */}
          <div
            id="landing-top-left-badge"
            className="sm:absolute sm:left-0 sm:top-0 md:top-1 lg:top-0 z-20 pointer-events-auto flex flex-col items-center justify-center select-none shrink-0 group cursor-default"
          >
            <div className="relative">
              <img
                src="/IMG_4170.PNG"
                alt="TVK Official Badge"
                className="w-10 h-10 xs:w-12 xs:h-12 sm:w-16 sm:h-16 md:w-22 md:h-22 lg:w-32 lg:h-32 xl:w-36 xl:h-36 object-contain drop-shadow-[0_8px_24px_rgba(0,0,0,0.7)] group-hover:scale-106 group-hover:-rotate-1 transition-all duration-300"
                loading="eager"
              />
              <div className="absolute inset-0 rounded-full bg-[#ffe600]/10 blur-xs opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10" />
            </div>
            <span
              id="tvk-it-wing-label"
              className="-mt-0.5 sm:-mt-1 md:-mt-1.5 lg:-mt-2 text-[6.5px] xs:text-[7px] sm:text-[7.5px] md:text-[8.5px] lg:text-[10px] font-black tracking-normal text-center leading-none text-[#ffe600] font-tamil drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] whitespace-nowrap group-hover:text-[#ffff20] transition-colors"
            >
              தகவல் தொழில் நுட்பம் அணி
            </span>
          </div>

          {/* Top Party Ideology Banner & Tagline */}
          <div className="flex-1 flex flex-col justify-center items-center text-center px-1 sm:px-20 md:px-28 min-w-0">
            <div className="relative inline-block group max-w-full">
              <img
                src="/images/party-ideology.png"
                alt="Party Ideology"
                className="w-auto h-5 xs:h-6 sm:h-9 md:h-12 max-w-[170px] xs:max-w-[220px] sm:max-w-full object-contain opacity-95 group-hover:opacity-100 transition-opacity duration-300 drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]"
                loading="eager"
              />
            </div>
            <p className="mt-1 sm:mt-2 text-[11px] xs:text-xs sm:text-base md:text-xl font-black tracking-wide text-[#ffe600] font-tamil drop-shadow-[0_2px_4px_rgba(0,0,0,0.7)] truncate max-w-full">
              பிறப்பொக்கும் எல்லா உயிர்க்கும்
            </p>
          </div>

          {/* Balancing spacer on mobile so center remains strictly centered */}
          <div className="w-10 xs:w-12 sm:hidden shrink-0 pointer-events-none" aria-hidden="true" />
        </motion.div>

        {/* Main Hero Grid: Visual priority on mobile: Leader image -> Heading -> Description -> Chips -> Buttons */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-center">
          
          {/* Party Leader / Ideologist Image (Ordered FIRST on mobile, RIGHT on desktop) */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="order-1 lg:order-2 lg:col-span-5 w-full flex flex-col items-center justify-center lg:items-end"
          >
            <div className="group relative w-full max-w-[240px] xs:max-w-[280px] sm:max-w-[340px] lg:max-w-[390px] mx-auto lg:ml-auto lg:mr-0 flex flex-col items-center text-center p-2.5 sm:p-3 rounded-2xl bg-gradient-to-b from-[#4a0606]/40 to-[#2e0303]/70 border border-[#ffe600]/30 hover:border-[#ffe600]/70 transition-all duration-300 hover:shadow-[0_12px_40px_rgba(0,0,0,0.6)]">
              
              <div className="relative overflow-hidden rounded-xl w-full flex justify-center">
                <img
                  src="/images/tvk-meeting.jpg"
                  alt="Thalapathy Vijay - TVK President"
                  className="w-full h-auto max-h-[240px] xs:max-h-[290px] sm:max-h-[360px] lg:max-h-[400px] object-contain drop-shadow-2xl transition-transform duration-500 group-hover:scale-104"
                  loading="eager"
                />
              </div>
              
              {/* Leader & Party Name Text */}
              <div className="mt-2.5 sm:mt-3 space-y-0.5 sm:space-y-1 w-full bg-[#2a0202]/85 p-2 sm:p-2.5 rounded-xl border border-[#ffe600]/25 group-hover:border-[#ffe600]/50 transition-colors">
                <h3 className="text-sm xs:text-base sm:text-lg lg:text-xl font-black text-[#ffe600] tracking-tight font-display">
                  <span className="font-tamil">தளபதி விஜய்</span> <span className="text-xs sm:text-sm font-bold text-white">/ Thalapathy Vijay</span>
                </h3>
                <p className="text-[11px] sm:text-xs font-bold text-[#fff8cc] font-tamil">
                  தலைவர், தமிழக வெற்றிக் கழகம் (TVK)
                </p>
              </div>
            </div>
          </motion.div>

          {/* Hero Content & CTA (Ordered SECOND on mobile, LEFT on desktop) */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="order-2 lg:order-1 lg:col-span-7 flex flex-col space-y-4 sm:space-y-5 md:space-y-6 text-center lg:text-left"
          >
            {/* Live Status Pill */}
            <div className="inline-flex items-center self-center lg:self-start gap-1.5 px-3 py-1 rounded-full bg-[#2e0303] border border-[#ffe600]/40 text-[#ffe600] text-xs font-black uppercase tracking-wider shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-[#ffe600]" />
              <span>Official Assembly Portal 2026</span>
            </div>

            {/* Main Title with Display Typography */}
            <h1 className="text-2xl xs:text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-[#ffe600] leading-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.7)] font-display break-words">
              TVK Meeting <br className="hidden xs:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ffe600] via-[#fff380] to-[#ffd700]">
                Registration
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-xs xs:text-sm sm:text-base md:text-lg text-[#fff8cc]/90 font-medium max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              Register your details to attend the upcoming TVK assembly. Secure your confirmed attendee pass and verified entry ID in under two minutes.
            </p>

            {/* Quick Meeting Metadata Chips */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 sm:gap-3 pt-1 pb-1">
              <div className="group flex items-center gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-[#380404]/95 border border-[#ffe600]/40 hover:border-[#ffe600] text-[#ffe600] text-xs sm:text-sm font-bold shadow-md hover:shadow-gold-glow transition-all duration-200 cursor-default">
                <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#ffe600] shrink-0 group-hover:scale-110 transition-transform" />
                <span className="whitespace-nowrap">{currentMeeting.date}</span>
              </div>
              <div className="group flex items-center gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-[#380404]/95 border border-[#ffe600]/40 hover:border-[#ffe600] text-[#ffe600] text-xs sm:text-sm font-bold shadow-md hover:shadow-gold-glow transition-all duration-200 cursor-default min-w-0 max-w-full">
                <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#ffe600] shrink-0 group-hover:scale-110 transition-transform" />
                <span className="truncate max-w-[140px] xs:max-w-[200px] sm:max-w-xs">{currentMeeting.location}</span>
              </div>
              <div className="group flex items-center gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-[#2e0303] border border-[#ffe600]/50 text-[#ffff00] text-xs sm:text-sm font-bold shadow-md cursor-default">
                <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#ffe600] shrink-0" />
                <span className="whitespace-nowrap">{stats.statusLabel} ({stats.registered}/{stats.limit})</span>
              </div>
            </div>

            {/* Action Buttons with Dynamic Hover Effects & min 44px touch targets */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-2.5 sm:gap-3.5 pt-2 w-full">
              {isRegOpen ? (
                <button
                  id="hero-register-now-btn"
                  onClick={() => onNavigate('register')}
                  className="w-full sm:w-auto min-h-[48px] group relative inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3.5 bg-gradient-to-r from-[#ffe600] via-[#ffd700] to-[#ffec3d] hover:from-[#ffff20] hover:to-[#ffd700] active:scale-98 text-[#3d0404] font-black text-sm sm:text-base rounded-full shadow-[0_4px_20px_rgba(255,230,0,0.35)] hover:shadow-[0_6px_28px_rgba(255,230,0,0.55)] transition-all duration-200 cursor-pointer transform hover:-translate-y-0.5"
                >
                  <span>Register Now</span>
                  <ArrowRight className="w-4 h-4 text-[#3d0404] transition-transform duration-200 group-hover:translate-x-1" />
                </button>
              ) : (
                <button
                  disabled
                  className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3.5 bg-gray-800 text-gray-400 font-bold text-sm sm:text-base rounded-full opacity-60 cursor-not-allowed"
                >
                  <span>{stats.isFull ? 'Registration Full' : 'Registration Closed'}</span>
                </button>
              )}

              <button
                id="hero-view-meeting-btn"
                onClick={() => {
                  if (onScrollToMeeting) {
                    onScrollToMeeting();
                  } else {
                    const el = document.getElementById('meeting-section');
                    if (el) {
                      el.scrollIntoView({ behavior: 'smooth' });
                    } else {
                      onNavigate('meeting');
                    }
                  }
                }}
                className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3.5 bg-[#380404]/90 hover:bg-[#4a0606] active:scale-98 text-[#ffe600] hover:text-[#ffff20] font-bold text-sm sm:text-base rounded-full border-2 border-[#ffe600]/60 hover:border-[#ffe600] transition-all duration-200 cursor-pointer shadow-md hover:shadow-gold-glow transform hover:-translate-y-0.5"
              >
                <span>Meeting Schedule</span>
              </button>

              <button
                id="hero-share-invite-btn"
                onClick={() => setShareModalOpen(true)}
                className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-[#2a0202]/90 hover:bg-[#3d0404] active:scale-98 text-[#ffe600] font-bold text-sm sm:text-base rounded-full border border-[#ffe600]/50 hover:border-[#ffe600] transition-all duration-200 cursor-pointer shadow-md hover:shadow-gold-glow transform hover:-translate-y-0.5"
                title="Share meeting invitation on WhatsApp or Twitter"
              >
                <Share2 className="w-4 h-4 text-[#ffe600]" />
                <span>Share Invite</span>
              </button>
            </div>

          </motion.div>

        </div>
      </div>

      {/* Social Media Sharing Modal */}
      <SocialShareModal
        isOpen={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        meeting={currentMeeting}
      />
    </section>
  );
};


