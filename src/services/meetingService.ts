import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { db, isFirebaseConfigured, handleFirestoreError, OperationType } from '../firebase/config';
import { MeetingInfo } from '../types';
import { initialMeetings, upcomingMeeting } from '../data/meetingData';

const LOCAL_STORAGE_MEETINGS_KEY = 'tvk_portal_meetings_data';

/**
 * Normalizes Firestore timestamp or date string to readable format
 */
function normalizeDate(val: any): string {
  if (!val) return '';
  if (typeof val === 'string') return val;
  if (val instanceof Timestamp) return val.toDate().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  if (val.seconds) return new Date(val.seconds * 1000).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  return String(val);
}

/**
 * Gets cached meetings from localStorage for instant offline fallback
 */
export function getLocalMeetings(): MeetingInfo[] {
  try {
    const saved = localStorage.getItem(LOCAL_STORAGE_MEETINGS_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('Error reading meetings from local storage:', e);
  }
  return initialMeetings;
}

/**
 * Saves meetings to localStorage cache
 */
export function saveLocalMeetings(meetings: MeetingInfo[]) {
  try {
    localStorage.setItem(LOCAL_STORAGE_MEETINGS_KEY, JSON.stringify(meetings));
  } catch (e) {
    console.warn('Error caching meetings to local storage:', e);
  }
}

/**
 * Real-time subscription to meetings collection in Firestore.
 * Automatically updates when any admin adds, edits, or deletes a meeting.
 */
export function subscribeToMeetings(
  callback: (meetings: MeetingInfo[]) => void,
  onError?: (error: any) => void
): () => void {
  // If real Firebase Firestore is active
  if (isFirebaseConfigured() && db) {
    const meetingsRef = collection(db, 'meetings');
    const q = query(meetingsRef);

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        if (!snapshot.empty) {
          const list: MeetingInfo[] = snapshot.docs.map((docSnap) => {
            const data = docSnap.data();
            return {
              id: docSnap.id,
              meetingId: data.meetingId || docSnap.id,
              title: data.title || 'TVK Meeting',
              subtitle: data.subtitle || '',
              description: data.description || '',
              date: data.date || '',
              time: data.time || '',
              venue: data.venue || '',
              location: data.location || '',
              registrationOpen: data.registrationOpen !== false,
              attendanceLimit: typeof data.attendanceLimit === 'number' && data.attendanceLimit > 0 ? data.attendanceLimit : 500,
              registeredCount: typeof data.registeredCount === 'number' ? data.registeredCount : 0,
              guidelines: Array.isArray(data.guidelines) ? data.guidelines : (upcomingMeeting.guidelines || []),
              bannerPlaceholderText: data.bannerPlaceholderText || upcomingMeeting.bannerPlaceholderText,
              createdAt: data.createdAt,
              updatedAt: data.updatedAt
            };
          });

          // Sort by creation date or date string if available
          saveLocalMeetings(list);
          callback(list);
        } else {
          // If Firestore collection is empty, trigger seed or return fallback
          seedInitialMeetingToFirestore().then((seededList) => {
            if (seededList && seededList.length > 0) {
              callback(seededList);
            } else {
              callback(getLocalMeetings());
            }
          }).catch(() => {
            callback(getLocalMeetings());
          });
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'meetings');
        if (onError) onError(error);
        callback(getLocalMeetings());
      }
    );

    return unsubscribe;
  }

  // Fallback if Firebase not configured yet
  const localList = getLocalMeetings();
  callback(localList);

  // Listen to window storage events so multiple tabs update seamlessly
  const storageListener = () => {
    callback(getLocalMeetings());
  };
  window.addEventListener('storage', storageListener);

  return () => {
    window.removeEventListener('storage', storageListener);
  };
}

/**
 * Seeds the initial meeting in Firestore if collection is empty
 */
export async function seedInitialMeetingToFirestore(): Promise<MeetingInfo[] | null> {
  if (!isFirebaseConfigured() || !db) return null;

  try {
    const meetingsRef = collection(db, 'meetings');
    const existing = await getDocs(meetingsRef);
    if (!existing.empty) return null;

    const added: MeetingInfo[] = [];
    for (const m of initialMeetings) {
      const docRef = await addDoc(meetingsRef, {
        meetingId: m.id,
        title: m.title,
        subtitle: m.subtitle || '',
        description: m.description,
        date: m.date,
        time: m.time,
        venue: m.venue,
        location: m.location,
        registrationOpen: m.registrationOpen !== false,
        attendanceLimit: m.attendanceLimit || 500,
        registeredCount: m.registeredCount || 0,
        guidelines: m.guidelines || [],
        bannerPlaceholderText: m.bannerPlaceholderText || '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      added.push({ ...m, id: docRef.id });
    }
    return added;
  } catch (err) {
    console.warn('Could not seed initial meetings to Firestore (possibly permissions):', err);
    return null;
  }
}

export interface CreateMeetingInput {
  title: string;
  subtitle?: string;
  description: string;
  date: string;
  time: string;
  venue: string;
  location: string;
  registrationOpen: boolean;
  attendanceLimit?: number;
  registeredCount?: number;
  guidelines?: string[];
}

/**
 * Creates a new meeting document in Firestore
 */
export async function createMeeting(input: CreateMeetingInput): Promise<{ success: boolean; meeting?: MeetingInfo; error?: string }> {
  if (!input.title || !input.date || !input.time || !input.venue || !input.location) {
    return { success: false, error: 'Please fill in all required meeting fields.' };
  }

  const attendanceLimit = typeof input.attendanceLimit === 'number' && input.attendanceLimit > 0
    ? Math.floor(input.attendanceLimit)
    : 500;

  // 1. If Firebase is configured
  if (isFirebaseConfigured() && db) {
    try {
      const meetingsRef = collection(db, 'meetings');
      const docRef = await addDoc(meetingsRef, {
        meetingId: `tvk-${Date.now()}`,
        title: input.title.trim(),
        subtitle: input.subtitle?.trim() || '',
        description: input.description.trim(),
        date: input.date.trim(),
        time: input.time.trim(),
        venue: input.venue.trim(),
        location: input.location.trim(),
        registrationOpen: input.registrationOpen,
        attendanceLimit,
        registeredCount: 0,
        guidelines: input.guidelines && input.guidelines.length > 0 ? input.guidelines : (upcomingMeeting.guidelines || []),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      const newMeeting: MeetingInfo = {
        id: docRef.id,
        meetingId: docRef.id,
        title: input.title.trim(),
        subtitle: input.subtitle?.trim() || '',
        description: input.description.trim(),
        date: input.date.trim(),
        time: input.time.trim(),
        venue: input.venue.trim(),
        location: input.location.trim(),
        registrationOpen: input.registrationOpen,
        attendanceLimit,
        registeredCount: 0,
        guidelines: input.guidelines
      };

      return { success: true, meeting: newMeeting };
    } catch (err: any) {
      handleFirestoreError(err, OperationType.CREATE, 'meetings');
      return { success: false, error: 'Unable to update the meeting. Please try again.' };
    }
  }

  // 2. Offline / Local fallback
  const localList = getLocalMeetings();
  const newLocal: MeetingInfo = {
    id: `local-meet-${Date.now()}`,
    meetingId: `local-meet-${Date.now()}`,
    title: input.title.trim(),
    subtitle: input.subtitle?.trim() || '',
    description: input.description.trim(),
    date: input.date.trim(),
    time: input.time.trim(),
    venue: input.venue.trim(),
    location: input.location.trim(),
    registrationOpen: input.registrationOpen,
    attendanceLimit,
    registeredCount: 0,
    guidelines: input.guidelines || upcomingMeeting.guidelines
  };
  const updated = [newLocal, ...localList];
  saveLocalMeetings(updated);
  return { success: true, meeting: newLocal };
}

/**
 * Updates an existing meeting in Firestore (Date, Time, Venue, Location, Title, Description, etc.)
 */
export async function updateMeeting(
  meetingId: string, 
  updates: Partial<CreateMeetingInput>
): Promise<{ success: boolean; error?: string; isTimeOnly?: boolean }> {
  if (!meetingId) {
    return { success: false, error: 'Meeting ID is required.' };
  }

  // Check if this was purely a time change for dedicated toast message
  const isTimeOnly = Object.keys(updates).length === 1 && updates.time !== undefined;

  // 1. If Firebase is configured
  if (isFirebaseConfigured() && db) {
    try {
      const docRef = doc(db, 'meetings', meetingId);
      const payload: any = {
        ...updates,
        updatedAt: serverTimestamp()
      };
      await updateDoc(docRef, payload);
      return { success: true, isTimeOnly };
    } catch (err: any) {
      handleFirestoreError(err, OperationType.UPDATE, `meetings/${meetingId}`);
      return { success: false, error: 'Unable to update the meeting. Please try again.' };
    }
  }

  // 2. Offline / Local fallback
  const localList = getLocalMeetings();
  const index = localList.findIndex(m => m.id === meetingId || m.meetingId === meetingId);
  if (index !== -1) {
    localList[index] = { ...localList[index], ...updates };
    saveLocalMeetings(localList);
    return { success: true, isTimeOnly };
  }

  return { success: false, error: 'Meeting not found.' };
}

/**
 * Deletes a meeting from Firestore
 */
export async function deleteMeeting(meetingId: string): Promise<{ success: boolean; error?: string }> {
  if (!meetingId) return { success: false, error: 'Invalid Meeting ID.' };

  // 1. If Firebase is configured
  if (isFirebaseConfigured() && db) {
    try {
      const docRef = doc(db, 'meetings', meetingId);
      await deleteDoc(docRef);
      return { success: true };
    } catch (err: any) {
      handleFirestoreError(err, OperationType.DELETE, `meetings/${meetingId}`);
      return { success: false, error: 'Unable to update the meeting. Please try again.' };
    }
  }

  // 2. Offline / Local fallback
  const localList = getLocalMeetings();
  const filtered = localList.filter(m => m.id !== meetingId && m.meetingId !== meetingId);
  saveLocalMeetings(filtered);
  return { success: true };
}
