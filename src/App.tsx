import React, { useState, useEffect } from 'react';
import { PageView, RegistrationRecord, MeetingInfo } from './types';
import { upcomingMeeting, initialMeetings } from './data/meetingData';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { MeetingSection } from './components/MeetingSection';
import { RegistrationPage } from './components/RegistrationPage';
import { SuccessScreen } from './components/SuccessScreen';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { VideoBackground } from './components/VideoBackground';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AdminLogin } from './components/admin/AdminLogin';
import { subscribeToMeetings } from './services/meetingService';
import { subscribeToRegistrations } from './services/registrationService';
import { subscribeToAuthState, getCurrentAdmin, AdminUser } from './services/authService';

export default function App() {
  // Determine initial page from URL path or hash
  const getInitialPage = (): PageView => {
    const path = window.location.pathname.toLowerCase();
    const hash = window.location.hash.toLowerCase();
    if (path.includes('admin') || hash.includes('admin')) return 'admin';
    if (path.includes('meeting') || hash.includes('meeting')) return 'meeting';
    if (path.includes('register') || hash.includes('register')) return 'register';
    if (path.includes('contact') || hash.includes('contact')) return 'contact';
    return 'home';
  };

  const [currentPage, setCurrentPage] = useState<PageView>(getInitialPage());
  const [meetings, setMeetings] = useState<MeetingInfo[]>(initialMeetings);
  const [selectedMeeting, setSelectedMeeting] = useState<MeetingInfo | null>(null);
  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([]);
  const [adminUser, setAdminUser] = useState<AdminUser | null>(getCurrentAdmin());
  const [firestorePermissionError, setFirestorePermissionError] = useState(false);
  const [retrySyncCounter, setRetrySyncCounter] = useState(0);
  
  const [lastRegistration, setLastRegistration] = useState<{
    record: RegistrationRecord;
    savedToDb: boolean;
    dbError?: string;
  } | null>(null);

  // 1. Subscribe to Real-time Meetings from Firestore (re-subscribes on auth state change)
  useEffect(() => {
    const unsubscribe = subscribeToMeetings(
      (loadedMeetings) => {
        setFirestorePermissionError(false);
        if (loadedMeetings && loadedMeetings.length > 0) {
          setMeetings(loadedMeetings);
          // If current selected meeting was deleted or modified, update it
          setSelectedMeeting((prev) => {
            if (!prev) return loadedMeetings[0];
            const updated = loadedMeetings.find(m => m.id === prev.id);
            return updated || loadedMeetings[0];
          });
        }
      },
      (error) => {
        if (error?.code === 'permission-denied' || error?.message?.includes('Missing or insufficient permissions')) {
          setFirestorePermissionError(true);
        }
      }
    );

    return () => {
      unsubscribe();
    };
  }, [adminUser?.uid, retrySyncCounter]);

  // 2. Subscribe to Real-time Registrations from Firestore ONLY when an authenticated admin is logged in
  useEffect(() => {
    if (!adminUser) {
      setRegistrations([]);
      return;
    }

    const unsubscribe = subscribeToRegistrations(
      (records) => {
        setFirestorePermissionError(false);
        setRegistrations(records);
      },
      undefined,
      (error) => {
        if (error?.code === 'permission-denied' || error?.message?.includes('Missing or insufficient permissions')) {
          setFirestorePermissionError(true);
        }
      }
    );

    return () => {
      unsubscribe();
    };
  }, [adminUser, retrySyncCounter]);

  // 3. Subscribe to Firebase Auth state
  useEffect(() => {
    const unsubscribe = subscribeToAuthState((user) => {
      setAdminUser(user);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  // 4. Listen for browser back/forward and hash changes
  useEffect(() => {
    window.scrollTo(0, 0);
    const handlePopState = () => {
      const page = getInitialPage();
      setCurrentPage(page);
      window.scrollTo(0, 0);
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handlePopState);
    };
  }, []);

  // Active meeting for public views
  const activeMeeting = selectedMeeting || (meetings.length > 0 ? meetings[0] : upcomingMeeting);

  // Navigation handler
  const handleNavigate = (page: PageView) => {
    setCurrentPage(page);
    try {
      if (page === 'admin') {
        window.history.pushState(null, '', '#admin');
      } else if (page === 'home') {
        window.history.pushState(null, '', window.location.pathname);
      } else {
        window.history.pushState(null, '', `#${page}`);
      }
    } catch (e) {
      // Safe fallback
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRegistrationSuccess = (
    record: RegistrationRecord,
    savedToDb: boolean,
    dbError?: string
  ) => {
    setLastRegistration({ record, savedToDb, dbError });
    setCurrentPage('success');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRegisterAnother = () => {
    setCurrentPage('register');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleScrollToMeeting = () => {
    const meetingElem = document.getElementById('meeting-section');
    if (meetingElem) {
      meetingElem.scrollIntoView({ behavior: 'smooth' });
    } else {
      handleNavigate('meeting');
    }
  };

  // If viewing the Admin Panel
  if (currentPage === 'admin') {
    if (adminUser) {
      return (
        <div className="relative min-h-screen">
          <VideoBackground />
          <AdminDashboard
            adminUser={adminUser}
            meetings={meetings}
            registrations={registrations}
            firestorePermissionError={firestorePermissionError}
            onRetrySync={() => setRetrySyncCounter((c) => c + 1)}
            onLogout={() => {
              setAdminUser(null);
              handleNavigate('home');
            }}
            onNavigatePublic={handleNavigate}
            onSelectMeetingForPublicView={(meeting) => {
              setSelectedMeeting(meeting);
              handleNavigate('meeting');
            }}
          />
        </div>
      );
    }

    // If unauthenticated, render the secure Admin Login form
    return (
      <div className="relative min-h-screen">
        <VideoBackground />
        <AdminLogin
          onLoginSuccess={() => {
            setAdminUser(getCurrentAdmin());
            setCurrentPage('admin');
          }}
          onNavigate={handleNavigate}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full max-w-full flex flex-col bg-transparent text-[#ffe600] selection:bg-[#ffe600] selection:text-[#420404] font-sans relative overflow-x-hidden">
      {/* Full-Screen Video Background with Themed Overlay */}
      <VideoBackground />
      
      {/* Navigation Header */}
      <Navbar 
        currentPage={currentPage} 
        onNavigate={handleNavigate} 
        isAdminLoggedIn={!!adminUser}
      />

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-full relative z-10 overflow-x-hidden">
        {/* Page 1: Home View */}
        {currentPage === 'home' && (
          <>
            <Hero 
              meeting={activeMeeting}
              registrations={registrations}
              onNavigate={handleNavigate} 
              onScrollToMeeting={handleScrollToMeeting} 
            />
            <MeetingSection 
              meeting={activeMeeting} 
              allMeetings={meetings}
              registrations={registrations}
              onSelectMeeting={setSelectedMeeting}
              onNavigate={handleNavigate} 
            />
            <ContactSection />
          </>
        )}

        {/* Page 2: Dedicated Meeting Details View */}
        {currentPage === 'meeting' && (
          <>
            <MeetingSection 
              meeting={activeMeeting} 
              allMeetings={meetings}
              registrations={registrations}
              onSelectMeeting={setSelectedMeeting}
              onNavigate={handleNavigate} 
              isStandalonePage={true}
            />
            <ContactSection />
          </>
        )}

        {/* Page 3: Separate Registration Page */}
        {currentPage === 'register' && (
          <RegistrationPage 
            onNavigate={handleNavigate} 
            onSuccess={handleRegistrationSuccess}
            meetings={meetings}
            initialSelectedMeeting={activeMeeting}
          />
        )}

        {/* Page 4: Success Screen */}
        {currentPage === 'success' && lastRegistration && (
          <SuccessScreen 
            record={lastRegistration.record} 
            savedToFirestore={lastRegistration.savedToDb}
            dbError={lastRegistration.dbError}
            onNavigate={handleNavigate}
            onRegisterAnother={handleRegisterAnother}
          />
        )}

        {/* Page 5: Contact View */}
        {currentPage === 'contact' && (
          <div className="min-h-[75vh] flex flex-col justify-center">
            <ContactSection />
          </div>
        )}
      </main>

      {/* Footer */}
      <Footer onNavigate={handleNavigate} />
    </div>
  );
}
