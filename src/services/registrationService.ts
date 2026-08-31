import { 
  collection, 
  addDoc, 
  deleteDoc,
  doc,
  updateDoc,
  serverTimestamp, 
  onSnapshot, 
  query, 
  orderBy,
  Timestamp,
  runTransaction
} from 'firebase/firestore';
import { db, isFirebaseConfigured, handleFirestoreError, OperationType } from '../firebase/config';
import { RegistrationFormData, RegistrationRecord, MeetingInfo } from '../types';
import { upcomingMeeting } from '../data/meetingData';
import { getLocalMeetings, saveLocalMeetings } from './meetingService';

const LOCAL_STORAGE_REGISTRATIONS_KEY = 'tvk_portal_registrations_cache';

/**
 * Generates a clean, unique registration ID such as TVK-2026-123456
 */
export function generateRegistrationId(): string {
  const randomSixDigit = Math.floor(100000 + Math.random() * 900000);
  return `TVK-2026-${randomSixDigit}`;
}

export interface SaveRegistrationResult {
  success: boolean;
  registrationRecord: RegistrationRecord;
  savedToFirestore: boolean;
  error?: string;
}

function getLocalRegistrations(): RegistrationRecord[] {
  try {
    const saved = localStorage.getItem(LOCAL_STORAGE_REGISTRATIONS_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.warn('Error reading local registrations:', e);
  }
  return [];
}

function saveLocalRegistrations(records: RegistrationRecord[]) {
  try {
    localStorage.setItem(LOCAL_STORAGE_REGISTRATIONS_KEY, JSON.stringify(records));
  } catch (e) {
    console.warn('Error writing local registrations:', e);
  }
}

/**
 * Saves attendee registration to Firestore `registrations` collection with dynamic meeting association
 * and atomic attendance capacity validation.
 */
export async function saveRegistration(
  formData: RegistrationFormData, 
  targetMeeting?: MeetingInfo
): Promise<SaveRegistrationResult> {
  const regId = generateRegistrationId();
  const meeting = targetMeeting || upcomingMeeting;
  const requestedAttendees = Number(formData.attendeeCount) || 1;
  const meetingId = meeting.id || meeting.meetingId || 'tvk-meet-2026-01';

  const registrationRecord: RegistrationRecord = {
    registrationId: regId,
    meetingId,
    meetingTitle: meeting.title,
    meetingDate: meeting.date,
    meetingVenue: meeting.venue,
    fullName: formData.fullName.trim(),
    mobileNumber: formData.mobileNumber.trim(),
    email: formData.email.trim().toLowerCase(),
    age: parseInt(formData.age, 10) || 18,
    gender: formData.gender,
    district: formData.district.trim(),
    constituency: formData.constituency.trim(),
    city: formData.city.trim(),
    address: formData.address.trim(),
    attendeeCount: requestedAttendees,
    status: 'confirmed',
    createdAt: new Date().toISOString()
  };

  // 1. If Firebase is configured with real credentials
  if (isFirebaseConfigured() && db) {
    try {
      const newDocId = await runTransaction(db, async (transaction) => {
        const meetingDocRef = doc(db, 'meetings', meetingId);
        const meetingSnap = await transaction.get(meetingDocRef);

        let limit = 500;
        let currentRegistered = 0;
        let isMeetingOpen = true;

        if (meetingSnap.exists()) {
          const mData = meetingSnap.data();
          limit = typeof mData.attendanceLimit === 'number' && mData.attendanceLimit > 0
            ? mData.attendanceLimit
            : (meeting.attendanceLimit || 500);
          currentRegistered = typeof mData.registeredCount === 'number' ? mData.registeredCount : 0;
          isMeetingOpen = mData.registrationOpen !== false;
        } else {
          limit = meeting.attendanceLimit || 500;
          currentRegistered = meeting.registeredCount || 0;
          isMeetingOpen = meeting.registrationOpen !== false;
        }

        // Validate registration status
        if (!isMeetingOpen) {
          throw new Error('Registration for this meeting is currently closed.');
        }

        // Validate attendance capacity
        if (currentRegistered >= limit) {
          throw new Error(`This meeting has reached its maximum attendance limit of ${limit} attendees.`);
        }

        if (currentRegistered + requestedAttendees > limit) {
          const remaining = Math.max(0, limit - currentRegistered);
          throw new Error(`Only ${remaining} ${remaining === 1 ? 'seat is' : 'seats are'} available for this meeting. Cannot reserve ${requestedAttendees} seats.`);
        }

        const newRegisteredCount = currentRegistered + requestedAttendees;

        // Atomically update meeting document
        if (meetingSnap.exists()) {
          transaction.update(meetingDocRef, {
            registeredCount: newRegisteredCount,
            updatedAt: serverTimestamp()
          });
        }

        // Create new registration record
        const regDocRef = doc(collection(db, 'registrations'));
        transaction.set(regDocRef, {
          registrationId: registrationRecord.registrationId,
          meetingId: registrationRecord.meetingId,
          meetingTitle: registrationRecord.meetingTitle,
          meetingDate: registrationRecord.meetingDate,
          meetingVenue: registrationRecord.meetingVenue,
          fullName: registrationRecord.fullName,
          mobileNumber: registrationRecord.mobileNumber,
          email: registrationRecord.email,
          age: registrationRecord.age,
          gender: registrationRecord.gender,
          district: registrationRecord.district,
          constituency: registrationRecord.constituency,
          city: registrationRecord.city,
          address: registrationRecord.address,
          attendeeCount: registrationRecord.attendeeCount,
          status: 'confirmed',
          createdAt: serverTimestamp()
        });

        return regDocRef.id;
      });

      const fullRecord = {
        ...registrationRecord,
        id: newDocId
      };

      // Also cache locally
      const local = getLocalRegistrations();
      saveLocalRegistrations([fullRecord, ...local]);

      return {
        success: true,
        registrationRecord: fullRecord,
        savedToFirestore: true
      };
    } catch (err: any) {
      console.warn('Firestore transaction note:', err.message);

      // If it is a capacity or closed meeting error, return failure without local override
      const errorMsg = err.message || '';
      if (
        errorMsg.includes('maximum attendance limit') ||
        errorMsg.includes('available for this meeting') ||
        errorMsg.includes('closed')
      ) {
        return {
          success: false,
          registrationRecord,
          savedToFirestore: false,
          error: errorMsg
        };
      }

      handleFirestoreError(err, OperationType.CREATE, 'registrations');
      
      // Capacity check on local storage fallback
      const local = getLocalRegistrations();
      const matching = local.filter(r => r.meetingId === meetingId || r.meetingTitle === meeting.title);
      const currentLocalSum = matching.reduce((sum, r) => sum + (Number(r.attendeeCount) || 1), 0);
      const localLimit = meeting.attendanceLimit || 500;

      if (currentLocalSum >= localLimit) {
        return {
          success: false,
          registrationRecord,
          savedToFirestore: false,
          error: `This meeting has reached its maximum capacity of ${localLimit} attendees.`
        };
      }

      if (currentLocalSum + requestedAttendees > localLimit) {
        const remaining = Math.max(0, localLimit - currentLocalSum);
        return {
          success: false,
          registrationRecord,
          savedToFirestore: false,
          error: `Only ${remaining} ${remaining === 1 ? 'seat is' : 'seats are'} available. Cannot reserve ${requestedAttendees} passes.`
        };
      }

      saveLocalRegistrations([registrationRecord, ...local]);
      return {
        success: true,
        registrationRecord,
        savedToFirestore: false,
        error: 'Saved to local cache.'
      };
    }
  }

  // 2. Local fallback
  const local = getLocalRegistrations();
  const matching = local.filter(r => r.meetingId === meetingId || r.meetingTitle === meeting.title);
  const currentLocalSum = matching.reduce((sum, r) => sum + (Number(r.attendeeCount) || 1), 0);
  const localLimit = meeting.attendanceLimit || 500;

  if (currentLocalSum >= localLimit) {
    return {
      success: false,
      registrationRecord,
      savedToFirestore: false,
      error: `This meeting has reached its maximum capacity of ${localLimit} attendees.`
    };
  }

  if (currentLocalSum + requestedAttendees > localLimit) {
    const remaining = Math.max(0, localLimit - currentLocalSum);
    return {
      success: false,
      registrationRecord,
      savedToFirestore: false,
      error: `Only ${remaining} ${remaining === 1 ? 'seat is' : 'seats are'} available. Cannot reserve ${requestedAttendees} passes.`
    };
  }

  saveLocalRegistrations([registrationRecord, ...local]);

  // Update local meeting count
  const localMeetings = getLocalMeetings();
  const targetIdx = localMeetings.findIndex(m => m.id === meetingId || m.meetingId === meetingId);
  if (targetIdx !== -1) {
    localMeetings[targetIdx].registeredCount = (localMeetings[targetIdx].registeredCount || 0) + requestedAttendees;
    saveLocalMeetings(localMeetings);
  }

  return {
    success: true,
    registrationRecord,
    savedToFirestore: false
  };
}

/**
 * Subscribes to real-time registrations list from Firestore
 */
export function subscribeToRegistrations(
  callback: (records: RegistrationRecord[]) => void,
  meetingId?: string
): () => void {
  if (isFirebaseConfigured() && db) {
    const regRef = collection(db, 'registrations');
    const q = query(regRef);

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const records: RegistrationRecord[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          let createdTime = data.createdAt;
          if (createdTime instanceof Timestamp) {
            createdTime = createdTime.toDate().toISOString();
          } else if (createdTime?.seconds) {
            createdTime = new Date(createdTime.seconds * 1000).toISOString();
          }

          return {
            id: docSnap.id,
            registrationId: data.registrationId || docSnap.id,
            meetingId: data.meetingId || 'tvk-meet-default',
            meetingTitle: data.meetingTitle || 'TVK Meeting',
            meetingDate: data.meetingDate || '',
            meetingVenue: data.meetingVenue || '',
            fullName: data.fullName || '',
            mobileNumber: data.mobileNumber || '',
            email: data.email || '',
            age: Number(data.age) || 18,
            gender: data.gender || 'Not specified',
            district: data.district || '',
            constituency: data.constituency || '',
            city: data.city || '',
            address: data.address || '',
            attendeeCount: Number(data.attendeeCount) || 1,
            status: data.status || 'confirmed',
            createdAt: createdTime || new Date().toISOString()
          };
        });

        // Filter if meetingId is specified
        const filtered = meetingId ? records.filter(r => r.meetingId === meetingId) : records;
        saveLocalRegistrations(records);
        callback(filtered);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'registrations');
        const local = getLocalRegistrations();
        const filtered = meetingId ? local.filter(r => r.meetingId === meetingId) : local;
        callback(filtered);
      }
    );

    return unsubscribe;
  }

  // Fallback
  const local = getLocalRegistrations();
  const filtered = meetingId ? local.filter(r => r.meetingId === meetingId) : local;
  callback(filtered);

  const storageHandler = () => {
    const updated = getLocalRegistrations();
    const updatedFiltered = meetingId ? updated.filter(r => r.meetingId === meetingId) : updated;
    callback(updatedFiltered);
  };
  window.addEventListener('storage', storageHandler);

  return () => {
    window.removeEventListener('storage', storageHandler);
  };
}

/**
 * Deletes a registration record (Admin Action)
 */
export async function deleteRegistration(recordId: string): Promise<{ success: boolean; error?: string }> {
  if (!recordId) return { success: false, error: 'Registration ID required' };

  if (isFirebaseConfigured() && db) {
    try {
      const docRef = doc(db, 'registrations', recordId);
      await deleteDoc(docRef);
      return { success: true };
    } catch (err: any) {
      handleFirestoreError(err, OperationType.DELETE, `registrations/${recordId}`);
      return { success: false, error: 'Unable to delete registration. Please try again.' };
    }
  }

  // Local fallback
  const local = getLocalRegistrations();
  const updated = local.filter(r => r.id !== recordId && r.registrationId !== recordId);
  saveLocalRegistrations(updated);
  return { success: true };
}

