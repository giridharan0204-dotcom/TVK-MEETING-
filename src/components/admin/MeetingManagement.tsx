import React, { useState } from 'react';
import { MeetingInfo, RegistrationRecord } from '../../types';
import { 
  Plus, Edit, Trash2, Calendar, Clock, MapPin, Building, 
  Eye, CheckCircle2, XCircle, Users, AlertTriangle, Loader2 
} from 'lucide-react';
import { MeetingModal } from './MeetingModal';
import { CreateMeetingInput, createMeeting, updateMeeting, deleteMeeting } from '../../services/meetingService';
import { getMeetingCapacityStats } from '../../utils/capacityUtils';

interface MeetingManagementProps {
  meetings: MeetingInfo[];
  registrations: RegistrationRecord[];
  onSelectMeetingForRegistrations: (meetingId: string) => void;
  onPreviewPublicMeeting: (meeting: MeetingInfo) => void;
  addToast: (type: 'success' | 'error' | 'info', msg: string) => void;
}

export const MeetingManagement: React.FC<MeetingManagementProps> = ({
  meetings,
  registrations,
  onSelectMeetingForRegistrations,
  onPreviewPublicMeeting,
  addToast
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMeeting, setEditingMeeting] = useState<MeetingInfo | null>(null);

  // Delete modal state
  const [meetingToDelete, setMeetingToDelete] = useState<MeetingInfo | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Quick Inline Time Edit state
  const [inlineTimeEditId, setInlineTimeEditId] = useState<string | null>(null);
  const [tempTime, setTempTime] = useState<string>('');
  const [inlineTimeLoading, setInlineTimeLoading] = useState(false);

  const handleOpenCreateModal = () => {
    setEditingMeeting(null);
    setModalOpen(true);
  };

  const handleOpenEditModal = (meeting: MeetingInfo) => {
    setEditingMeeting(meeting);
    setModalOpen(true);
  };

  const handleSaveMeeting = async (data: CreateMeetingInput, meetingId?: string): Promise<boolean> => {
    if (meetingId) {
      // Update existing meeting
      const res = await updateMeeting(meetingId, data);
      if (res.success) {
        if (res.isTimeOnly) {
          addToast('success', 'Meeting time updated successfully.');
        } else {
          addToast('success', 'Meeting updated successfully.');
        }
        return true;
      } else {
        addToast('error', res.error || 'Unable to update the meeting. Please try again.');
        return false;
      }
    } else {
      // Create new meeting
      const res = await createMeeting(data);
      if (res.success) {
        addToast('success', 'Meeting created successfully.');
        return true;
      } else {
        addToast('error', res.error || 'Unable to update the meeting. Please try again.');
        return false;
      }
    }
  };

  const handleToggleRegistration = async (meeting: MeetingInfo) => {
    const newState = !meeting.registrationOpen;
    const res = await updateMeeting(meeting.id, { registrationOpen: newState });
    if (res.success) {
      addToast(
        'info', 
        `Registration ${newState ? 'opened' : 'closed'} for ${meeting.title}`
      );
    } else {
      addToast('error', 'Unable to update registration status. Please try again.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!meetingToDelete) return;
    setDeleteLoading(true);
    try {
      const res = await deleteMeeting(meetingToDelete.id);
      if (res.success) {
        addToast('success', 'Meeting deleted successfully.');
        setMeetingToDelete(null);
      } else {
        addToast('error', res.error || 'Unable to update the meeting. Please try again.');
      }
    } catch (e) {
      addToast('error', 'Unable to update the meeting. Please try again.');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleSaveInlineTime = async (meetingId: string) => {
    if (!tempTime.trim()) return;
    setInlineTimeLoading(true);
    try {
      const res = await updateMeeting(meetingId, { time: tempTime.trim() });
      if (res.success) {
        addToast('success', 'Meeting time updated successfully.');
        setInlineTimeEditId(null);
      } else {
        addToast('error', res.error || 'Unable to update the meeting. Please try again.');
      }
    } catch (e) {
      addToast('error', 'Unable to update the meeting. Please try again.');
    } finally {
      setInlineTimeLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      
      {/* Top Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#4a0606] p-6 rounded-2xl border-2 border-[#ffe600]/40 shadow-custom">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#ffe600]">
            Meeting Management & Attendance Limits
          </h2>
          <p className="text-sm text-[#fff380] mt-1">
            Create, update date/time, manage venues, configure attendance limits, and toggle registration.
          </p>
        </div>

        <button
          id="admin-add-meeting-btn"
          onClick={handleOpenCreateModal}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#ffe600] hover:bg-[#ffff00] active:bg-[#ffd000] text-[#420404] font-black text-sm rounded-full shadow-custom hover:scale-102 transition-all cursor-pointer shrink-0"
        >
          <Plus className="w-5 h-5 text-[#420404]" />
          <span>Add Meeting</span>
        </button>
      </div>

      {/* Meetings List */}
      {meetings.length === 0 ? (
        <div className="bg-[#4a0606] p-12 rounded-2xl border-2 border-dashed border-[#ffe600]/40 text-center space-y-4">
          <Calendar className="w-12 h-12 text-[#ffe600] mx-auto opacity-70" />
          <h3 className="text-xl font-bold text-[#ffe600]">No Meetings Found</h3>
          <p className="text-sm text-[#fff380] max-w-md mx-auto">
            Get started by creating your first TVK conference or general meeting.
          </p>
          <button
            onClick={handleOpenCreateModal}
            className="px-6 py-2.5 bg-[#ffe600] text-[#420404] font-bold text-sm rounded-full cursor-pointer hover:bg-[#ffff00]"
          >
            Create New Meeting
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {meetings.map((meeting) => {
            const stats = getMeetingCapacityStats(meeting, registrations);

            return (
              <div 
                key={meeting.id}
                className="bg-[#4a0606] rounded-2xl border-2 border-[#ffe600]/40 shadow-custom overflow-hidden transition-all hover:border-[#ffe600]"
              >
                {/* Meeting Card Header */}
                <div className="bg-[#380404] p-5 sm:p-6 border-b border-[#ffe600]/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-black uppercase tracking-wider ${
                        meeting.registrationOpen === false
                          ? 'bg-red-700 text-white' 
                          : stats.isFull
                          ? 'bg-red-600 text-white'
                          : stats.status === 'ALMOST FULL'
                          ? 'bg-amber-400 text-[#380303]'
                          : 'bg-green-600 text-white'
                      }`}>
                        {meeting.registrationOpen && !stats.isFull ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                        <span>
                          {meeting.registrationOpen === false 
                            ? 'Registration Closed' 
                            : stats.isFull 
                            ? 'Registration Full (Capacity Reached)' 
                            : stats.status === 'ALMOST FULL'
                            ? 'Almost Full'
                            : 'Registration Open'}
                        </span>
                      </span>

                      {/* Clickable Registration Pill */}
                      <button
                        onClick={() => onSelectMeetingForRegistrations(meeting.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#ffe600] text-[#420404] hover:bg-[#ffff00] text-xs font-black transition-colors cursor-pointer shadow-xs"
                      >
                        <Users className="w-3.5 h-3.5" />
                        <span>{stats.registered} / {stats.limit} Registered</span>
                      </button>

                      <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${
                        stats.available === 0 
                          ? 'bg-red-950 text-red-300 border-red-500' 
                          : stats.available <= 20
                          ? 'bg-amber-950 text-amber-300 border-amber-400'
                          : 'bg-emerald-950 text-emerald-300 border-emerald-500'
                      }`}>
                        {stats.statusLabel}
                      </span>
                    </div>

                    <h3 className="text-xl sm:text-2xl font-black text-[#ffe600] pt-1">
                      {meeting.title}
                    </h3>
                    {meeting.subtitle && (
                      <p className="text-xs sm:text-sm text-[#fff380]">
                        {meeting.subtitle}
                      </p>
                    )}
                  </div>

                  {/* Actions Toolbar */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      id={`edit-meeting-${meeting.id}`}
                      onClick={() => handleOpenEditModal(meeting)}
                      className="px-4 py-2 bg-[#ffe600] hover:bg-[#ffff00] text-[#420404] font-black text-xs rounded-lg transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
                      title="Edit meeting details & capacity limit"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      <span>Edit & Limit</span>
                    </button>

                    <button
                      onClick={() => handleToggleRegistration(meeting)}
                      className={`px-3 py-2 text-xs font-bold rounded-lg border transition-colors cursor-pointer ${
                        meeting.registrationOpen
                          ? 'bg-[#380404] text-[#fff380] border-[#ffe600]/40 hover:bg-[#2e0303]'
                          : 'bg-green-700 text-white border-green-500 hover:bg-green-600'
                      }`}
                    >
                      {meeting.registrationOpen ? 'Close Reg' : 'Open Reg'}
                    </button>

                    <button
                      onClick={() => onPreviewPublicMeeting(meeting)}
                      className="p-2 text-[#ffe600] hover:text-[#ffff00] hover:bg-[#380404] rounded-lg border border-[#ffe600]/30 transition-colors cursor-pointer"
                      title="View on public site"
                    >
                      <Eye className="w-4 h-4" />
                    </button>

                    <button
                      id={`delete-meeting-${meeting.id}`}
                      onClick={() => setMeetingToDelete(meeting)}
                      className="p-2 text-red-300 hover:text-white hover:bg-red-900/60 rounded-lg border border-red-400/40 transition-colors cursor-pointer"
                      title="Delete meeting"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Capacity Progress Bar Row */}
                <div className="px-5 py-3 bg-[#300303] border-b border-[#ffe600]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-4 text-xs font-bold text-[#fff8cc]">
                    <span>Attendance Limit: <strong className="text-[#ffe600]">{stats.limit}</strong></span>
                    <span>Registered: <strong className="text-[#ffff00]">{stats.registered}</strong></span>
                    <span>Available: <strong className={stats.available === 0 ? 'text-red-400' : 'text-emerald-400'}>{stats.available}</strong></span>
                  </div>

                  <div className="flex items-center gap-3 w-full sm:w-64">
                    <div className="w-full h-2.5 bg-[#1e0202] rounded-full overflow-hidden border border-[#ffe600]/30">
                      <div 
                        className={`h-full rounded-full transition-all ${
                          stats.isFull ? 'bg-red-500' : stats.status === 'ALMOST FULL' ? 'bg-amber-400' : 'bg-emerald-400'
                        }`}
                        style={{ width: `${stats.percentage}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold text-[#ffe600] shrink-0">{stats.percentage}%</span>
                  </div>
                </div>

                {/* 4 Details Blocks */}
                <div className="p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-[#420404]/60 border-b border-[#ffe600]/20 text-sm">
                  
                  {/* Date */}
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-xs text-[#ffe600]/70 font-bold uppercase tracking-wider">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Date</span>
                    </div>
                    <p className="font-bold text-[#ffe600]">{meeting.date}</p>
                  </div>

                  {/* Time with quick edit button */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-xs text-[#ffe600]/70 font-bold uppercase tracking-wider">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Time</span>
                      </div>
                      {inlineTimeEditId !== meeting.id && (
                        <button
                          onClick={() => {
                            setInlineTimeEditId(meeting.id);
                            setTempTime(meeting.time);
                          }}
                          className="text-[11px] font-bold text-[#ffff00] hover:underline cursor-pointer"
                        >
                          Quick Change
                        </button>
                      )}
                    </div>
                    
                    {inlineTimeEditId === meeting.id ? (
                      <div className="flex items-center gap-1.5 pt-1">
                        <input
                          type="text"
                          value={tempTime}
                          onChange={(e) => setTempTime(e.target.value)}
                          className="px-2 py-1 bg-[#380404] border border-[#ffe600] rounded text-xs text-[#ffff00] w-full"
                          placeholder="e.g. 2:00 PM"
                        />
                        <button
                          disabled={inlineTimeLoading}
                          onClick={() => handleSaveInlineTime(meeting.id)}
                          className="px-2 py-1 bg-[#ffe600] text-[#420404] font-black text-xs rounded cursor-pointer"
                        >
                          {inlineTimeLoading ? '...' : 'Save'}
                        </button>
                        <button
                          onClick={() => setInlineTimeEditId(null)}
                          className="px-1.5 py-1 text-gray-300 hover:text-white text-xs"
                        >
                          ✕
                        </button>
                      </div>
                    ) : (
                      <p className="font-bold text-[#ffe600]">{meeting.time}</p>
                    )}
                  </div>

                  {/* Venue */}
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-xs text-[#ffe600]/70 font-bold uppercase tracking-wider">
                      <Building className="w-3.5 h-3.5" />
                      <span>Venue</span>
                    </div>
                    <p className="font-bold text-[#ffe600] truncate">{meeting.venue}</p>
                  </div>

                  {/* Location */}
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-xs text-[#ffe600]/70 font-bold uppercase tracking-wider">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>Location</span>
                    </div>
                    <p className="font-bold text-[#ffe600] truncate">{meeting.location}</p>
                  </div>

                </div>

                {/* Description & Guidelines */}
                <div className="p-5 sm:p-6 bg-[#330303] text-xs text-[#fff380] space-y-2">
                  {meeting.description && (
                    <p className="line-clamp-2 leading-relaxed">
                      <strong className="text-[#ffe600]">Description:</strong> {meeting.description}
                    </p>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Meeting Add / Edit Modal */}
      <MeetingModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingMeeting(null);
        }}
        onSave={handleSaveMeeting}
        initialData={editingMeeting}
      />

      {/* Delete Confirmation Modal */}
      {meetingToDelete && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#4a0606] text-[#ffe600] rounded-2xl max-w-md w-full border-2 border-red-500 shadow-2xl p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-red-950/80 border border-red-500 flex items-center justify-center text-red-400 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xl font-black text-white">
                  Delete Meeting?
                </h3>
                <p className="text-xs text-red-300">
                  This action cannot be easily undone.
                </p>
              </div>
            </div>

            <p className="text-sm text-[#fff380] leading-relaxed">
              Are you sure you want to permanently delete <strong className="text-[#ffe600]">"{meetingToDelete.title}"</strong> from Firestore?
            </p>

            <div className="pt-3 border-t border-[#ffe600]/25 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setMeetingToDelete(null)}
                disabled={deleteLoading}
                className="px-4 py-2 rounded-full bg-[#380404] hover:bg-[#2e0303] text-sm font-bold text-[#ffe600] border border-[#ffe600]/30 transition-colors cursor-pointer"
              >
                Cancel
              </button>

              <button
                id="confirm-delete-meeting-btn"
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleteLoading}
                className="px-5 py-2 rounded-full bg-red-700 hover:bg-red-600 text-white font-black text-sm transition-all flex items-center gap-2 cursor-pointer shadow-md"
              >
                {deleteLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Meeting</span>
                )}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
