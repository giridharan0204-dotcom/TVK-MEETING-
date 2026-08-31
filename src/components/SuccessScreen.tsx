import React from 'react';
import { PageView, RegistrationRecord } from '../types';
import { 
  CheckCircle2, Printer, Home, UserPlus, QrCode, 
  Calendar, MapPin, Building, Users, ShieldCheck, Download, AlertTriangle, Check, Share2, Sparkles
} from 'lucide-react';
import { SocialShareComponent } from './SocialShareComponent';
import { motion } from 'motion/react';

interface SuccessScreenProps {
  record: RegistrationRecord;
  savedToFirestore: boolean;
  dbError?: string;
  onNavigate: (page: PageView) => void;
  onRegisterAnother: () => void;
}

export const SuccessScreen: React.FC<SuccessScreenProps> = ({
  record,
  savedToFirestore,
  dbError,
  onNavigate,
  onRegisterAnother
}) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-hidden bg-transparent text-[#ffe600] py-8 sm:py-12 md:py-16">
      <div className="w-full max-w-3xl mx-auto px-3.5 sm:px-6 lg:px-8">
        
        {/* Top Success Badge */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="text-center mb-6 sm:mb-8 space-y-2.5 sm:space-y-3"
        >
          <div className="inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#4a0606] border-2 border-[#ffe600] shadow-md text-[#ffe600] mb-1">
            <CheckCircle2 className="w-8 h-8 sm:w-9 sm:h-9" />
          </div>

          <div className="inline-block px-3.5 py-0.5 bg-[#ffe600] text-[#420404] rounded-full text-xs font-black uppercase tracking-wider">
            Confirmed Digital Pass
          </div>

          <h1 className="text-2xl xs:text-3xl sm:text-4xl font-black text-[#ffe600] tracking-tight">
            Registration Successful!
          </h1>
          <p className="text-xs sm:text-base text-[#fff380] max-w-md mx-auto">
            Your registration has been confirmed. Please save or screenshot your digital pass below to present at the venue gates.
          </p>
        </motion.div>

        {/* Database status banner if pending Firebase credentials */}
        {!savedToFirestore && (
          <div className="mb-6 p-4 rounded-2xl bg-[#380404] border border-[#ffe600]/50 text-[#fff380] text-xs sm:text-sm flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#ffe600] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold text-[#ffe600]">Firebase Database Notice</p>
              <p>
                Your registration pass is generated above. To save records directly into your live Firestore collection (<code className="bg-[#260303] px-1 py-0.5 rounded font-mono font-bold text-[#ffe600]">registrations</code>), paste your Firebase credentials into <code className="bg-[#260303] px-1 py-0.5 rounded font-mono font-bold text-[#ffe600]">src/firebase/config.ts</code>.
              </p>
            </div>
          </div>
        )}

        {savedToFirestore && (
          <div className="mb-6 p-3 rounded-2xl bg-[#380404] border border-[#ffe600] text-[#ffe600] text-xs sm:text-sm flex items-center gap-2.5">
            <div className="w-5 h-5 rounded-full bg-[#ffe600] text-[#420404] flex items-center justify-center shrink-0">
              <Check className="w-3.5 h-3.5" />
            </div>
            <span className="font-semibold">Successfully saved to Firebase Firestore (<code className="font-mono text-[#ffff00]">registrations</code> collection).</span>
          </div>
        )}

        {/* Official Digital Entry Pass Card */}
        <motion.div 
          id="printable-pass" 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.1 }}
          className="bg-[#4a0606] rounded-3xl border-2 border-[#ffe600] shadow-custom overflow-hidden mb-6 sm:mb-8 text-[#ffe600]"
        >
          
          {/* Card Top: TVK Official Header */}
          <div className="bg-[#380404] p-5 sm:p-7 md:p-8 text-[#ffe600] relative border-b border-[#ffe600]/30">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <img 
                  src="/images/tvk-logo.png" 
                  alt="TVK Official Logo" 
                  className="w-12 h-12 sm:w-14 sm:h-14 object-contain shrink-0 drop-shadow-sm"
                />
                <div className="min-w-0">
                  <h2 className="text-lg sm:text-2xl font-black tracking-tight text-[#ffe600] break-words">
                    Tamizhaga Vettri Kazhagam
                  </h2>
                  <p className="text-[10px] sm:text-xs text-[#fff380] font-bold uppercase tracking-wider">
                    Official Meeting Attendee Pass 2026
                  </p>
                </div>
              </div>

              {/* Status Badge */}
              <div className="hidden xs:flex flex-col items-end shrink-0">
                <span className="px-3 py-1 bg-[#ffe600] text-[#420404] text-[11px] sm:text-xs font-black rounded-full shadow-xs">
                  VERIFIED PASS
                </span>
                <span className="text-[10px] text-[#fff380] mt-1 font-bold">Entry Pass</span>
              </div>
            </div>
          </div>

          {/* Pass Body */}
          <div className="p-4 sm:p-6 md:p-8 space-y-5 sm:space-y-6">
            
            {/* Prominent Registration ID Display */}
            <div className="p-4 sm:p-5 rounded-2xl bg-[#380404] border border-[#ffe600]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
              <div>
                <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#fff380]">
                  Registration ID
                </span>
                <p className="text-xl sm:text-3xl font-black text-[#ffff00] font-mono tracking-wider mt-0.5 break-all">
                  {record.registrationId}
                </p>
              </div>

              {/* Mock QR Representation */}
              <div className="flex items-center gap-3 bg-[#260303] p-2.5 sm:p-3 rounded-xl border border-[#ffe600]/40 shadow-xs shrink-0 self-start sm:self-auto">
                <QrCode className="w-8 h-8 sm:w-10 sm:h-10 text-[#ffe600]" />
                <div className="text-[10px] text-[#fff380] leading-tight">
                  <p className="font-bold text-[#ffe600]">Scan at Gate</p>
                  <p className="text-[#fff380]/70">Fast-track Verification</p>
                </div>
              </div>
            </div>

            {/* Core Details Grid (Name, Meeting, Date, Venue, etc.) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 pt-2 border-t border-[#ffe600]/20">
              
              {/* Participant Name */}
              <div className="space-y-0.5">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#fff380]">
                  Participant Name
                </span>
                <p className="text-base sm:text-lg font-bold text-[#ffe600] break-words">
                  {record.fullName}
                </p>
                <p className="text-xs text-[#fff380]/80">
                  Age: {record.age} | Gender: {record.gender}
                </p>
              </div>

              {/* Number of Attendees */}
              <div className="space-y-0.5">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#fff380]">
                  Number of Attendees
                </span>
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#ffe600]" />
                  <p className="text-base sm:text-lg font-bold text-[#ffe600]">
                    {record.attendeeCount} {record.attendeeCount > 1 ? 'Persons' : 'Person'}
                  </p>
                </div>
                <p className="text-xs text-[#fff380]/80">
                  Total entry slots allocated
                </p>
              </div>

              {/* Meeting */}
              <div className="space-y-0.5 sm:col-span-2">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#fff380]">
                  Meeting Name
                </span>
                <p className="text-sm sm:text-base font-bold text-[#ffe600] break-words">
                  {record.meetingTitle}
                </p>
              </div>

              {/* Date & Time */}
              <div className="space-y-0.5">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#fff380]">
                  Date & Time
                </span>
                <div className="flex items-start gap-2">
                  <Calendar className="w-4 h-4 text-[#ffe600] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs sm:text-sm font-bold text-[#ffe600]">{record.meetingDate}</p>
                    <p className="text-[11px] sm:text-xs text-[#fff380]">04:00 PM - 08:00 PM IST</p>
                  </div>
                </div>
              </div>

              {/* Venue */}
              <div className="space-y-0.5">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#fff380]">
                  Venue
                </span>
                <div className="flex items-start gap-2">
                  <Building className="w-4 h-4 text-[#ffe600] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs sm:text-sm font-bold text-[#ffe600] break-words">{record.meetingVenue}</p>
                    <p className="text-[11px] sm:text-xs text-[#fff380]">Vikravandi, Viluppuram District</p>
                  </div>
                </div>
              </div>

              {/* District & Constituency */}
              <div className="space-y-0.5">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#fff380]">
                  District & Constituency
                </span>
                <p className="text-xs sm:text-sm font-bold text-[#ffe600] break-words">
                  {record.district} • {record.constituency}
                </p>
                <p className="text-[11px] sm:text-xs text-[#fff380]">City: {record.city}</p>
              </div>

              {/* Mobile & Email */}
              <div className="space-y-0.5">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#fff380]">
                  Contact Information
                </span>
                <p className="text-xs sm:text-sm font-bold text-[#ffe600]">
                  +91 {record.mobileNumber}
                </p>
                <p className="text-[11px] sm:text-xs text-[#fff380] break-all">{record.email}</p>
              </div>

            </div>

            {/* Verification Note */}
            <div className="pt-3 border-t border-[#ffe600]/20 flex flex-col xs:flex-row items-start xs:items-center justify-between gap-1 text-[11px] sm:text-xs text-[#fff380]/80">
              <span>* Please carry this pass and a valid photo ID.</span>
              <span className="font-mono text-[10px] sm:text-[11px]">Issued: {new Date().toLocaleDateString()}</span>
            </div>

          </div>

          {/* Bottom Security Band */}
          <div className="bg-[#380404] p-3.5 sm:p-4 border-t border-[#ffe600]/30 text-center flex items-center justify-center gap-2 text-xs font-bold text-[#ffe600]">
            <ShieldCheck className="w-4 h-4 text-[#ffe600]" />
            <span>TVK Official State Meeting Registration System</span>
          </div>

        </motion.div>

        {/* Share Invitation & Pass to WhatsApp / Twitter */}
        <div className="mb-6 sm:mb-8">
          <SocialShareComponent
            registrationRecord={record}
            title="Invite Friends to Join the Assembly"
            subtitle="Share your registration pass and meeting invitation with cadre and friends on WhatsApp & X (Twitter)"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4">
          
          {/* Back to Home Button */}
          <button
            id="success-back-home-btn"
            onClick={() => onNavigate('home')}
            className="w-full sm:w-auto min-h-[48px] px-8 py-3.5 bg-[#ffe600] hover:bg-[#ffff00] active:bg-[#ffd000] text-[#420404] font-black text-sm sm:text-base rounded-full shadow-custom hover:scale-102 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Home className="w-4 h-4 text-[#420404]" />
            <span>Back to Home</span>
          </button>

          {/* Print Pass Button */}
          <button
            id="success-print-pass-btn"
            onClick={handlePrint}
            className="w-full sm:w-auto min-h-[48px] px-8 py-3.5 bg-[#4a0606] hover:bg-[#380404] text-[#ffe600] font-bold text-sm sm:text-base rounded-full border-2 border-[#ffe600]/50 shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Printer className="w-4 h-4 text-[#ffe600]" />
            <span>Print / Save Pass</span>
          </button>

          {/* Register Another Person */}
          <button
            id="success-register-another-btn"
            onClick={onRegisterAnother}
            className="w-full sm:w-auto min-h-[48px] px-6 py-3.5 bg-[#380404] hover:bg-[#2e0303] text-[#ffe600] font-bold text-xs sm:text-sm rounded-full border border-[#ffe600]/40 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <UserPlus className="w-4 h-4 text-[#ffe600]" />
            <span>Register Another</span>
          </button>

        </div>

      </div>
    </div>
  );
};
