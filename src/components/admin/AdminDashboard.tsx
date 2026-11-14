import React, { useState } from 'react';
import { MeetingInfo, RegistrationRecord, AdminTab, PageView } from '../../types';
import { AdminUser, logoutAdmin } from '../../services/authService';
import { 
  LayoutDashboard, Calendar, Users, LogOut, Plus, 
  Clock, MapPin, Building, ShieldCheck, ArrowUpRight, 
  CheckCircle2, Sparkles, ExternalLink, RefreshCw, AlertTriangle, Copy, Check 
} from 'lucide-react';
import { MeetingManagement } from './MeetingManagement';
import { RegistrationsManagement } from './RegistrationsManagement';
import { ToastNotification, ToastMessage } from './ToastNotification';
import { getMeetingCapacityStats } from '../../utils/capacityUtils';
import { firebaseConfig } from '../../firebase/config';

const RECOMMENDED_FIRESTORE_RULES = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isAuthenticated() {
      return request.auth != null;
    }
    function isAdmin() {
      return isAuthenticated();
    }
    match /meetings/{meetingId} {
      allow read: if true;
      allow create, delete: if isAdmin();
      allow update: if isAdmin() || (
        request.resource.data.diff(resource.data).affectedKeys().hasOnly(['registeredCount', 'updatedAt'])
        && request.resource.data.registeredCount is number
        && (!('attendanceLimit' in resource.data) || request.resource.data.registeredCount <= resource.data.attendanceLimit)
      );
    }
    match /registrations/{registrationId} {
      allow create: if request.resource.data.fullName is string
                    && request.resource.data.fullName.size() > 0
                    && request.resource.data.fullName.size() <= 150
                    && request.resource.data.mobileNumber is string
                    && request.resource.data.mobileNumber.size() > 0
                    && request.resource.data.mobileNumber.size() <= 30
                    && request.resource.data.email is string
                    && request.resource.data.email.size() > 0
                    && request.resource.data.email.size() <= 150
                    && request.resource.data.attendeeCount is number
                    && request.resource.data.attendeeCount >= 1
                    && request.resource.data.attendeeCount <= 10;
      allow read, update, delete: if isAdmin();
    }
    match /admins/{adminId} {
      allow read, write: if isAuthenticated() && request.auth.uid == adminId;
    }
  }
}`;

interface AdminDashboardProps {
  adminUser: AdminUser;
  meetings: MeetingInfo[];
  registrations: RegistrationRecord[];
  firestorePermissionError?: boolean;
  onRetrySync?: () => void;
  onLogout: () => void;
  onNavigatePublic: (page: PageView) => void;
  onSelectMeetingForPublicView: (meeting: MeetingInfo) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  adminUser,
  meetings,
  registrations,
  firestorePermissionError = false,
  onRetrySync,
  onLogout,
  onNavigatePublic,
  onSelectMeetingForPublicView
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [selectedMeetingFilter, setSelectedMeetingFilter] = useState<string>('all');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [copiedRules, setCopiedRules] = useState(false);

  const handleCopyRules = async () => {
    try {
      await navigator.clipboard.writeText(RECOMMENDED_FIRESTORE_RULES);
      setCopiedRules(true);
      addToast('success', 'Firestore rules copied to clipboard.');
      setTimeout(() => setCopiedRules(false), 3000);
    } catch {
      addToast('error', 'Could not copy to clipboard.');
    }
  };

  const addToast = (type: 'success' | 'error' | 'info', message: string) => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, type, message }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Primary active upcoming meeting
  const currentMeeting = meetings[0] || null;

  // Stats calculation
  const totalRegistrationsCount = registrations.length;
  const totalAttendeesSum = registrations.reduce((acc, r) => acc + (Number(r.attendeeCount) || 1), 0);
  const activeMeetingsCount = meetings.filter(m => m.registrationOpen).length;

  const handleLogoutClick = async () => {
    await logoutAdmin();
    onLogout();
  };

  const handleSelectMeetingForRegistrations = (meetingId: string) => {
    setSelectedMeetingFilter(meetingId);
    setActiveTab('registrations');
  };

  return (
    <div className="min-h-screen bg-[#6b0c0c] text-[#ffe600] flex flex-col">
      
      {/* Toast Notifications Overlay */}
      <ToastNotification toasts={toasts} onDismiss={removeToast} />

      {/* Admin Top Navbar */}
      <header className="sticky top-0 z-40 bg-[#4a0606] border-b-2 border-[#ffe600]/40 shadow-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Brand Logo & Portal Tag */}
          <div className="flex items-center gap-3">
            <img 
              src="/images/tvk-logo.png" 
              alt="TVK Official Logo" 
              className="w-12 h-12 object-contain shrink-0 drop-shadow-sm"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-black text-[#ffe600] tracking-wider">TVK</span>
                <span className="text-xs font-black uppercase px-2 py-0.5 rounded-md bg-[#ffe600] text-[#420404]">
                  Admin Portal
                </span>
              </div>
              <p className="text-[11px] text-[#fff380]/80">
                Logged in as: <strong className="text-[#ffff00]">{adminUser.email || 'Administrator'}</strong>
              </p>
            </div>
          </div>

          {/* Quick Actions & Logout */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigatePublic('home')}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#380404] hover:bg-[#2e0303] text-xs font-bold text-[#ffe600] border border-[#ffe600]/40 transition-colors cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Public Website</span>
            </button>

            <button
              id="admin-logout-btn"
              onClick={handleLogoutClick}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-red-950/80 hover:bg-red-900 text-xs font-black text-red-200 border border-red-500/40 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>

        </div>

        {/* Navigation Tabs Bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-2 overflow-x-auto py-2 border-t border-[#ffe600]/20">
          
          <button
            id="tab-dashboard"
            onClick={() => setActiveTab('dashboard')}
            className={`px-5 py-2 rounded-xl text-xs sm:text-sm font-black flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'dashboard'
                ? 'bg-[#ffe600] text-[#420404] shadow-custom'
                : 'text-[#fff380] hover:bg-[#380404] hover:text-[#ffff00]'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Dashboard</span>
          </button>

          <button
            id="tab-meetings"
            onClick={() => setActiveTab('meetings')}
            className={`px-5 py-2 rounded-xl text-xs sm:text-sm font-black flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'meetings'
                ? 'bg-[#ffe600] text-[#420404] shadow-custom'
                : 'text-[#fff380] hover:bg-[#380404] hover:text-[#ffff00]'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Meeting Management</span>
            <span className="px-2 py-0.5 text-[10px] rounded-full bg-[#380404] text-[#ffe600] border border-[#ffe600]/40">
              {meetings.length}
            </span>
          </button>

          <button
            id="tab-registrations"
            onClick={() => setActiveTab('registrations')}
            className={`px-5 py-2 rounded-xl text-xs sm:text-sm font-black flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'registrations'
                ? 'bg-[#ffe600] text-[#420404] shadow-custom'
                : 'text-[#fff380] hover:bg-[#380404] hover:text-[#ffff00]'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Registrations</span>
            <span className="px-2 py-0.5 text-[10px] rounded-full bg-[#380404] text-[#ffe600] border border-[#ffe600]/40">
              {registrations.length}
            </span>
          </button>

        </div>
      </header>

      {/* Main Admin Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {firestorePermissionError && (
          <div className="mb-6 bg-[#2e0303] border-2 border-[#ffff00] rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-6 h-6 text-[#ffff00] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h2 className="text-base sm:text-lg font-black text-[#ffff00]">
                    Publish Firestore Rules on Firebase Project "{firebaseConfig.projectId}"
                  </h2>
                  <p className="text-xs sm:text-sm text-[#fff380] leading-relaxed">
                    Firebase returned <code className="px-1.5 py-0.5 rounded bg-[#4a0606] text-[#ffff00]">Missing or insufficient permissions</code> because the live Firestore Rules in your external Firebase Console (<code className="px-1.5 py-0.5 rounded bg-[#4a0606] text-[#ffff00]">{firebaseConfig.projectId}</code>) are blocking reads. Copy the rules below, paste them into{' '}
                    <a
                      href={`https://console.firebase.google.com/project/${firebaseConfig.projectId}/firestore/rules`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline font-bold text-[#ffff00] hover:text-white"
                    >
                      Firebase Console &rarr; Firestore Rules
                    </a>
                    , click <strong>Publish</strong>, then click <strong>Retry Sync</strong>.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopyRules}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-[#ffe600] hover:bg-[#ffff00] text-[#420404] font-black text-xs cursor-pointer transition-colors"
                >
                  {copiedRules ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedRules ? 'Rules Copied' : 'Copy Firestore Rules'}</span>
                </button>
                {onRetrySync && (
                  <button
                    type="button"
                    onClick={onRetrySync}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-[#4a0606] hover:bg-[#380404] text-[#ffe600] border border-[#ffe600]/60 font-black text-xs cursor-pointer transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Retry Sync</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
        
        {/* DASHBOARD TAB */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8 animate-in fade-in duration-200">
            
            {/* Welcome Banner */}
            <div className="bg-[#4a0606] p-6 sm:p-8 rounded-2xl border-2 border-[#ffe600]/50 shadow-custom flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#380404] border border-[#ffe600]/30 text-xs font-bold text-[#ffe600]">
                  <Sparkles className="w-3.5 h-3.5 text-[#ffff00]" />
                  <span>Real-Time Firebase Firestore Synchronization</span>
                </div>
                <h1 className="text-2xl sm:text-4xl font-black text-[#ffe600] tracking-tight">
                  Welcome to TVK Admin Control
                </h1>
                <p className="text-sm sm:text-base text-[#fff380] max-w-2xl">
                  Manage all upcoming TVK state assemblies, update meeting dates and times, monitor attendee registrations, and configure public registration badges.
                </p>
              </div>

              {/* Quick Action Group */}
              <div className="flex flex-col sm:flex-row gap-3 shrink-0">
                <button
                  onClick={() => setActiveTab('meetings')}
                  className="px-6 py-3 bg-[#ffe600] hover:bg-[#ffff00] active:bg-[#ffd000] text-[#420404] font-black text-sm rounded-full shadow-custom hover:scale-102 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Calendar className="w-4 h-4 text-[#420404]" />
                  <span>Manage Meetings</span>
                </button>

                <button
                  onClick={() => setActiveTab('registrations')}
                  className="px-6 py-3 bg-[#380404] hover:bg-[#2e0303] text-[#ffe600] font-black text-sm rounded-full border border-[#ffe600]/50 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Users className="w-4 h-4 text-[#ffe600]" />
                  <span>View Registrations</span>
                </button>
              </div>
            </div>

            {/* 4 SUMMARY STATS CARDS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              
              {/* Card 1: Total Registrations */}
              <div className="bg-[#4a0606] p-6 rounded-2xl border-2 border-[#ffe600]/40 shadow-custom space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-wider text-[#ffe600]/75">
                    Total Registrations
                  </span>
                  <div className="p-2.5 rounded-xl bg-[#380404] border border-[#ffe600]/40 text-[#ffe600]">
                    <Users className="w-5 h-5" />
                  </div>
                </div>
                <div>
                  <h3 className="text-3xl sm:text-4xl font-black text-[#ffe600]">
                    {totalRegistrationsCount}
                  </h3>
                  <p className="text-xs text-[#fff380] mt-1 font-medium">
                    {totalAttendeesSum} total attendee seats reserved
                  </p>
                </div>
              </div>

              {/* Card 2: Current Meeting */}
              <div className="bg-[#4a0606] p-6 rounded-2xl border-2 border-[#ffe600]/40 shadow-custom space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-wider text-[#ffe600]/75">
                    Current Meeting
                  </span>
                  <div className="p-2.5 rounded-xl bg-[#380404] border border-[#ffe600]/40 text-[#ffe600]">
                    <Calendar className="w-5 h-5" />
                  </div>
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-black text-[#ffe600] line-clamp-1">
                    {currentMeeting ? currentMeeting.title : 'No Meeting Scheduled'}
                  </h3>
                  <p className="text-xs text-[#fff380] mt-1 font-medium truncate">
                    {currentMeeting ? currentMeeting.venue : 'Add meeting via Meeting Manager'}
                  </p>
                </div>
              </div>

              {/* Card 3: Meeting Date */}
              <div className="bg-[#4a0606] p-6 rounded-2xl border-2 border-[#ffe600]/40 shadow-custom space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-wider text-[#ffe600]/75">
                    Meeting Date
                  </span>
                  <div className="p-2.5 rounded-xl bg-[#380404] border border-[#ffe600]/40 text-[#ffe600]">
                    <Calendar className="w-5 h-5" />
                  </div>
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-black text-[#ffe600]">
                    {currentMeeting ? currentMeeting.date : 'TBD'}
                  </h3>
                  <p className="text-xs text-[#fff380] mt-1 font-medium">
                    {activeMeetingsCount} active registration {activeMeetingsCount === 1 ? 'window' : 'windows'}
                  </p>
                </div>
              </div>

              {/* Card 4: Meeting Time */}
              <div className="bg-[#4a0606] p-6 rounded-2xl border-2 border-[#ffe600]/40 shadow-custom space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-wider text-[#ffe600]/75">
                    Meeting Time
                  </span>
                  <div className="p-2.5 rounded-xl bg-[#380404] border border-[#ffe600]/40 text-[#ffe600]">
                    <Clock className="w-5 h-5" />
                  </div>
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-black text-[#ffe600]">
                    {currentMeeting ? currentMeeting.time : 'TBD'}
                  </h3>
                  <p className="text-xs text-[#fff380] mt-1 font-medium">
                    {currentMeeting?.location ? currentMeeting.location.split(',')[0] : 'Tamil Nadu'}
                  </p>
                </div>
              </div>

            </div>

            {/* Current Active Meeting Spotlight & Quick Review */}
            {currentMeeting && (
              <div className="bg-[#4a0606] rounded-2xl border-2 border-[#ffe600]/50 shadow-custom overflow-hidden">
                <div className="bg-[#380404] p-5 sm:p-6 border-b border-[#ffe600]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-xs font-black text-[#ffff00] uppercase tracking-widest">
                      Live Public Website Spotlight
                    </span>
                    <h2 className="text-xl sm:text-2xl font-black text-[#ffe600]">
                      {currentMeeting.title}
                    </h2>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setActiveTab('meetings')}
                      className="px-4 py-2 rounded-lg bg-[#ffe600] text-[#420404] font-black text-xs hover:bg-[#ffff00] transition-colors cursor-pointer"
                    >
                      Edit This Meeting
                    </button>
                    <button
                      onClick={() => onSelectMeetingForPublicView(currentMeeting)}
                      className="px-4 py-2 rounded-lg bg-[#380404] text-[#ffe600] font-bold text-xs border border-[#ffe600]/40 hover:bg-[#2e0303] transition-colors cursor-pointer"
                    >
                      Preview Public Pass
                    </button>
                  </div>
                </div>

                <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6 bg-[#420404]/70 text-sm">
                  <div className="flex items-start gap-3">
                    <Calendar className="w-5 h-5 text-[#ffe600] shrink-0 mt-0.5" />
                    <div>
                      <strong className="block text-xs uppercase text-[#ffe600]/70 font-bold">Schedule</strong>
                      <p className="font-bold text-[#ffe600]">{currentMeeting.date}</p>
                      <p className="text-xs text-[#fff380]">{currentMeeting.time}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Building className="w-5 h-5 text-[#ffe600] shrink-0 mt-0.5" />
                    <div>
                      <strong className="block text-xs uppercase text-[#ffe600]/70 font-bold">Venue</strong>
                      <p className="font-bold text-[#ffe600]">{currentMeeting.venue}</p>
                      <p className="text-xs text-[#fff380]">{currentMeeting.location}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Users className="w-5 h-5 text-[#ffe600] shrink-0 mt-0.5" />
                    {(() => {
                      const spotStats = getMeetingCapacityStats(currentMeeting, registrations);
                      return (
                        <div className="space-y-1">
                          <strong className="block text-xs uppercase text-[#ffe600]/70 font-bold">Attendance & Capacity</strong>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-[#ffff00]">
                              {spotStats.registered} / {spotStats.limit} ({spotStats.available} available)
                            </span>
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                              spotStats.isFull ? 'bg-red-600 text-white' : 'bg-emerald-600 text-white'
                            }`}>
                              {spotStats.statusLabel}
                            </span>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </div>
            )}

            {/* Recent Registrations Quick Table */}
            <div className="bg-[#4a0606] p-6 rounded-2xl border-2 border-[#ffe600]/40 shadow-custom space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg sm:text-xl font-black text-[#ffe600]">
                    Recent Registrations
                  </h3>
                  <p className="text-xs text-[#fff380]">
                    Latest attendee passes generated
                  </p>
                </div>

                <button
                  onClick={() => setActiveTab('registrations')}
                  className="text-xs font-bold text-[#ffff00] hover:underline cursor-pointer flex items-center gap-1"
                >
                  <span>View All Registrations</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {registrations.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#fff380]/80">
                  No attendee registrations yet. Use the public registration form to test pass creation.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-[#380404] text-[#ffe600] uppercase font-bold tracking-wider">
                        <th className="p-3">Pass ID</th>
                        <th className="p-3">Attendee Name</th>
                        <th className="p-3">District</th>
                        <th className="p-3">Assigned Meeting</th>
                        <th className="p-3 text-center">Attendees</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ffe600]/20 bg-[#420404]/60">
                      {registrations.slice(0, 5).map((r) => (
                        <tr key={r.id || r.registrationId} className="hover:bg-[#380404]/60">
                          <td className="p-3 font-mono font-bold text-[#ffff00]">{r.registrationId}</td>
                          <td className="p-3 font-bold text-[#ffe600]">{r.fullName}</td>
                          <td className="p-3 text-[#fff380]">{r.district}</td>
                          <td className="p-3 text-[#fff380] line-clamp-1">{r.meetingTitle}</td>
                          <td className="p-3 text-center font-bold text-[#ffe600]">{r.attendeeCount}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

          </div>
        )}

        {/* MEETINGS TAB */}
        {activeTab === 'meetings' && (
          <div className="animate-in fade-in duration-200">
            <MeetingManagement
              meetings={meetings}
              registrations={registrations}
              onSelectMeetingForRegistrations={handleSelectMeetingForRegistrations}
              onPreviewPublicMeeting={onSelectMeetingForPublicView}
              addToast={addToast}
            />
          </div>
        )}

        {/* REGISTRATIONS TAB */}
        {activeTab === 'registrations' && (
          <div className="animate-in fade-in duration-200">
            <RegistrationsManagement
              meetings={meetings}
              registrations={registrations}
              selectedMeetingId={selectedMeetingFilter}
              onSelectMeetingFilter={setSelectedMeetingFilter}
              addToast={addToast}
            />
          </div>
        )}

      </main>

    </div>
  );
};
