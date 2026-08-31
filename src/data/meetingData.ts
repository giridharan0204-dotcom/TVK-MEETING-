import { MeetingInfo } from '../types';

export const upcomingMeeting: MeetingInfo = {
  id: 'tvk-meet-2026-01',
  meetingId: 'tvk-meet-2026-01',
  title: 'TVK State Level General Meeting',
  subtitle: 'Grand Executive & Members Assembly 2026',
  date: 'Sunday, October 25, 2026',
  time: '10:00 AM',
  venue: 'TVK State Conference Grounds & Convention Arena',
  location: 'Vikravandi, Viluppuram District, Tamil Nadu - 605652',
  description: 'Join us for the prestigious TVK State Meeting. Kindly register your details in advance to receive your official digital entry badge and seating pass.',
  registrationOpen: true,
  attendanceLimit: 500,
  registeredCount: 0,
  guidelines: [
    'Please bring a valid Government Photo ID (Aadhaar / Voter ID / Driving License) along with your Registration ID.',
    'Entry Gates open from 08:30 AM onwards. Attendees are requested to be seated by 09:30 AM.',
    'Digital confirmation pass will be verified at the security registration counter.',
    'Parking facilities are allocated according to district zones.'
  ],
  bannerPlaceholderText: 'TVK Official Image / Leader Banner Placeholder'
};

export const initialMeetings: MeetingInfo[] = [
  {
    ...upcomingMeeting
  },
  {
    id: 'tvk-meet-2026-02',
    meetingId: 'tvk-meet-2026-02',
    title: 'TVK District Representatives Assembly',
    subtitle: 'District Cadre & Functionaries Strategy Session',
    date: 'Saturday, November 14, 2026',
    time: '02:00 PM',
    venue: 'Kalaignar Arangam / Royal Convention Hall',
    location: 'Madurai, Tamil Nadu',
    description: 'Special conference for district level representatives, ward organizers, and voluntary coordinators.',
    registrationOpen: true,
    attendanceLimit: 300,
    registeredCount: 0,
    guidelines: [
      'Registration restricted to authorized district representatives and verified volunteers.',
      'Mandatory registration pass QR code check at entrance.'
    ]
  }
];


export const districtsList: string[] = [
  'Ariyalur',
  'Chengalpattu',
  'Chennai',
  'Coimbatore',
  'Cuddalore',
  'Dharmapuri',
  'Dindigul',
  'Erode',
  'Kallakurichi',
  'Kanchipuram',
  'Kanyakumari',
  'Karur',
  'Krishnagiri',
  'Madurai',
  'Mayiladuthurai',
  'Nagapattinam',
  'Namakkal',
  'Nilgiris',
  'Perambalur',
  'Pudukkottai',
  'Ramanathapuram',
  'Ranipet',
  'Salem',
  'Sivaganga',
  'Tenkasi',
  'Thanjavur',
  'Theni',
  'Thoothukudi (Tuticorin)',
  'Tiruchirappalli (Trichy)',
  'Tirunelveli',
  'Tirupathur',
  'Tiruppur',
  'Tiruvallur',
  'Tiruvannamalai',
  'Tiruvarur',
  'Vellore',
  'Viluppuram',
  'Virudhunagar',
  'Puducherry',
  'Karaikal'
];

export const genderOptions = [
  { label: 'Male', value: 'Male' },
  { label: 'Female', value: 'Female' },
  { label: 'Other', value: 'Other' },
  { label: 'Prefer not to say', value: 'Prefer not to say' }
];
