import React, { useState, useEffect } from 'react';
import { MeetingInfo } from '../../types';
import { CreateMeetingInput } from '../../services/meetingService';
import { 
  X, Calendar, Clock, MapPin, Building, FileText, 
  CheckCircle2, XCircle, AlertCircle, Loader2, Plus, Trash2, Users 
} from 'lucide-react';

interface MeetingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: CreateMeetingInput, meetingId?: string) => Promise<boolean>;
  initialData?: MeetingInfo | null;
}

export const MeetingModal: React.FC<MeetingModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData
}) => {
  const isEditing = !!initialData;
  const currentRegistered = initialData?.registeredCount || 0;

  const [formData, setFormData] = useState<CreateMeetingInput>({
    title: '',
    subtitle: '',
    description: '',
    date: '',
    time: '',
    venue: '',
    location: '',
    attendanceLimit: 500,
    registrationOpen: true,
    guidelines: []
  });

  const [guidelinesText, setGuidelinesText] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Time presets helper for easy 1-click selection
  const timePresets = [
    '10:00 AM',
    '11:30 AM',
    '02:00 PM',
    '04:00 PM',
    '05:30 PM',
    '04:00 PM - 08:00 PM IST'
  ];

  // Capacity limit presets
  const capacityPresets = [100, 250, 500, 1000, 2500, 5000];

  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title || '',
        subtitle: initialData.subtitle || '',
        description: initialData.description || '',
        date: initialData.date || '',
        time: initialData.time || '',
        venue: initialData.venue || '',
        location: initialData.location || '',
        attendanceLimit: Number(initialData.attendanceLimit) || 500,
        registrationOpen: initialData.registrationOpen !== false,
        guidelines: initialData.guidelines || []
      });
      setGuidelinesText((initialData.guidelines || []).join('\n'));
    } else {
      setFormData({
        title: '',
        subtitle: '',
        description: '',
        date: '',
        time: '10:00 AM',
        venue: '',
        location: 'Chennai, Tamil Nadu',
        attendanceLimit: 500,
        registrationOpen: true,
        guidelines: [
          'Please bring a valid Government Photo ID along with your Registration ID.',
          'Digital confirmation pass will be verified at the registration counter.'
        ]
      });
      setGuidelinesText(
        'Please bring a valid Government Photo ID along with your Registration ID.\nDigital confirmation pass will be verified at the registration counter.'
      );
    }
    setError(null);
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!formData.title.trim()) {
      setError('Please provide a meeting title.');
      return;
    }
    if (!formData.date.trim()) {
      setError('Please provide a meeting date.');
      return;
    }
    if (!formData.time.trim()) {
      setError('Please provide a meeting time.');
      return;
    }
    if (!formData.venue.trim()) {
      setError('Please provide a meeting venue.');
      return;
    }
    if (!formData.location.trim()) {
      setError('Please provide a location.');
      return;
    }

    const limitNum = Number(formData.attendanceLimit);
    if (isNaN(limitNum) || limitNum <= 0) {
      setError('Please provide a valid attendance limit (greater than 0).');
      return;
    }

    if (isEditing && limitNum < currentRegistered) {
      setError(
        `Attendance limit (${limitNum}) cannot be lower than the currently registered attendees count (${currentRegistered}).`
      );
      return;
    }

    const parsedGuidelines = guidelinesText
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0);

    setLoading(true);
    try {
      const payload: CreateMeetingInput = {
        ...formData,
        attendanceLimit: limitNum,
        guidelines: parsedGuidelines
      };
      const success = await onSave(payload, initialData?.id);
      if (success) {
        onClose();
      }
    } catch (err: any) {
      setError('Unable to update the meeting. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative bg-[#4a0606] text-[#ffe600] rounded-2xl max-w-2xl w-full border-2 border-[#ffe600] shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
        
        {/* Modal Header */}
        <div className="bg-[#380404] p-5 sm:p-6 border-b border-[#ffe600]/30 flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-[#ffe600]">
              {isEditing ? 'Edit Meeting Details' : 'Add New Meeting'}
            </h2>
            <p className="text-xs text-[#fff380] mt-0.5">
              {isEditing ? 'Update meeting schedule, venue, date, and registration state.' : 'Create a new meeting event for attendees to register.'}
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-[#ffe600] hover:text-[#ffff00] hover:bg-[#4a0606] transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Error alert */}
        {error && (
          <div className="m-5 p-3.5 rounded-xl bg-[#2e0303] border border-[#ffff00] text-sm text-[#ffff00] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          
          {/* Title */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#ffe600]">
              Meeting Title <span className="text-[#ffff00]">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. TVK State Level General Meeting"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-[#ffe600]/40 bg-[#380404] text-[#ffff00] placeholder-[#fff380]/40 focus:outline-hidden focus:ring-2 focus:ring-[#ffe600] text-sm font-medium"
            />
          </div>

          {/* Subtitle */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#ffe600]">
              Subtitle / Assembly Tagline
            </label>
            <input
              type="text"
              placeholder="e.g. Grand Executive & Members Assembly 2026"
              value={formData.subtitle || ''}
              onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-[#ffe600]/40 bg-[#380404] text-[#ffff00] placeholder-[#fff380]/40 focus:outline-hidden focus:ring-2 focus:ring-[#ffe600] text-sm font-medium"
            />
          </div>

          {/* Date & Time Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Date */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#ffe600]">
                Meeting Date <span className="text-[#ffff00]">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#ffe600]">
                  <Calendar className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sunday, October 25, 2026"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#ffe600]/40 bg-[#380404] text-[#ffff00] placeholder-[#fff380]/40 focus:outline-hidden focus:ring-2 focus:ring-[#ffe600] text-sm font-medium"
                />
              </div>
            </div>

            {/* Time */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#ffe600]">
                Meeting Time <span className="text-[#ffff00]">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#ffe600]">
                  <Clock className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  placeholder="e.g. 10:00 AM or 02:00 PM"
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#ffe600]/40 bg-[#380404] text-[#ffff00] placeholder-[#fff380]/40 focus:outline-hidden focus:ring-2 focus:ring-[#ffe600] text-sm font-medium"
                />
              </div>
              
              {/* Quick Time Preset Buttons */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {timePresets.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setFormData({ ...formData, time: preset })}
                    className={`text-[11px] px-2 py-0.5 rounded-md border font-bold cursor-pointer transition-colors ${
                      formData.time === preset
                        ? 'bg-[#ffe600] text-[#420404] border-[#ffe600]'
                        : 'bg-[#380404] text-[#fff380] border-[#ffe600]/30 hover:bg-[#ffe600]/20'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* Venue & Location Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Venue */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#ffe600]">
                Official Venue <span className="text-[#ffff00]">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#ffe600]">
                  <Building className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  placeholder="e.g. TVK State Conference Grounds"
                  value={formData.venue}
                  onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#ffe600]/40 bg-[#380404] text-[#ffff00] placeholder-[#fff380]/40 focus:outline-hidden focus:ring-2 focus:ring-[#ffe600] text-sm font-medium"
                />
              </div>
            </div>

            {/* Location */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#ffe600]">
                Location & City <span className="text-[#ffff00]">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#ffe600]">
                  <MapPin className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  placeholder="e.g. Vikravandi, Viluppuram District, Tamil Nadu"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#ffe600]/40 bg-[#380404] text-[#ffff00] placeholder-[#fff380]/40 focus:outline-hidden focus:ring-2 focus:ring-[#ffe600] text-sm font-medium"
                />
              </div>
            </div>

          </div>

          {/* Attendance Capacity & Limit Section */}
          <div className="p-4 rounded-xl bg-[#340303] border-2 border-[#ffe600]/40 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#ffe600] flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#ffe600]" />
                <span>Attendance Limit / Seating Capacity <span className="text-[#ffff00]">*</span></span>
              </label>
              
              {isEditing && (
                <div className="text-xs font-bold text-[#fff8cc]">
                  Currently Registered: <span className="text-[#ffff00] font-black">{currentRegistered}</span>
                  {' • '}
                  Remaining: <span className={`font-black ${
                    Math.max(0, Number(formData.attendanceLimit || 0) - currentRegistered) === 0 ? 'text-red-400' : 'text-emerald-400'
                  }`}>
                    {Math.max(0, Number(formData.attendanceLimit || 0) - currentRegistered)} seats
                  </span>
                </div>
              )}
            </div>

            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#ffe600]">
                <Users className="w-4 h-4" />
              </div>
              <input
                type="number"
                min={isEditing ? currentRegistered : 1}
                required
                placeholder="e.g. 500"
                value={formData.attendanceLimit || ''}
                onChange={(e) => setFormData({ ...formData, attendanceLimit: parseInt(e.target.value, 10) || 0 })}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#ffe600]/40 bg-[#380404] text-[#ffff00] placeholder-[#fff380]/40 focus:outline-hidden focus:ring-2 focus:ring-[#ffe600] text-sm font-bold"
              />
            </div>

            {/* Quick capacity preset buttons */}
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <span className="text-[11px] text-[#fff8cc]/70 font-medium mr-1">Quick Presets:</span>
              {capacityPresets.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  disabled={isEditing && preset < currentRegistered}
                  onClick={() => setFormData({ ...formData, attendanceLimit: preset })}
                  className={`text-[11px] px-2.5 py-1 rounded-md border font-bold cursor-pointer transition-colors ${
                    formData.attendanceLimit === preset
                      ? 'bg-[#ffe600] text-[#420404] border-[#ffe600]'
                      : isEditing && preset < currentRegistered
                      ? 'bg-[#2a0202] text-gray-500 border-gray-700 opacity-50 cursor-not-allowed'
                      : 'bg-[#380404] text-[#fff380] border-[#ffe600]/30 hover:bg-[#ffe600]/20'
                  }`}
                >
                  {preset} seats
                </button>
              ))}
            </div>

            <p className="text-[11px] text-[#fff8cc]/75 leading-relaxed">
              * Sets the maximum attendance threshold. Once the registered attendee count reaches this limit, public registrations will be automatically disabled.
            </p>
          </div>

          {/* Registration Status Toggle */}
          <div className="p-4 rounded-xl bg-[#380404] border border-[#ffe600]/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <span className="block text-sm font-bold text-[#ffe600]">Registration Status</span>
              <p className="text-xs text-[#fff380]">
                {formData.registrationOpen 
                  ? 'Registration is currently open on public website.' 
                  : 'Registration is closed. Attendees will see "Registration Closed".'}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, registrationOpen: true })}
                className={`px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                  formData.registrationOpen
                    ? 'bg-green-600 text-white shadow-xs'
                    : 'bg-[#2e0303] text-gray-300 border border-gray-600'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Open</span>
              </button>

              <button
                type="button"
                onClick={() => setFormData({ ...formData, registrationOpen: false })}
                className={`px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                  !formData.registrationOpen
                    ? 'bg-red-600 text-white shadow-xs'
                    : 'bg-[#2e0303] text-gray-300 border border-gray-600'
                }`}
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>Closed</span>
              </button>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#ffe600]">
              Description
            </label>
            <textarea
              rows={3}
              placeholder="Details about the upcoming meeting, agenda highlights, or special announcements."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full p-3 rounded-xl border border-[#ffe600]/40 bg-[#380404] text-[#ffff00] placeholder-[#fff380]/40 focus:outline-hidden focus:ring-2 focus:ring-[#ffe600] text-sm font-medium"
            />
          </div>

          {/* Guidelines */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#ffe600]">
              Attendee Guidelines (One instruction per line)
            </label>
            <textarea
              rows={3}
              placeholder="e.g. Bring government ID&#10;Doors open at 8:30 AM"
              value={guidelinesText}
              onChange={(e) => setGuidelinesText(e.target.value)}
              className="w-full p-3 rounded-xl border border-[#ffe600]/40 bg-[#380404] text-[#ffff00] placeholder-[#fff380]/40 focus:outline-hidden focus:ring-2 focus:ring-[#ffe600] text-sm font-medium font-mono"
            />
          </div>

          {/* Action Buttons */}
          <div className="pt-3 border-t border-[#ffe600]/30 flex flex-col sm:flex-row items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="w-full sm:w-auto px-5 py-2.5 rounded-full bg-[#380404] hover:bg-[#2e0303] text-sm font-bold text-[#ffe600] border border-[#ffe600]/40 transition-colors cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto px-7 py-2.5 rounded-full bg-[#ffe600] hover:bg-[#ffff00] active:bg-[#ffd000] text-[#420404] font-black text-sm shadow-md hover:scale-102 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#420404]" />
                  <span>Saving to Firestore...</span>
                </>
              ) : (
                <span>{isEditing ? 'Update Meeting' : 'Save Meeting'}</span>
              )}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
