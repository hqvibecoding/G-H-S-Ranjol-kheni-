import React, { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { MotionConfig } from 'framer-motion';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { Footer } from './components/layout/Footer';
import { Navbar } from './components/layout/Navbar';
import { EventsSection } from './components/sections/EventsSection';
import { FacultySection } from './components/sections/FacultySection';
import { HeroSection } from './components/sections/HeroSection';
import { SportsSection } from './components/sections/SportsSection';
import { StudentMemoriesSection } from './components/sections/StudentMemoriesSection';
import { TimelineSection } from './components/sections/TimelineSection';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { getSamplePortalData } from './data/sampleData';
import { auth } from './firebase';
import {
  checkIsAdminUser,
  clearCachedPortalData,
  getCachedPortalData,
  loadPortalData,
} from './services/portalService';
import type { PortalData } from './types/portal';

export default function App() {
  const [initialCache] = useState<PortalData | null>(() => getCachedPortalData());
  const [portalData, setPortalData] = useState<PortalData>(
    () => initialCache ?? getSamplePortalData()
  );
  // Render ready immediately when cached data exists; keep first-time cold load non-blocking
  const [loading, setLoading] = useState<boolean>(() => !initialCache);
  const [isAdminView, setIsAdminView] = useState<boolean>(false);

  const [authReady, setAuthReady] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [adminStatus, setAdminStatus] = useState<{
    isAdmin: boolean;
    role: 'super_admin' | 'editor' | null;
    isBootstrapped: boolean;
  }>({ isAdmin: false, role: null, isBootstrapped: false });

  const refreshData = useCallback(async (includeUnconsented = false, forceFresh = false) => {
    if (forceFresh) {
      clearCachedPortalData();
    }
    try {
      const data = await loadPortalData(includeUnconsented, forceFresh);
      setPortalData(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        const status = await checkIsAdminUser();
        setAdminStatus(status);
        await refreshData(status.isAdmin, status.isAdmin);
      } else {
        setAdminStatus({ isAdmin: false, role: null, isBootstrapped: false });
        await refreshData(false, false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, [refreshData]);

  const handleNavigateSection = useCallback(
    (sectionId: string) => {
      if (isAdminView) {
        setIsAdminView(false);
        window.setTimeout(() => {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
        }, 80);
      } else {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }
    },
    [isAdminView]
  );

  const handleToggleAdminView = () => {
    setIsAdminView((prev) => {
      const next = !prev;
      window.scrollTo({ top: 0, behavior: 'auto' });
      return next;
    });
  };

  return (
    <MotionConfig reducedMotion="user">
      <ErrorBoundary>
        <div className="min-h-screen flex flex-col">
          <Navbar
            brandTitle={portalData.collegeInfo.shortName}
            isAdminView={isAdminView}
            onToggleAdminView={handleToggleAdminView}
            onNavigateSection={handleNavigateSection}
          />

          <main className="flex-1">
            {isAdminView ? (
              <AdminDashboard
                user={currentUser}
                authReady={authReady}
                adminStatus={adminStatus}
                portalData={portalData}
                onRefreshData={refreshData}
                onExitAdmin={() => setIsAdminView(false)}
              />
            ) : (
              <>
                <HeroSection
                  collegeInfo={portalData.collegeInfo}
                  onExplore={() => handleNavigateSection('faculty')}
                />

                <FacultySection faculty={portalData.faculty} loading={loading} />

                <EventsSection
                  events={portalData.events}
                  categories={portalData.eventCategories}
                  loading={loading}
                />

                <SportsSection sports={portalData.sports} loading={loading} />

                <StudentMemoriesSection
                  students={portalData.students}
                  loading={loading}
                />

                <TimelineSection
                  milestones={portalData.timeline}
                  loading={loading}
                />
              </>
            )}
          </main>

          {!isAdminView && (
            <Footer
              collegeInfo={portalData.collegeInfo}
              onNavigateSection={handleNavigateSection}
              onOpenAdmin={() => {
                setIsAdminView(true);
                window.scrollTo({ top: 0, behavior: 'auto' });
              }}
            />
          )}
        </div>
      </ErrorBoundary>
    </MotionConfig>
  );
}
