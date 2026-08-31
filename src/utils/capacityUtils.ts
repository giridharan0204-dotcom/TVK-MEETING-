import { MeetingInfo, RegistrationRecord } from '../types';

export type MeetingStatus = 'OPEN' | 'ALMOST FULL' | 'FULL';

export interface MeetingCapacityStats {
  limit: number;
  registered: number;
  available: number;
  percentage: number;
  status: MeetingStatus;
  isFull: boolean;
  statusLabel: string;
}

/**
 * Calculates real-time capacity statistics for a meeting
 */
export function getMeetingCapacityStats(
  meeting?: MeetingInfo | null,
  registrations: RegistrationRecord[] = []
): MeetingCapacityStats {
  if (!meeting) {
    return {
      limit: 500,
      registered: 0,
      available: 500,
      percentage: 0,
      status: 'OPEN',
      isFull: false,
      statusLabel: '500 Seats Available'
    };
  }

  // Attendance limit for this meeting (default to 500 for legacy/fallback)
  const limit = typeof meeting.attendanceLimit === 'number' && meeting.attendanceLimit > 0
    ? meeting.attendanceLimit
    : 500;

  // Calculate registered attendees
  // Sum attendeeCount from actual registrations matching this meeting
  const matchingRegistrations = registrations.filter(
    r => r.meetingId === meeting.id || r.meetingId === meeting.meetingId || r.meetingTitle === meeting.title
  );

  const regSumFromRecords = matchingRegistrations.reduce(
    (sum, r) => sum + (Number(r.attendeeCount) || 1),
    0
  );

  // Take the highest of stored registeredCount or actual matching records
  const registered = Math.max(Number(meeting.registeredCount) || 0, regSumFromRecords);

  const available = Math.max(0, limit - registered);
  const percentage = limit > 0 ? Math.min(100, Math.round((registered / limit) * 100)) : 0;
  const isFull = registered >= limit;

  let status: MeetingStatus = 'OPEN';
  let statusLabel = `${available} Seats Available`;

  if (isFull) {
    status = 'FULL';
    statusLabel = 'Registration Full';
  } else if (available <= 15 || percentage >= 85) {
    status = 'ALMOST FULL';
    statusLabel = `Only ${available} ${available === 1 ? 'Seat' : 'Seats'} Left`;
  }

  return {
    limit,
    registered,
    available,
    percentage,
    status,
    isFull,
    statusLabel
  };
}
