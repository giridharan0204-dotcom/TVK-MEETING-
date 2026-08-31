import React from 'react';
import { PageView, RegistrationRecord } from '../types';
import { 
  CheckCircle2, Printer, Home, UserPlus, QrCode, 
  Calendar, MapPin, Building, Users, ShieldCheck, Download, AlertTriangle, Check, Share2
} from 'lucide-react';
import { SocialShareComponent } from './SocialShareComponent';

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
    <div className="min-h-screen w-full max-w-full overflow-hidden bg-transparent text-[#ffe600] py-12 sm:py-16">
      <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Success Badge */}
        <div className="text-center mb-8 space-y-3">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#4a0606] border-2 border-[#ffe600] shadow-md text-[#ffe600] mb-2">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <div className="inline-block px-3.5 py-0.5 bg-[#ffe600] text-[#420404] rounded-full text-xs font-black uppercase tracking-wider">
            Confirmed Digital Pass
          </div>

          <h1 className="text-3xl sm:text-4xl font-black text-[#ffe600] tracking-tight">
            Registration Successful!
          </h1>
          <p className="text-base text-[#fff380] max-w-md mx-auto">
            Your registration has been confirmed. Please save or print your digital pass below to present at the venue gates.
          </p>
        </div>

        {/* Database status banner if pending Firebase credentials */}
        {!savedToFirestore && (
          <div className="mb-6 p-4 rounded-xl bg-[#380404] border border-[#ffe600]/50 text-[#fff380] text-xs sm:text-sm flex items-start gap-3">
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
          <div className="mb-6 p-3 rounded-xl bg-[#380404] border border-[#ffe600] text-[#ffe600] text-xs sm:text-sm flex items-center gap-2.5">
            <div className="w-5 h-5 rounded-full bg-[#ffe600] text-[#420404] flex items-center justify-center shrink-0">
              <Check className="w-3.5 h-3.5" />
            </div>
            <span className="font-semibold">Successfully saved to Firebase Firestore (<code className="font-mono text-[#ffff00]">registrations</code> collection).</span>
          </div>
        )}

        {/* Official Digital Entry Pass Card */}
        <div id="printable-pass" className="bg-[#4a0606] rounded-2xl border-2 border-[#ffe600] shadow-custom overflow-hidden mb-8 text-[#ffe600]">
          
          {/* Card Top: TVK Official Header */}
          <div className="bg-[#380404] p-6 sm:p-8 text-[#ffe600] relative border-b border-[#ffe600]/30">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3.5">
                <img 
                  src="/images/tvk-logo.png" 
                  alt="TVK Official Logo" 
                  className="w-14 h-14 object-contain shrink-0 drop-shadow-sm"
                />
                <div>
                  <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[#ffe600]">
                    Tamizhaga Vettri Kazhagam
                  </h2>
                  <p className="text-xs text-[#fff380] font-bold uppercase tracking-wider">
                    Official Meeting Attendee Pass 2026
                  </p>
                </div>
              </div>

              {/* Status Badge */}
              <div className="hidden sm:flex flex-col items-end">
                <span className="px-3 py-1 bg-[#ffe600] text-[#420404] text-xs font-black rounded-full shadow-xs">
                  VERIFIED PASS
                </span>
                <span className="text-[10px] text-[#fff380] mt-1 font-bold">Single / Group Entry</span>
              </div>
            </div>
          </div>

          {/* Pass Body */}
          <div className="p-6 sm:p-8 space-y-6">
            
            {/* Prominent Registration ID Display */}
            <div className="p-5 rounded-2xl bg-[#380404] border border-[#ffe600]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#fff380]">
                  Registration ID
                </span>
                <p className="text-2xl sm:text-3xl font-black text-[#ffff00] font-mono tracking-wider mt-0.5">
                  {record.registrationId}
                </p>
              </div>

              {/* Mock QR Representation */}
              <div className="flex items-center gap-3 bg-[#260303] p-3 rounded-xl border border-[#ffe600]/40 shadow-xs shrink-0 self-start sm:self-auto">
                <QrCode className="w-10 h-10 text-[#ffe600]" />
                <div className="text-[10px] text-[#fff380] leading-tight">
                  <p className="font-bold text-[#ffe600]">Scan at Gate</p>
                  <p className="text-[#fff380]/70">Fast-track Verification</p>
                </div>
              </div>
            </div>

            {/* Core Details Grid (Name, Meeting, Date, Venue, etc.) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2 border-t border-[#ffe600]/20">
              
              {/* Participant Name */}
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-[#fff380]">
                  Participant Name
                </span>
                <p className="text-lg font-bold text-[#ffe600]">
                  {record.fullName}
                </p>
                <p className="text-xs text-[#fff380]/80">
                  Age: {record.age} | Gender: {record.gender}
                </p>
              </div>

              {/* Number of Attendees */}
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-[#fff380]">
                  Number of Attendees
                </span>
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#ffe600]" />
                  <p className="text-lg font-bold text-[#ffe600]">
                    {record.attendeeCount} {record.attendeeCount > 1 ? 'Persons' : 'Person'}
                  </p>
                </div>
                <p className="text-xs text-[#fff380]/80">
                  Total entry slots allocated
                </p>
              </div>

              {/* Meeting */}
              <div className="space-y-1 sm:col-span-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#fff380]">
                  Meeting Name
                </span>
                <p className="text-base font-bold text-[#ffe600]">
                  {record.meetingTitle}
                </p>
              </div>

              {/* Date & Time */}
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-[#fff380]">
                  Date & Time
                </span>
                <div className="flex items-start gap-2">
                  <Calendar className="w-4 h-4 text-[#ffe600] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-bold text-[#ffe600]">{record.meetingDate}</p>
                    <p className="text-xs text-[#fff380]">04:00 PM - 08:00 PM IST</p>
                  </div>
                </div>
              </div>

              {/* Venue */}
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-[#fff380]">
                  Venue
                </span>
                <div className="flex items-start gap-2">
                  <Building className="w-4 h-4 text-[#ffe600] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-bold text-[#ffe600]">{record.meetingVenue}</p>
                    <p className="text-xs text-[#fff380]">Vikravandi, Viluppuram District</p>
                  </div>
                </div>
              </div>

              {/* District & Constituency */}
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-[#fff380]">
                  District & Constituency
                </span>
                <p className="text-sm font-bold text-[#ffe600]">
                  {record.district} • {record.constituency}
                </p>
                <p className="text-xs text-[#fff380]">City: {record.city}</p>
              </div>

              {/* Mobile & Email */}
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-[#fff380]">
                  Contact Information
                </span>
                <p className="text-sm font-bold text-[#ffe600]">
                  +91 {record.mobileNumber}
                </p>
                <p className="text-xs text-[#fff380]">{record.email}</p>
              </div>

            </div>

            {/* Verification Note */}
            <div className="pt-4 border-t border-[#ffe600]/20 flex items-center justify-between text-xs text-[#fff380]/80">
              <span>* Please carry this pass and a valid photo ID.</span>
              <span className="font-mono text-[11px]">Issued: {new Date().toLocaleDateString()}</span>
            </div>

          </div>

          {/* Bottom Security Band */}
          <div className="bg-[#380404] p-4 border-t border-[#ffe600]/30 text-center flex items-center justify-center gap-2 text-xs font-bold text-[#ffe600]">
            <ShieldCheck className="w-4 h-4 text-[#ffe600]" />
            <span>TVK Official State Meeting Registration System</span>
          </div>

        </div>

        {/* Share Invitation & Pass to WhatsApp / Twitter */}
        <div className="mb-8">
          <SocialShareComponent
            registrationRecord={record}
            title="Invite Friends to Join the Assembly"
            subtitle="Share your registration pass and meeting invitation with cadre and friends on WhatsApp & X (Twitter)"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          
          {/* Back to Home Button */}
          <button
            id="success-back-home-btn"
            onClick={() => onNavigate('home')}
            className="w-full sm:w-auto px-8 py-3.5 bg-[#ffe600] hover:bg-[#ffff00] active:bg-[#ffd000] text-[#420404] font-black text-base rounded-full shadow-custom hover:scale-102 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Home className="w-4 h-4 text-[#420404]" />
            <span>Back to Home</span>
          </button>

          {/* Print Pass Button */}
          <button
            id="success-print-pass-btn"
            onClick={handlePrint}
            className="w-full sm:w-auto px-8 py-3.5 bg-[#4a0606] hover:bg-[#380404] text-[#ffe600] font-bold text-base rounded-full border-2 border-[#ffe600]/50 shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Printer className="w-4 h-4 text-[#ffe600]" />
            <span>Print / Save Pass</span>
          </button>

          {/* Register Another Person */}
          <button
            id="success-register-another-btn"
            onClick={onRegisterAnother}
            className="w-full sm:w-auto px-6 py-3.5 bg-[#380404] hover:bg-[#2e0303] text-[#ffe600] font-bold text-sm rounded-full border border-[#ffe600]/40 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <UserPlus className="w-4 h-4 text-[#ffe600]" />
            <span>Register Another</span>
          </button>

        </div>

      </div>
    </div>
  );
};
