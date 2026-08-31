import React, { useState, useMemo } from 'react';
import { MeetingInfo, RegistrationRecord } from '../../types';
import { 
  Users, Search, Download, Trash2, Calendar, MapPin, 
  Phone, Mail, CheckCircle2, ShieldCheck, Filter, ArrowLeft 
} from 'lucide-react';
import { deleteRegistration } from '../../services/registrationService';
import { getMeetingCapacityStats } from '../../utils/capacityUtils';

interface RegistrationsManagementProps {
  meetings: MeetingInfo[];
  registrations: RegistrationRecord[];
  selectedMeetingId?: string;
  onSelectMeetingFilter: (meetingId: string) => void;
  addToast: (type: 'success' | 'error' | 'info', msg: string) => void;
}

export const RegistrationsManagement: React.FC<RegistrationsManagementProps> = ({
  meetings,
  registrations,
  selectedMeetingId,
  onSelectMeetingFilter,
  addToast
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Selected meeting object if filtered
  const activeFilterMeeting = useMemo(() => {
    if (!selectedMeetingId || selectedMeetingId === 'all') return null;
    return meetings.find(m => m.id === selectedMeetingId) || null;
  }, [meetings, selectedMeetingId]);

  const activeMeetingStats = useMemo(() => {
    if (!activeFilterMeeting) return null;
    return getMeetingCapacityStats(activeFilterMeeting, registrations);
  }, [activeFilterMeeting, registrations]);

  // Filter registrations based on selected meeting and search keyword
  const filteredRecords = useMemo(() => {
    return registrations.filter((rec) => {
      // 1. Meeting filter
      if (selectedMeetingId && selectedMeetingId !== 'all') {
        const matchesId = rec.meetingId === selectedMeetingId;
        const matchesTitle = meetings.some(m => m.id === selectedMeetingId && m.title === rec.meetingTitle);
        if (!matchesId && !matchesTitle) return false;
      }

      // 2. Search query filter
      if (!searchTerm.trim()) return true;
      const q = searchTerm.toLowerCase();
      return (
        rec.fullName?.toLowerCase().includes(q) ||
        rec.registrationId?.toLowerCase().includes(q) ||
        rec.mobileNumber?.toLowerCase().includes(q) ||
        rec.district?.toLowerCase().includes(q) ||
        rec.constituency?.toLowerCase().includes(q) ||
        rec.email?.toLowerCase().includes(q) ||
        rec.meetingTitle?.toLowerCase().includes(q)
      );
    });
  }, [registrations, selectedMeetingId, searchTerm, meetings]);

  const totalAttendeesSum = useMemo(() => {
    return filteredRecords.reduce((acc, r) => acc + (Number(r.attendeeCount) || 1), 0);
  }, [filteredRecords]);

  // Export to CSV
  const handleExportCSV = () => {
    if (filteredRecords.length === 0) {
      addToast('info', 'No registration records to export.');
      return;
    }

    const headers = [
      'Registration ID',
      'Full Name',
      'Mobile Number',
      'Email',
      'Age',
      'Gender',
      'District',
      'Constituency',
      'City',
      'Address',
      'Attendee Count',
      'Meeting Title',
      'Meeting Date',
      'Registration Timestamp'
    ];

    const rows = filteredRecords.map(r => [
      `"${r.registrationId}"`,
      `"${r.fullName}"`,
      `"${r.mobileNumber}"`,
      `"${r.email}"`,
      r.age,
      `"${r.gender}"`,
      `"${r.district}"`,
      `"${r.constituency}"`,
      `"${r.city}"`,
      `"${r.address.replace(/"/g, '""')}"`,
      r.attendeeCount,
      `"${r.meetingTitle}"`,
      `"${r.meetingDate}"`,
      `"${r.createdAt}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `TVK_Registrations_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addToast('success', 'Attendee list exported to CSV successfully.');
  };

  const handleDeleteRecord = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to remove registration for ${name}?`)) {
      return;
    }

    setDeletingId(id);
    try {
      const res = await deleteRegistration(id);
      if (res.success) {
        addToast('success', 'Registration removed successfully.');
      } else {
        addToast('error', res.error || 'Failed to delete record.');
      }
    } catch (e) {
      addToast('error', 'Unable to delete registration.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header with Search & Filter Controls */}
      <div className="bg-[#4a0606] p-6 rounded-2xl border-2 border-[#ffe600]/40 shadow-custom space-y-4">
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#ffe600]">
              Attendee Registrations
            </h2>
            <p className="text-sm text-[#fff380] mt-1">
              Live registration records synced in real-time from Firebase Firestore.
            </p>
          </div>

          {/* Quick Metrics & Export */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="px-4 py-2 bg-[#380404] border border-[#ffe600]/40 rounded-xl text-xs space-y-0.5">
              <span className="text-[#fff380]/70 font-bold uppercase tracking-wider">Filtered Passes</span>
              <p className="text-base font-black text-[#ffe600]">{filteredRecords.length} ({totalAttendeesSum} Seats)</p>
            </div>

            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#ffe600] hover:bg-[#ffff00] active:bg-[#ffd000] text-[#420404] font-black text-xs rounded-full shadow-custom hover:scale-102 transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-2 border-t border-[#ffe600]/20">
          
          {/* Search Box */}
          <div className="sm:col-span-7 relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#ffe600]">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              placeholder="Search by Name, Mobile, ID, District, or Constituency..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-[#380404] border border-[#ffe600]/40 rounded-xl text-xs sm:text-sm text-[#ffff00] placeholder-[#fff380]/40 focus:outline-hidden focus:ring-2 focus:ring-[#ffe600]"
            />
          </div>

          {/* Meeting Selector Filter */}
          <div className="sm:col-span-5 relative">
            <select
              value={selectedMeetingId || 'all'}
              onChange={(e) => onSelectMeetingFilter(e.target.value)}
              className="w-full px-4 py-2.5 bg-[#380404] border border-[#ffe600]/40 rounded-xl text-xs sm:text-sm text-[#ffff00] focus:outline-hidden focus:ring-2 focus:ring-[#ffe600] font-medium"
            >
              <option value="all">All Meetings ({registrations.length} total)</option>
              {meetings.map((m) => {
                const stats = getMeetingCapacityStats(m, registrations);
                return (
                  <option key={m.id} value={m.id}>
                    {m.title} ({stats.registered} / {stats.limit} • {stats.available} seats left)
                  </option>
                );
              })}
            </select>
          </div>

        </div>

        {/* Capacity Overview Bar if a specific meeting is selected */}
        {activeMeetingStats && activeFilterMeeting && (
          <div className="p-4 rounded-xl bg-[#340303] border border-[#ffe600]/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#ffe600] uppercase tracking-wider">
                  Capacity Monitor:
                </span>
                <span className={`text-xs px-2.5 py-0.5 rounded-full font-black border ${
                  activeMeetingStats.available === 0 
                    ? 'bg-red-950 text-red-300 border-red-500' 
                    : activeMeetingStats.available <= 20
                    ? 'bg-amber-950 text-amber-300 border-amber-400'
                    : 'bg-emerald-950 text-emerald-300 border-emerald-500'
                }`}>
                  {activeMeetingStats.statusLabel}
                </span>
              </div>
              <p className="text-sm font-black text-white">
                {activeFilterMeeting.title}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-4 text-xs">
              <div className="flex items-center gap-3">
                <span className="text-[#fff8cc]">Limit: <strong className="text-[#ffe600]">{activeMeetingStats.limit}</strong></span>
                <span className="text-[#fff8cc]">Registered: <strong className="text-[#ffff00]">{activeMeetingStats.registered}</strong></span>
                <span className="text-[#fff8cc]">Available: <strong className={activeMeetingStats.available === 0 ? 'text-red-400 font-black' : 'text-emerald-400 font-black'}>{activeMeetingStats.available}</strong></span>
              </div>

              <div className="w-full sm:w-36 h-2 bg-[#1e0202] rounded-full overflow-hidden border border-[#ffe600]/30">
                <div 
                  className={`h-full rounded-full transition-all ${
                    activeMeetingStats.isFull ? 'bg-red-500' : activeMeetingStats.status === 'ALMOST FULL' ? 'bg-amber-400' : 'bg-emerald-400'
                  }`}
                  style={{ width: `${activeMeetingStats.percentage}%` }}
                />
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Registrations Data Table */}
      <div className="bg-[#4a0606] rounded-2xl border-2 border-[#ffe600]/40 shadow-custom overflow-hidden">
        {filteredRecords.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Users className="w-12 h-12 text-[#ffe600] mx-auto opacity-70" />
            <h3 className="text-lg font-bold text-[#ffe600]">No Registrations Found</h3>
            <p className="text-xs text-[#fff380] max-w-sm mx-auto">
              {searchTerm 
                ? 'No attendee records matched your search query.' 
                : 'No attendees have registered for this meeting yet. When attendees register on the public site, they will appear here in real-time.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#380404] text-[#ffe600] border-b border-[#ffe600]/30 font-black tracking-wider uppercase">
                  <th className="p-3.5 pl-5">Reg ID & Date</th>
                  <th className="p-3.5">Attendee Name</th>
                  <th className="p-3.5">Contact Details</th>
                  <th className="p-3.5">District / Constituency</th>
                  <th className="p-3.5">Meeting Assigned</th>
                  <th className="p-3.5 text-center">Attendees</th>
                  <th className="p-3.5 text-right pr-5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ffe600]/20 bg-[#420404]/60">
                {filteredRecords.map((record) => (
                  <tr key={record.id || record.registrationId} className="hover:bg-[#380404]/80 transition-colors">
                    
                    {/* Reg ID */}
                    <td className="p-3.5 pl-5">
                      <span className="font-mono font-black text-[#ffff00] px-2 py-0.5 bg-[#2e0303] border border-[#ffe600]/40 rounded-md inline-block">
                        {record.registrationId}
                      </span>
                      <p className="text-[10px] text-[#fff380]/70 mt-1">
                        {typeof record.createdAt === 'string' ? record.createdAt.slice(0, 10) : 'Recent'}
                      </p>
                    </td>

                    {/* Full Name & Age */}
                    <td className="p-3.5">
                      <p className="font-bold text-sm text-[#ffe600]">{record.fullName}</p>
                      <p className="text-[11px] text-[#fff380]/80">
                        {record.age} yrs • {record.gender}
                      </p>
                    </td>

                    {/* Contact */}
                    <td className="p-3.5 space-y-0.5">
                      <div className="flex items-center gap-1.5 text-[#fff380]">
                        <Phone className="w-3 h-3 text-[#ffe600]" />
                        <span>{record.mobileNumber}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[#fff380]/80">
                        <Mail className="w-3 h-3 text-[#ffe600]" />
                        <span className="truncate max-w-[150px]">{record.email}</span>
                      </div>
                    </td>

                    {/* District & Constituency */}
                    <td className="p-3.5">
                      <p className="font-bold text-[#ffe600]">{record.district}</p>
                      <p className="text-[11px] text-[#fff380]">
                        {record.constituency} {record.city ? `(${record.city})` : ''}
                      </p>
                    </td>

                    {/* Meeting */}
                    <td className="p-3.5">
                      <span className="font-medium text-[#fff380] line-clamp-1">
                        {record.meetingTitle}
                      </span>
                    </td>

                    {/* Attendees Count */}
                    <td className="p-3.5 text-center">
                      <span className="inline-block px-2.5 py-1 rounded-full bg-[#ffe600] text-[#420404] font-black text-xs">
                        {record.attendeeCount}
                      </span>
                    </td>

                    {/* Delete Action */}
                    <td className="p-3.5 text-right pr-5">
                      <button
                        onClick={() => handleDeleteRecord(record.id || record.registrationId, record.fullName)}
                        disabled={deletingId === (record.id || record.registrationId)}
                        className="p-1.5 rounded-lg text-red-300 hover:text-white hover:bg-red-900/60 border border-red-400/30 transition-colors cursor-pointer"
                        title="Delete registration"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
};
