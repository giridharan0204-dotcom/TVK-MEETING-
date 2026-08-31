export interface MeetingInfo {
  id: string;
  meetingId?: string;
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
  bannerPlaceholderText?: string;
  createdAt?: any;
  updatedAt?: any;
  totalRegistrations?: number;
}

export interface RegistrationFormData {
  fullName: string;
  mobileNumber: string;
  email: string;
  age: string;
  gender: string;
  district: string;
  constituency: string;
  city: string;
  address: string;
  attendeeCount: number;
  confirmed: boolean;
  selectedMeetingId?: string;
}

export interface RegistrationRecord {
  id?: string;
  registrationId: string;
  meetingId?: string;
  meetingTitle: string;
  meetingDate: string;
  meetingVenue: string;
  fullName: string;
  mobileNumber: string;
  email: string;
  age: number;
  gender: string;
  district: string;
  constituency: string;
  city: string;
  address: string;
  attendeeCount: number;
  status?: 'confirmed' | 'attended' | 'cancelled';
  createdAt: string | any;
}

export interface FormValidationErrors {
  fullName?: string;
  mobileNumber?: string;
  email?: string;
  age?: string;
  gender?: string;
  district?: string;
  constituency?: string;
  city?: string;
  address?: string;
  attendeeCount?: string;
  confirmed?: string;
  selectedMeetingId?: string;
}

export type PageView = 'home' | 'meeting' | 'register' | 'contact' | 'success' | 'admin';

export type AdminTab = 'dashboard' | 'meetings' | 'registrations';

