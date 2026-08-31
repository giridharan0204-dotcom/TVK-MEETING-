import React, { useState } from 'react';
import { PageView, MeetingInfo, RegistrationRecord } from '../types';
import { Calendar, Clock, MapPin, Building, ArrowRight, Info, CheckCircle, Sparkles, Share2, Users, AlertCircle } from 'lucide-react';
import { SocialShareComponent } from './SocialShareComponent';
import { SocialShareModal } from './SocialShareModal';
import { getMeetingCapacityStats } from '../utils/capacityUtils';

interface MeetingSectionProps {
  meeting: MeetingInfo;
  allMeetings?: MeetingInfo[];
  registrations?: RegistrationRecord[];
  onSelectMeeting?: (meeting: MeetingInfo) => void;
  onNavigate: (page: PageView) => void;
  isStandalonePage?: boolean;
}

export const MeetingSection: React.FC<MeetingSectionProps> = ({ 
  meeting, 
  allMeetings = [],
  registrations = [],
  onSelectMeeting,
  onNavigate,
  isStandalonePage = false 
}) => {
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const stats = getMeetingCapacityStats(meeting, registrations);
  const isRegOpen = meeting.registrationOpen !== false && !stats.isFull;

  return (
    <section 
      id="meeting-section" 
      className={`py-12 sm:py-16 md:py-24 w-full max-w-full ${
        isStandalonePage 
          ? 'bg-gradient-to-b from-[#4a0606]/90 via-[#3a0303]/95 to-[#2a0202] min-h-[85vh]' 
          : 'bg-gradient-to-b from-[#3d0404]/80 via-[#450505]/85 to-[#380303]/90'
      } backdrop-blur-[2px] text-[#ffe600] border-t border-[#ffe600]/20 relative overflow-hidden`}
    >
      {/* Subtle Background Glow safely clipped within section */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-full max-w-[600px] h-[350px] bg-[#ffe600]/5 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header with Refined Typography */}
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12 md:mb-16">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#2a0202]/90 border border-[#ffe600]/40 text-[#ffe600] text-xs font-bold uppercase tracking-wider mb-2.5 sm:mb-3 shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-[#ffe600]" />
            <span>Official Schedule & Venue</span>
          </div>

          <h2 className="text-2xl xs:text-3xl sm:text-4xl lg:text-5xl font-black text-[#ffe600] tracking-tight font-display drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]">
            Upcoming Meeting
          </h2>
          <p className="mt-2 sm:mt-3 text-xs xs:text-sm sm:text-base md:text-lg text-[#fff8cc]/90 font-medium leading-relaxed">
            Complete details and schedule for the upcoming TVK assembly. Please register early to secure your seat.
          </p>

          {/* Meeting Picker if multiple meetings exist */}
          {allMeetings.length > 1 && (
            <div className="mt-4 sm:mt-6 flex flex-wrap justify-center gap-2">
              {allMeetings.map((m) => (
                <button
                  key={m.id}
                  onClick={() => onSelectMeeting && onSelectMeeting(m)}
                  className={`px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer transform hover:-translate-y-0.5 ${
                    m.id === meeting.id
                      ? 'bg-[#ffe600] text-[#380303] shadow-[0_4px_14px_rgba(255,230,0,0.4)] scale-102 font-black'
                      : 'bg-[#300303] text-[#fff8cc] border border-[#ffe600]/35 hover:border-[#ffe600] hover:bg-[#420404]'
                  }`}
                >
                  {m.title}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Meeting Information Card with Glassmorphic Elevated Frame */}
        <div className="max-w-4xl mx-auto bg-gradient-to-b from-[#420404] to-[#300303] rounded-3xl border-2 border-[#ffe600]/40 shadow-custom overflow-hidden transition-all duration-300 hover:border-[#ffe600]/70 hover:shadow-[0_16px_50px_rgba(0,0,0,0.7)]">
          
          {/* Card Banner Header */}
          <div className="bg-gradient-to-r from-[#320202] via-[#3d0404] to-[#320202] p-4 sm:p-6 md:p-8 text-[#ffe600] relative border-b border-[#ffe600]/30">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-5">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 text-[11px] sm:text-xs font-black rounded-full tracking-wider uppercase shadow-xs ${
                    meeting.registrationOpen === false
                      ? 'bg-red-700 text-white'
                      : stats.status === 'FULL'
                      ? 'bg-red-600 text-white'
                      : stats.status === 'ALMOST FULL'
                      ? 'bg-amber-400 text-[#380303]'
                      : 'bg-[#ffe600] text-[#380303]'
                  }`}>
                    <Sparkles className="w-3 h-3" />
                    {meeting.registrationOpen === false
                      ? 'Registration Closed'
                      : stats.status === 'FULL'
                      ? 'Registration Full'
                      : stats.status === 'ALMOST FULL'
                      ? 'Almost Full'
                      : 'Confirmed Schedule (Open)'}
                  </span>

                  <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 bg-[#280202] border border-[#ffe600]/40 text-[#ffe600] text-[11px] sm:text-xs font-bold rounded-full">
                    <Users className="w-3 h-3 text-[#ffe600]" />
                    <span>{stats.statusLabel}</span>
                  </span>
                </div>

                <h3 className="text-xl xs:text-2xl sm:text-3xl lg:text-4xl font-black text-[#ffe600] font-display break-words">
                  {meeting.title}
                </h3>
                {meeting.subtitle && (
                  <p className="text-xs sm:text-sm md:text-base text-[#fff8cc]/90 font-medium mt-1">
                    {meeting.subtitle}
                  </p>
                )}
              </div>

              <div className="shrink-0 flex flex-wrap sm:flex-nowrap items-center gap-2 sm:gap-2.5 pt-1 sm:pt-0">
                <button
                  id="meeting-card-top-share-btn"
                  onClick={() => setShareModalOpen(true)}
                  className="px-3.5 sm:px-4 py-2.5 sm:py-3 bg-[#260202] hover:bg-[#380303] text-[#ffe600] font-bold text-xs sm:text-sm rounded-full border border-[#ffe600]/40 hover:border-[#ffe600] transition-all duration-200 inline-flex items-center gap-2 cursor-pointer shadow-sm hover:shadow-gold-glow"
                  title="Share invitation link on WhatsApp / Twitter"
                >
                  <Share2 className="w-4 h-4 text-[#ffe600]" />
                  <span>Share</span>
                </button>

                {isRegOpen ? (
                  <button
                    id="meeting-card-top-register-btn"
                    onClick={() => {
                      onNavigate('register');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="group relative px-5 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-[#ffe600] via-[#ffd700] to-[#ffec3d] hover:from-[#ffff20] hover:to-[#ffd700] active:scale-98 text-[#3d0404] font-black text-xs sm:text-sm rounded-full shadow-[0_4px_16px_rgba(255,230,0,0.3)] hover:shadow-[0_6px_22px_rgba(255,230,0,0.5)] transition-all duration-200 inline-flex items-center gap-2 cursor-pointer transform hover:-translate-y-0.5"
                  >
                    <span>Register Now</span>
                    <ArrowRight className="w-4 h-4 text-[#3d0404] transition-transform duration-200 group-hover:translate-x-1" />
                  </button>
                ) : (
                  <span className="px-4 py-2.5 bg-red-950/90 text-red-200 border border-red-500/50 rounded-full text-xs font-black">
                    {stats.isFull ? 'Registration Full' : 'Registration Closed'}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Attendance Capacity & Seating Management Box */}
          <div className="p-4 sm:p-6 md:p-7 bg-[#2e0303] border-b border-[#ffe600]/25 space-y-3.5 sm:space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#ffe600] text-[#380303] flex items-center justify-center font-black shrink-0">
                  <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
                <div>
                  <h4 className="text-xs xs:text-sm sm:text-base font-black text-[#ffe600]">
                    Attendance Capacity & Seat Availability
                  </h4>
                  <p className="text-[11px] sm:text-xs text-[#fff8cc]/80">
                    Live registration tracker for this assembly
                  </p>
                </div>
              </div>

              {/* Status Badge */}
              <div className="flex items-center gap-2 self-start sm:self-auto">
                <span className={`px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-black tracking-wide border ${
                  stats.status === 'FULL'
                    ? 'bg-red-950/90 text-red-300 border-red-500'
                    : stats.status === 'ALMOST FULL'
                    ? 'bg-amber-950/90 text-amber-300 border-amber-400'
                    : 'bg-emerald-950/90 text-emerald-300 border-emerald-500'
                }`}>
                  {stats.status}
                </span>
                <span className="text-xs font-bold text-[#fff8cc]">
                  {stats.statusLabel}
                </span>
              </div>
            </div>

            {/* Metrics Row */}
            <div className="grid grid-cols-3 gap-1.5 sm:gap-3 md:gap-4 text-center">
              <div className="p-2 sm:p-3 bg-[#380404] rounded-xl border border-[#ffe600]/30">
                <span className="text-[9px] xs:text-[10px] sm:text-[11px] font-bold text-[#fff8cc]/70 uppercase tracking-wider block">
                  Capacity Limit
                </span>
                <span className="text-base xs:text-lg sm:text-2xl font-black text-[#ffe600] font-mono">
                  {stats.limit}
                </span>
              </div>

              <div className="p-2 sm:p-3 bg-[#380404] rounded-xl border border-[#ffe600]/30">
                <span className="text-[9px] xs:text-[10px] sm:text-[11px] font-bold text-[#fff8cc]/70 uppercase tracking-wider block">
                  Registered
                </span>
                <span className="text-base xs:text-lg sm:text-2xl font-black text-[#ffff00] font-mono">
                  {stats.registered}
                </span>
              </div>

              <div className="p-2 sm:p-3 bg-[#380404] rounded-xl border border-[#ffe600]/30">
                <span className="text-[9px] xs:text-[10px] sm:text-[11px] font-bold text-[#fff8cc]/70 uppercase tracking-wider block">
                  Available Seats
                </span>
                <span className={`text-base xs:text-lg sm:text-2xl font-black font-mono ${
                  stats.available === 0 ? 'text-red-400' : stats.available <= 20 ? 'text-amber-300' : 'text-emerald-400'
                }`}>
                  {stats.available}
                </span>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="space-y-1 pt-1">
              <div className="flex justify-between text-[11px] sm:text-xs font-bold text-[#ffe600]">
                <span>Attendance: {stats.registered} / {stats.limit}</span>
                <span>{stats.percentage}% Filled</span>
              </div>
              <div className="w-full h-2.5 sm:h-3 bg-[#1e0202] rounded-full overflow-hidden border border-[#ffe600]/30 p-0.5">
                <div 
                  className={`h-full rounded-full transition-all duration-500 ${
                    stats.status === 'FULL'
                      ? 'bg-gradient-to-r from-red-500 to-red-600'
                      : stats.status === 'ALMOST FULL'
                      ? 'bg-gradient-to-r from-amber-400 to-[#ffe600]'
                      : 'bg-gradient-to-r from-emerald-400 to-[#ffe600]'
                  }`}
                  style={{ width: `${stats.percentage}%` }}
                />
              </div>
            </div>
          </div>

          {/* 4 Core Highlight Fields (Date, Time, Venue, Location) */}
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#ffe600]/20 border-b border-[#ffe600]/20 bg-[#3a0404]">
            
            {/* 1. Date */}
            <div className="group p-4 sm:p-6 md:p-7 flex items-start gap-3 sm:gap-4 transition-all duration-200 hover:bg-[#480505]/70">
              <div className="w-10 h-10 sm:w-13 sm:h-13 rounded-xl sm:rounded-2xl bg-[#280202] text-[#ffe600] flex items-center justify-center shrink-0 border border-[#ffe600]/40 group-hover:border-[#ffe600] group-hover:bg-[#ffe600] group-hover:text-[#380303] transition-all duration-200 shadow-md">
                <Calendar className="w-5 h-5 sm:w-6 sm:h-6 transition-transform group-hover:scale-110" />
              </div>
              <div className="space-y-0.5 min-w-0">
                <span className="text-[10px] sm:text-xs font-black uppercase tracking-wider text-[#ffe600]/80">
                  Meeting Date
                </span>
                <p className="text-base sm:text-xl font-black text-[#ffe600] group-hover:text-[#ffff20] transition-colors">
                  {meeting.date}
                </p>
                <p className="text-[11px] sm:text-xs text-[#fff8cc]/80 font-medium">
                  Mark your calendar & arrive on time
                </p>
              </div>
            </div>

            {/* 2. Time */}
            <div className="group p-4 sm:p-6 md:p-7 flex items-start gap-3 sm:gap-4 transition-all duration-200 hover:bg-[#480505]/70">
              <div className="w-10 h-10 sm:w-13 sm:h-13 rounded-xl sm:rounded-2xl bg-[#280202] text-[#ffe600] flex items-center justify-center shrink-0 border border-[#ffe600]/40 group-hover:border-[#ffe600] group-hover:bg-[#ffe600] group-hover:text-[#380303] transition-all duration-200 shadow-md">
                <Clock className="w-5 h-5 sm:w-6 sm:h-6 transition-transform group-hover:scale-110" />
              </div>
              <div className="space-y-0.5 min-w-0">
                <span className="text-[10px] sm:text-xs font-black uppercase tracking-wider text-[#ffe600]/80">
                  Meeting Time
                </span>
                <p className="text-base sm:text-xl font-black text-[#ffe600] group-hover:text-[#ffff20] transition-colors">
                  {meeting.time}
                </p>
                <p className="text-[11px] sm:text-xs text-[#fff8cc]/80 font-medium">
                  Official event commencement
                </p>
              </div>
            </div>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#ffe600]/20 border-b border-[#ffe600]/20 bg-[#340303]">
            
            {/* 3. Venue */}
            <div className="group p-4 sm:p-6 md:p-7 flex items-start gap-3 sm:gap-4 transition-all duration-200 hover:bg-[#480505]/70">
              <div className="w-10 h-10 sm:w-13 sm:h-13 rounded-xl sm:rounded-2xl bg-[#280202] text-[#ffe600] flex items-center justify-center shrink-0 border border-[#ffe600]/40 group-hover:border-[#ffe600] group-hover:bg-[#ffe600] group-hover:text-[#380303] transition-all duration-200 shadow-md">
                <Building className="w-5 h-5 sm:w-6 sm:h-6 transition-transform group-hover:scale-110" />
              </div>
              <div className="space-y-0.5 min-w-0">
                <span className="text-[10px] sm:text-xs font-black uppercase tracking-wider text-[#ffe600]/80">
                  Official Venue
                </span>
                <p className="text-sm xs:text-base sm:text-lg font-black text-[#ffe600] group-hover:text-[#ffff20] transition-colors break-words">
                  {meeting.venue}
                </p>
                <p className="text-[11px] sm:text-xs text-[#fff8cc]/80 font-medium">
                  Designated District Seating Enclosures
                </p>
              </div>
            </div>

            {/* 4. Location */}
            <div className="group p-4 sm:p-6 md:p-7 flex items-start gap-3 sm:gap-4 transition-all duration-200 hover:bg-[#480505]/70">
              <div className="w-10 h-10 sm:w-13 sm:h-13 rounded-xl sm:rounded-2xl bg-[#280202] text-[#ffe600] flex items-center justify-center shrink-0 border border-[#ffe600]/40 group-hover:border-[#ffe600] group-hover:bg-[#ffe600] group-hover:text-[#380303] transition-all duration-200 shadow-md">
                <MapPin className="w-5 h-5 sm:w-6 sm:h-6 transition-transform group-hover:scale-110" />
              </div>
              <div className="space-y-0.5 min-w-0">
                <span className="text-[10px] sm:text-xs font-black uppercase tracking-wider text-[#ffe600]/80">
                  Location & Area
                </span>
                <p className="text-sm xs:text-base sm:text-lg font-black text-[#ffe600] group-hover:text-[#ffff20] transition-colors break-words">
                  {meeting.location}
                </p>
                <p className="text-[11px] sm:text-xs text-[#fff8cc]/80 font-medium">
                  Accessible via National Highway & Rail
                </p>
              </div>
            </div>

          </div>

          {/* Important Guidelines & Notes */}
          <div className="p-4 sm:p-6 md:p-8 bg-[#2c0202] space-y-4">
            {meeting.description && (
              <div className="pb-3 border-b border-[#ffe600]/20">
                <p className="text-xs sm:text-sm text-[#fff8cc]/90 leading-relaxed font-medium">
                  {meeting.description}
                </p>
              </div>
            )}

            {meeting.guidelines && meeting.guidelines.length > 0 && (
              <>
                <div className="flex items-center gap-2 text-[#ffe600] font-bold text-xs sm:text-sm">
                  <Info className="w-4 h-4 text-[#ffe600] shrink-0" />
                  <span>Important Instructions for Attendees:</span>
                </div>

                <ul className="space-y-2 text-xs sm:text-sm text-[#fff8cc]/90 font-medium">
                  {meeting.guidelines.map((item, idx) => (
                    <li key={idx} className="group flex items-start gap-2 p-1 rounded-lg hover:bg-[#ffe600]/5 transition-colors">
                      <CheckCircle className="w-4 h-4 text-[#ffe600] shrink-0 mt-0.5 group-hover:scale-115 transition-transform" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {/* Bottom Call to Action inside Card */}
            <div className="pt-4 mt-3 border-t border-[#ffe600]/25 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
              <span className="text-[11px] sm:text-xs text-[#fff8cc]/75 font-normal text-center sm:text-left">
                * Real-time meeting schedule & capacity verified via Tamizhaga Vettri Kazhagam IT Wing.
              </span>

              <div className="w-full sm:w-auto flex flex-col sm:flex-row items-center gap-2.5 sm:gap-3">
                <button
                  id="meeting-card-bottom-share-btn"
                  onClick={() => setShareModalOpen(true)}
                  className="w-full sm:w-auto px-5 py-3 bg-[#260202] hover:bg-[#380303] text-[#ffe600] font-bold text-xs sm:text-sm rounded-full border border-[#ffe600]/40 hover:border-[#ffe600] transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-sm hover:shadow-gold-glow"
                >
                  <Share2 className="w-4 h-4 text-[#ffe600]" />
                  <span>Share Invitation</span>
                </button>

                {isRegOpen ? (
                  <button
                    id="meeting-card-bottom-register-btn"
                    onClick={() => {
                      onNavigate('register');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="w-full sm:w-auto px-6 sm:px-8 py-3.5 bg-gradient-to-r from-[#ffe600] via-[#ffd700] to-[#ffec3d] hover:from-[#ffff20] hover:to-[#ffd700] active:scale-98 text-[#3d0404] font-black text-xs sm:text-sm rounded-full shadow-[0_4px_16px_rgba(255,230,0,0.3)] hover:shadow-[0_6px_24px_rgba(255,230,0,0.5)] transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer transform hover:-translate-y-0.5"
                  >
                    <span>Register Now</span>
                    <ArrowRight className="w-4 h-4 text-[#3d0404]" />
                  </button>
                ) : (
                  <button
                    disabled
                    className="w-full sm:w-auto px-6 sm:px-8 py-3.5 bg-gray-800 text-gray-400 font-bold text-xs sm:text-sm rounded-full opacity-60 cursor-not-allowed"
                  >
                    {stats.isFull ? 'Registration Full' : 'Registration Closed'}
                  </button>
                )}
              </div>
            </div>

          </div>

        </div>

        {/* Dedicated Social Media Sharing Banner */}
        <div className="max-w-4xl mx-auto mt-6 sm:mt-8">
          <SocialShareComponent
            meeting={meeting}
            title="Invite Cadre & Fellow Citizens"
            subtitle="Spread the word for this TVK Assembly on WhatsApp or X (Twitter) with one click"
          />
        </div>

      </div>

      {/* Social Media Sharing Modal */}
      <SocialShareModal
        isOpen={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        meeting={meeting}
      />
    </section>
  );
};



