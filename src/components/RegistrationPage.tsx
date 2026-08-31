import React, { useState } from 'react';
import { PageView, RegistrationFormData, FormValidationErrors, RegistrationRecord, MeetingInfo } from '../types';
import { districtsList, genderOptions, upcomingMeeting } from '../data/meetingData';
import { saveRegistration } from '../services/registrationService';
import { getMeetingCapacityStats } from '../utils/capacityUtils';
import { 
  User, Phone, Mail, Hash, Users, MapPin, 
  Building2, ArrowLeft, Loader2, AlertCircle, ShieldCheck, XCircle, Sparkles
} from 'lucide-react';
import { motion } from 'motion/react';

interface RegistrationPageProps {
  onNavigate: (page: PageView) => void;
  onSuccess: (record: RegistrationRecord, savedToDb: boolean, dbError?: string) => void;
  meetings?: MeetingInfo[];
  initialSelectedMeeting?: MeetingInfo;
}

export const RegistrationPage: React.FC<RegistrationPageProps> = ({ 
  onNavigate, 
  onSuccess,
  meetings = [],
  initialSelectedMeeting
}) => {
  const currentMeetingList = meetings.length > 0 ? meetings : [upcomingMeeting];
  const [selectedMeetingId, setSelectedMeetingId] = useState<string>(
    initialSelectedMeeting?.id || currentMeetingList[0]?.id || 'tvk-meet-2026-01'
  );

  const activeMeeting = currentMeetingList.find(m => m.id === selectedMeetingId) || currentMeetingList[0] || upcomingMeeting;
  const capacityStats = getMeetingCapacityStats(activeMeeting);
  const isRegOpen = activeMeeting.registrationOpen !== false && !capacityStats.isFull;

  const [formData, setFormData] = useState<RegistrationFormData>({
    fullName: '',
    mobileNumber: '',
    email: '',
    age: '',
    gender: '',
    district: '',
    constituency: '',
    city: '',
    address: '',
    attendeeCount: 1,
    confirmed: false,
    selectedMeetingId: activeMeeting.id
  });

  const [errors, setErrors] = useState<FormValidationErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  // Field change handler
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
      if (errors.confirmed && checked) {
        setErrors(prev => ({ ...prev, confirmed: undefined }));
      }
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
      if (errors[name as keyof FormValidationErrors]) {
        setErrors(prev => ({ ...prev, [name]: undefined }));
      }
    }
  };

  // Form validation function
  const validateForm = (): boolean => {
    const newErrors: FormValidationErrors = {};

    if (!isRegOpen) {
      newErrors.selectedMeetingId = capacityStats.isFull 
        ? 'Registration is full for this meeting. Attendance capacity limit reached.'
        : 'Registration for this selected meeting is currently closed.';
      setErrors(newErrors);
      return false;
    }

    // 1. Full Name
    if (!formData.fullName || formData.fullName.trim().length < 2) {
      newErrors.fullName = 'Please enter your full name.';
    }

    // 2. Mobile Number (10 digits)
    const cleanMobile = formData.mobileNumber.replace(/\D/g, '');
    if (!formData.mobileNumber || cleanMobile.length !== 10) {
      newErrors.mobileNumber = 'Please enter a valid 10-digit mobile number.';
    }

    // 3. Email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email || !emailRegex.test(formData.email.trim())) {
      newErrors.email = 'Please enter a valid email address.';
    }

    // 4. Age validation
    const ageNum = parseInt(formData.age, 10);
    if (!formData.age || isNaN(ageNum) || ageNum < 18 || ageNum > 120) {
      newErrors.age = 'Please enter a valid age (18 or above).';
    }

    // 5. Gender
    if (!formData.gender) {
      newErrors.gender = 'Please select your gender.';
    }

    // 6. District
    if (!formData.district || formData.district.trim().length === 0) {
      newErrors.district = 'Please select or enter your district.';
    }

    // 7. Constituency
    if (!formData.constituency || formData.constituency.trim().length < 2) {
      newErrors.constituency = 'Please enter your assembly constituency.';
    }

    // 8. City / Town
    if (!formData.city || formData.city.trim().length < 2) {
      newErrors.city = 'Please enter your city / town.';
    }

    // 9. Address
    if (!formData.address || formData.address.trim().length < 5) {
      newErrors.address = 'Please enter your complete address.';
    }

    // 10. Number of Attendees
    if (!formData.attendeeCount || formData.attendeeCount < 1 || formData.attendeeCount > 10) {
      newErrors.attendeeCount = 'Please enter a valid number of attendees (1 to 10).';
    } else if (capacityStats.available > 0 && formData.attendeeCount > capacityStats.available) {
      newErrors.attendeeCount = `Only ${capacityStats.available} seat(s) remaining for this meeting.`;
    }

    // 11. Confirmation Checkbox
    if (!formData.confirmed) {
      newErrors.confirmed = 'Please confirm that the information provided is correct.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    if (!validateForm()) {
      const firstErrorField = document.querySelector('.form-error-field');
      if (firstErrorField) {
        firstErrorField.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await saveRegistration(formData, activeMeeting);
      if (!result.success && result.error) {
        setServerError(result.error);
        return;
      }
      onSuccess(result.registrationRecord, result.savedToFirestore, result.error);
    } catch (err: any) {
      console.error('Registration submit error:', err);
      setServerError('An unexpected error occurred while saving your registration. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-hidden bg-transparent text-[#ffe600] py-6 sm:py-10 md:py-14">
      <div className="w-full max-w-4xl mx-auto px-3.5 sm:px-6 lg:px-8">
        
        {/* Navigation Breadcrumb & Back */}
        <motion.div 
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
          className="mb-4 sm:mb-6 flex items-center justify-between gap-2"
        >
          <button
            id="reg-back-to-home-btn"
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-1.5 sm:gap-2 text-[#ffe600] hover:text-[#ffff00] font-bold text-xs sm:text-sm transition-colors py-2 px-3 sm:px-4 rounded-full bg-[#3d0404]/80 hover:bg-[#4a0606] border border-[#ffe600]/30 cursor-pointer min-h-[40px]"
          >
            <ArrowLeft className="w-4 h-4 text-[#ffe600]" />
            <span>Back to Home</span>
          </button>

          <span className="text-[11px] sm:text-xs font-black text-[#ffe600] bg-[#4a0606] px-3 py-1.5 rounded-full border border-[#ffe600]/40 shrink-0">
            TVK 2026 Official Pass
          </span>
        </motion.div>

        {/* Form Card Container */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-[#4a0606] rounded-3xl border-2 border-[#ffe600]/50 shadow-custom overflow-hidden"
        >
          
          {/* Card Top Banner */}
          <div className="bg-[#380404] p-4 sm:p-6 md:p-8 text-[#ffe600] border-b border-[#ffe600]/30">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#ffe600] text-[#420404] text-[10px] sm:text-xs font-black rounded-full tracking-wider uppercase mb-2">
                  <Sparkles className="w-3 h-3" />
                  Official Registration Form
                </span>
                <h1 className="text-xl xs:text-2xl sm:text-3xl font-black text-[#ffe600] break-words">
                  Meeting Registration
                </h1>
                <p className="text-xs sm:text-sm text-[#fff380] mt-1">
                  Fill in your details accurately to generate your official meeting entry pass.
                </p>
              </div>

              {/* Event quick summary pill */}
              <div className="bg-[#4a0606] border border-[#ffe600]/40 rounded-2xl p-3 text-xs space-y-0.5 text-[#fff380] shrink-0 shadow-xs">
                <p className="font-black text-[#ffe600] break-words">{activeMeeting.title}</p>
                <p className="text-[#ffe600] font-mono">{activeMeeting.date} • {activeMeeting.time}</p>
                <p className="text-[#fff380]/80 truncate max-w-[200px] xs:max-w-xs">{activeMeeting.venue}</p>
              </div>
            </div>

            {/* Meeting Selector if multiple meetings are available */}
            {currentMeetingList.length > 1 && (
              <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-[#ffe600]/20 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                <label className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#ffe600] shrink-0">
                  Select Meeting Event:
                </label>
                <select
                  value={selectedMeetingId}
                  onChange={(e) => {
                    setSelectedMeetingId(e.target.value);
                    setFormData(prev => ({ ...prev, selectedMeetingId: e.target.value }));
                  }}
                  className="w-full sm:w-auto min-h-[44px] px-3 py-2 bg-[#2e0303] border border-[#ffe600]/50 rounded-xl text-xs sm:text-sm text-[#ffff00] font-bold focus:outline-hidden focus:ring-2 focus:ring-[#ffe600]"
                >
                  {currentMeetingList.map(m => {
                    const mStats = getMeetingCapacityStats(m);
                    return (
                      <option key={m.id} value={m.id}>
                        {m.title} — {m.date} {m.registrationOpen === false ? '(Closed)' : mStats.isFull ? '(FULL - 0 seats)' : `(${mStats.available} seats left)`}
                      </option>
                    );
                  })}
                </select>
              </div>
            )}
          </div>

          {/* Registration Closed / Full Banner if applicable */}
          {!isRegOpen && (
            <div className="m-4 sm:m-6 p-4 rounded-2xl bg-red-950/90 border-2 border-red-500 text-white flex items-start gap-3 text-sm">
              <XCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-red-200">
                  {capacityStats.isFull ? 'Registration Full - Capacity Reached' : 'Registration Currently Closed'}
                </p>
                <p className="text-xs text-red-100 mt-0.5">
                  {capacityStats.isFull
                    ? `This meeting has reached its maximum attendance limit (${capacityStats.limit} attendees). No additional registrations can be accepted at this time.`
                    : `Registration for "${activeMeeting.title}" has been concluded by TVK administration. You can browse other upcoming events or return to home.`
                  }
                </p>
              </div>
            </div>
          )}

          {/* Error alert banner if any general failure */}
          {serverError && (
            <div className="m-4 sm:m-6 p-4 rounded-2xl bg-[#2e0303] border-2 border-[#ffe600] text-[#ffe600] flex items-start gap-3 text-sm">
              <AlertCircle className="w-5 h-5 text-[#ffe600] shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Submission Notice</p>
                <p className="text-[#fff380]">{serverError}</p>
              </div>
            </div>
          )}

          {/* Form Start */}
          <form onSubmit={handleSubmit} noValidate className="p-4 sm:p-8 lg:p-10 space-y-8">
            
            {/* Section 1: Personal Information */}
            <div className="space-y-5">
              <div className="border-b border-[#ffe600]/25 pb-3 flex items-center gap-2 text-[#ffe600]">
                <div className="w-6 h-6 rounded-full bg-[#ffe600] text-[#420404] font-black text-xs flex items-center justify-center">
                  1
                </div>
                <h2 className="text-base sm:text-lg font-black">Personal Information</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                
                {/* 1. Full Name */}
                <div className={`space-y-1.5 ${errors.fullName ? 'form-error-field' : ''}`}>
                  <label htmlFor="fullName" className="block text-sm font-bold text-[#ffe600]">
                    Full Name <span className="text-[#ffff00]">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#ffe600]">
                      <User className="w-4 h-4" />
                    </div>
                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      placeholder="e.g. K. Vijayaraghavan"
                      value={formData.fullName}
                      onChange={handleChange}
                      className={`w-full min-h-[48px] pl-10 pr-4 py-3 rounded-xl border ${
                        errors.fullName ? 'border-[#ffff00] bg-[#2e0303]' : 'border-[#ffe600]/40 bg-[#380404]'
                      } text-[#ffff00] placeholder-[#fff380]/40 focus:outline-hidden focus:ring-2 focus:ring-[#ffe600] focus:border-[#ffe600] text-base sm:text-sm font-medium transition-all`}
                    />
                  </div>
                  {errors.fullName && (
                    <p className="text-xs text-[#ffff00] font-bold mt-1 flex items-center gap-1">
                      <span>•</span> {errors.fullName}
                    </p>
                  )}
                </div>

                {/* 2. Mobile Number */}
                <div className={`space-y-1.5 ${errors.mobileNumber ? 'form-error-field' : ''}`}>
                  <label htmlFor="mobileNumber" className="block text-sm font-bold text-[#ffe600]">
                    Mobile Number <span className="text-[#ffff00]">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#ffe600]">
                      <Phone className="w-4 h-4" />
                    </div>
                    <input
                      id="mobileNumber"
                      name="mobileNumber"
                      type="tel"
                      maxLength={10}
                      placeholder="10-digit mobile number"
                      value={formData.mobileNumber}
                      onChange={handleChange}
                      className={`w-full min-h-[48px] pl-10 pr-4 py-3 rounded-xl border ${
                        errors.mobileNumber ? 'border-[#ffff00] bg-[#2e0303]' : 'border-[#ffe600]/40 bg-[#380404]'
                      } text-[#ffff00] placeholder-[#fff380]/40 focus:outline-hidden focus:ring-2 focus:ring-[#ffe600] focus:border-[#ffe600] text-base sm:text-sm font-medium transition-all`}
                    />
                  </div>
                  {errors.mobileNumber && (
                    <p className="text-xs text-[#ffff00] font-bold mt-1 flex items-center gap-1">
                      <span>•</span> {errors.mobileNumber}
                    </p>
                  )}
                </div>

                {/* 3. Email */}
                <div className={`space-y-1.5 ${errors.email ? 'form-error-field' : ''}`}>
                  <label htmlFor="email" className="block text-sm font-bold text-[#ffe600]">
                    Email Address <span className="text-[#ffff00]">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#ffe600]">
                      <Mail className="w-4 h-4" />
                    </div>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="your.email@example.com"
                      value={formData.email}
                      onChange={handleChange}
                      className={`w-full min-h-[48px] pl-10 pr-4 py-3 rounded-xl border ${
                        errors.email ? 'border-[#ffff00] bg-[#2e0303]' : 'border-[#ffe600]/40 bg-[#380404]'
                      } text-[#ffff00] placeholder-[#fff380]/40 focus:outline-hidden focus:ring-2 focus:ring-[#ffe600] focus:border-[#ffe600] text-base sm:text-sm font-medium transition-all`}
                    />
                  </div>
                  {errors.email && (
                    <p className="text-xs text-[#ffff00] font-bold mt-1 flex items-center gap-1">
                      <span>•</span> {errors.email}
                    </p>
                  )}
                </div>

                {/* 4. Age & Gender in one grid row */}
                <div className="grid grid-cols-2 gap-3">
                  
                  {/* Age */}
                  <div className={`space-y-1.5 ${errors.age ? 'form-error-field' : ''}`}>
                    <label htmlFor="age" className="block text-sm font-bold text-[#ffe600]">
                      Age <span className="text-[#ffff00]">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#ffe600]">
                        <Hash className="w-4 h-4" />
                      </div>
                      <input
                        id="age"
                        name="age"
                        type="number"
                        min="18"
                        max="120"
                        placeholder="18+"
                        value={formData.age}
                        onChange={handleChange}
                        className={`w-full min-h-[48px] pl-8 pr-2 py-3 rounded-xl border ${
                          errors.age ? 'border-[#ffff00] bg-[#2e0303]' : 'border-[#ffe600]/40 bg-[#380404]'
                        } text-[#ffff00] placeholder-[#fff380]/40 focus:outline-hidden focus:ring-2 focus:ring-[#ffe600] focus:border-[#ffe600] text-base sm:text-sm font-medium transition-all`}
                      />
                    </div>
                    {errors.age && (
                      <p className="text-xs text-[#ffff00] font-bold mt-1">
                        {errors.age}
                      </p>
                    )}
                  </div>

                  {/* Gender */}
                  <div className={`space-y-1.5 ${errors.gender ? 'form-error-field' : ''}`}>
                    <label htmlFor="gender" className="block text-sm font-bold text-[#ffe600]">
                      Gender <span className="text-[#ffff00]">*</span>
                    </label>
                    <select
                      id="gender"
                      name="gender"
                      value={formData.gender}
                      onChange={handleChange}
                      className={`w-full min-h-[48px] px-3 py-3 rounded-xl border ${
                        errors.gender ? 'border-[#ffff00] bg-[#2e0303]' : 'border-[#ffe600]/40 bg-[#380404]'
                      } text-[#ffff00] focus:outline-hidden focus:ring-2 focus:ring-[#ffe600] focus:border-[#ffe600] text-base sm:text-sm font-medium transition-all`}
                    >
                      <option value="" className="bg-[#380404] text-[#ffff00]">Select</option>
                      {genderOptions.map(g => (
                        <option key={g.value} value={g.value} className="bg-[#380404] text-[#ffff00]">{g.label}</option>
                      ))}
                    </select>
                    {errors.gender && (
                      <p className="text-xs text-[#ffff00] font-bold mt-1">
                        {errors.gender}
                      </p>
                    )}
                  </div>

                </div>

              </div>
            </div>

            {/* Section 2: Location & Constituency Information */}
            <div className="space-y-5">
              <div className="border-b border-[#ffe600]/25 pb-3 flex items-center gap-2 text-[#ffe600]">
                <div className="w-6 h-6 rounded-full bg-[#ffe600] text-[#420404] font-black text-xs flex items-center justify-center">
                  2
                </div>
                <h2 className="text-base sm:text-lg font-black">Location & Constituency Details</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                
                {/* 6. District */}
                <div className={`space-y-1.5 ${errors.district ? 'form-error-field' : ''}`}>
                  <label htmlFor="district" className="block text-sm font-bold text-[#ffe600]">
                    District <span className="text-[#ffff00]">*</span>
                  </label>
                  <div className="relative">
                    <select
                      id="district"
                      name="district"
                      value={formData.district}
                      onChange={handleChange}
                      className={`w-full min-h-[48px] px-4 py-3 rounded-xl border ${
                        errors.district ? 'border-[#ffff00] bg-[#2e0303]' : 'border-[#ffe600]/40 bg-[#380404]'
                      } text-[#ffff00] focus:outline-hidden focus:ring-2 focus:ring-[#ffe600] focus:border-[#ffe600] text-base sm:text-sm font-medium transition-all`}
                    >
                      <option value="" className="bg-[#380404] text-[#ffff00]">-- Select Your District --</option>
                      {districtsList.map(dist => (
                        <option key={dist} value={dist} className="bg-[#380404] text-[#ffff00]">{dist}</option>
                      ))}
                    </select>
                  </div>
                  {errors.district && (
                    <p className="text-xs text-[#ffff00] font-bold mt-1 flex items-center gap-1">
                      <span>•</span> {errors.district}
                    </p>
                  )}
                </div>

                {/* 7. Constituency */}
                <div className={`space-y-1.5 ${errors.constituency ? 'form-error-field' : ''}`}>
                  <label htmlFor="constituency" className="block text-sm font-bold text-[#ffe600]">
                    Constituency (தொகுதி) <span className="text-[#ffff00]">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#ffe600]">
                      <Building2 className="w-4 h-4" />
                    </div>
                    <input
                      id="constituency"
                      name="constituency"
                      type="text"
                      placeholder="e.g. Vikravandi / Mylapore / Madurai Central"
                      value={formData.constituency}
                      onChange={handleChange}
                      className={`w-full min-h-[48px] pl-10 pr-4 py-3 rounded-xl border ${
                        errors.constituency ? 'border-[#ffff00] bg-[#2e0303]' : 'border-[#ffe600]/40 bg-[#380404]'
                      } text-[#ffff00] placeholder-[#fff380]/40 focus:outline-hidden focus:ring-2 focus:ring-[#ffe600] focus:border-[#ffe600] text-base sm:text-sm font-medium transition-all`}
                    />
                  </div>
                  {errors.constituency && (
                    <p className="text-xs text-[#ffff00] font-bold mt-1 flex items-center gap-1">
                      <span>•</span> {errors.constituency}
                    </p>
                  )}
                </div>

                {/* 8. City / Town */}
                <div className={`space-y-1.5 ${errors.city ? 'form-error-field' : ''}`}>
                  <label htmlFor="city" className="block text-sm font-bold text-[#ffe600]">
                    City / Town <span className="text-[#ffff00]">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#ffe600]">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <input
                      id="city"
                      name="city"
                      type="text"
                      placeholder="e.g. Viluppuram / Chennai / Trichy"
                      value={formData.city}
                      onChange={handleChange}
                      className={`w-full min-h-[48px] pl-10 pr-4 py-3 rounded-xl border ${
                        errors.city ? 'border-[#ffff00] bg-[#2e0303]' : 'border-[#ffe600]/40 bg-[#380404]'
                      } text-[#ffff00] placeholder-[#fff380]/40 focus:outline-hidden focus:ring-2 focus:ring-[#ffe600] focus:border-[#ffe600] text-base sm:text-sm font-medium transition-all`}
                    />
                  </div>
                  {errors.city && (
                    <p className="text-xs text-[#ffff00] font-bold mt-1 flex items-center gap-1">
                      <span>•</span> {errors.city}
                    </p>
                  )}
                </div>

                {/* 10. Number of Attendees */}
                <div className={`space-y-1.5 ${errors.attendeeCount ? 'form-error-field' : ''}`}>
                  <label htmlFor="attendeeCount" className="block text-sm font-bold text-[#ffe600]">
                    Number of Attendees <span className="text-[#ffff00]">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#ffe600]">
                      <Users className="w-4 h-4" />
                    </div>
                    <input
                      id="attendeeCount"
                      name="attendeeCount"
                      type="number"
                      min="1"
                      max="10"
                      value={formData.attendeeCount}
                      onChange={handleChange}
                      className={`w-full min-h-[48px] pl-10 pr-4 py-3 rounded-xl border ${
                        errors.attendeeCount ? 'border-[#ffff00] bg-[#2e0303]' : 'border-[#ffe600]/40 bg-[#380404]'
                      } text-[#ffff00] focus:outline-hidden focus:ring-2 focus:ring-[#ffe600] focus:border-[#ffe600] text-base sm:text-sm font-medium transition-all`}
                    />
                  </div>
                  <p className="text-[11px] text-[#fff380]/80">Including yourself (Max 10 passes per registration)</p>
                  {errors.attendeeCount && (
                    <p className="text-xs text-[#ffff00] font-bold mt-1 flex items-center gap-1">
                      <span>•</span> {errors.attendeeCount}
                    </p>
                  )}
                </div>

              </div>

              {/* 9. Complete Address */}
              <div className={`space-y-1.5 ${errors.address ? 'form-error-field' : ''}`}>
                <label htmlFor="address" className="block text-sm font-bold text-[#ffe600]">
                  Residential Address <span className="text-[#ffff00]">*</span>
                </label>
                <div className="relative">
                  <textarea
                    id="address"
                    name="address"
                    rows={3}
                    placeholder="House / Door No., Street Name, Landmark, PIN code"
                    value={formData.address}
                    onChange={handleChange}
                    className={`w-full p-3.5 rounded-xl border ${
                      errors.address ? 'border-[#ffff00] bg-[#2e0303]' : 'border-[#ffe600]/40 bg-[#380404]'
                    } text-[#ffff00] placeholder-[#fff380]/40 focus:outline-hidden focus:ring-2 focus:ring-[#ffe600] focus:border-[#ffe600] text-base sm:text-sm font-medium transition-all`}
                  />
                </div>
                {errors.address && (
                  <p className="text-xs text-[#ffff00] font-bold mt-1 flex items-center gap-1">
                    <span>•</span> {errors.address}
                  </p>
                )}
              </div>

            </div>

            {/* Section 3: Declaration Checkbox */}
            <div className="p-4 sm:p-5 rounded-2xl bg-[#380404] border border-[#ffe600]/40 space-y-3">
              <div className={`flex items-start gap-3 ${errors.confirmed ? 'form-error-field' : ''}`}>
                <input
                  id="confirmed"
                  name="confirmed"
                  type="checkbox"
                  checked={formData.confirmed}
                  onChange={handleChange}
                  className="w-5 h-5 mt-0.5 rounded-md text-[#ffe600] border-[#ffe600] focus:ring-[#ffe600] cursor-pointer accent-[#ffe600]"
                />
                <label htmlFor="confirmed" className="text-xs sm:text-sm font-bold text-[#ffe600] cursor-pointer select-none">
                  I confirm that all details provided are accurate and authorize TVK to generate my verified entry badge.
                </label>
              </div>
              {errors.confirmed && (
                <p className="text-xs text-[#ffff00] font-bold ml-8">
                  {errors.confirmed}
                </p>
              )}
              <p className="text-[11px] sm:text-xs text-[#fff380]/80 ml-8">
                By submitting, you agree to receive digital meeting pass details and event administrative notifications.
              </p>
            </div>

            {/* Submit Button */}
            <div className="pt-2 flex flex-col sm:flex-row items-center gap-3 sm:gap-4">
              <button
                id="submit-registration-btn"
                type="submit"
                disabled={isSubmitting || !isRegOpen}
                className="w-full sm:flex-1 min-h-[50px] py-3.5 px-8 bg-gradient-to-r from-[#ffe600] via-[#ffd700] to-[#ffec3d] hover:from-[#ffff20] hover:to-[#ffd700] active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed text-[#420404] font-black text-sm sm:text-base rounded-full shadow-[0_4px_18px_rgba(255,230,0,0.35)] hover:shadow-[0_6px_26px_rgba(255,230,0,0.55)] transition-all flex items-center justify-center gap-3 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin text-[#420404]" />
                    <span>Processing Registration...</span>
                  </>
                ) : !isRegOpen ? (
                  <span>{capacityStats.isFull ? 'Registration Full' : 'Registration Closed'}</span>
                ) : (
                  <>
                    <ShieldCheck className="w-5 h-5 text-[#420404]" />
                    <span>Submit & Generate Pass</span>
                  </>
                )}
              </button>

              <button
                id="cancel-registration-btn"
                type="button"
                onClick={() => onNavigate('home')}
                className="w-full sm:w-auto min-h-[50px] py-3.5 px-6 bg-[#380404] hover:bg-[#2e0303] text-[#ffe600] font-bold text-sm rounded-full border border-[#ffe600]/40 transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>

          </form>

        </motion.div>

      </div>
    </div>
  );
};
