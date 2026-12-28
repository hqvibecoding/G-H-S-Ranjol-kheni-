import React, { useEffect, useState } from 'react';
import { signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  AlertCircle,
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Database,
  Edit3,
  GraduationCap,
  Info,
  Lock,
  LogIn,
  LogOut,
  Milestone,
  Plus,
  Save,
  Settings,
  Shield,
  ShieldCheck,
  Trash2,
  Type,
  Users,
  X,
} from 'lucide-react';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  auth,
  googleProvider,
} from '../../firebase';
import {
  createEventCategory,
  deleteAcademicResult,
  deleteEvent,
  deleteEventCategory,
  deleteFaculty,
  deleteSport,
  deleteStudent,
  deleteTimeline,
  initializeDatabaseWithSampleData,
  listAdmins,
  removeAdminRole,
  saveCollegeInfo,
  upsertAcademicResult,
  upsertAdminRole,
  upsertEvent,
  upsertFaculty,
  upsertSport,
  upsertStudent,
  upsertTimeline,
} from '../../services/portalService';
import type {
  AcademicResult,
  AdminUser,
  CollegeEvent,
  CollegeInfo,
  FacultyMember,
  PortalData,
  SportLevel,
  SportsAchievement,
  StoryQuoteFont,
  StudentMemory,
  TeachingLevel,
  TimelineCategory,
  TimelineMilestone,
} from '../../types/portal';
import {
  DEFAULT_EVENT_CATEGORIES,
  STORY_FONT_META,
  STORY_QUOTE_FONTS,
  TEACHING_LEVELS,
  TIMELINE_CATEGORIES,
  slugifyId,
  validateAcademicInput,
  validateCollegeInfoInput,
  validateEventInput,
  validateFacultyInput,
  validateSportInput,
  validateStudentInput,
  validateTimelineInput,
} from '../../utils/portalLogic';
import { GlassModal } from '../ui/GlassModal';
import { AdminImageField } from './AdminImageField';

type AdminTab =
  | 'overview'
  | 'faculty'
  | 'academics'
  | 'events'
  | 'sports'
  | 'students'
  | 'timeline'
  | 'settings';

interface AdminDashboardProps {
  user: User | null;
  authReady: boolean;
  adminStatus: {
    isAdmin: boolean;
    role: 'super_admin' | 'editor' | null;
    isBootstrapped: boolean;
  };
  portalData: PortalData;
  onRefreshData: (includeUnconsented?: boolean, forceFresh?: boolean) => Promise<void>;
  onExitAdmin: () => void;
}

export function AdminDashboard({
  user,
  authReady,
  adminStatus,
  portalData,
  onRefreshData,
  onExitAdmin,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const [confirmState, setConfirmState] = useState<{
    title: string;
    message: string;
    onConfirm: () => Promise<void>;
  } | null>(null);

  // Admins list (for Super Admin)
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [newAdminForm, setNewAdminForm] = useState<{
    uid: string;
    email: string;
    displayName: string;
    role: 'super_admin' | 'editor';
  }>({ uid: '', email: '', displayName: '', role: 'editor' });

  // Faculty Form State
  const [editingFacultyId, setEditingFacultyId] = useState<string | null>(null);
  const [facultyForm, setFacultyForm] = useState({
    fullName: '',
    subject: '',
    department: '',
    teachingLevel: 'Science' as TeachingLevel,
    shortIntro: '',
    qualifications: '',
    degreesText: '',
    experienceYears: 5,
    achievements: '',
    verifiedDetails: '',
    photoUrl: '',
    displayOrder: 1,
  });

  // Academic Result Form State
  const [editingAcademicId, setEditingAcademicId] = useState<string | null>(null);
  const [academicForm, setAcademicForm] = useState({
    academicYear: '2026-2027',
    overallPassPercentage: 98.5,
    sciencePassPercentage: 99.0,
    commercePassPercentage: 98.2,
    artsPassPercentage: 97.8,
    distinctionCount: 175,
    topScoreSummary: '',
    achievementsNote: '',
    isCurrent: true,
  });

  // Event Form State
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [eventForm, setEventForm] = useState({
    title: '',
    category: 'Annual Day',
    eventDate: '2026-03-15',
    description: '',
    coverImageUrl: '',
    galleryUrlsText: '',
  });
  const [galleryPhotoDraft, setGalleryPhotoDraft] = useState('');
  const [newCategoryName, setNewCategoryName] = useState('');

  // Sports Form State
  const [editingSportId, setEditingSportId] = useState<string | null>(null);
  const [sportForm, setSportForm] = useState({
    category: 'Athletics',
    playerName: '',
    competitionName: '',
    level: 'State' as SportLevel,
    rank: '',
    year: '2026',
    playerPhotoUrl: '',
    awardPhotoUrl: '',
    verifiedDetails: '',
  });

  // Student Form State
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [studentForm, setStudentForm] = useState({
    fullName: '',
    batchYear: '2026',
    stream: 'Science',
    motivationalMessage: '',
    quoteFontStyle: 'auto' as StoryQuoteFont,
    photoUrl: '',
    consentConfirmed: false,
  });

  // Timeline Form State
  const [editingTimelineId, setEditingTimelineId] = useState<string | null>(null);
  const [timelineForm, setTimelineForm] = useState({
    year: '2026',
    title: '',
    category: 'Milestone' as TimelineCategory,
    description: '',
    sortYear: 2026,
  });

  // College Info Form State
  const [collegeForm, setCollegeForm] = useState<CollegeInfo>(portalData.collegeInfo);

  useEffect(() => {
    setCollegeForm(portalData.collegeInfo);
  }, [portalData.collegeInfo]);

  useEffect(() => {
    if (adminStatus.isBootstrapped) {
      listAdmins()
        .then(setAdmins)
        .catch(() => {
          /* ignore */
        });
    }
  }, [adminStatus.isBootstrapped]);

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 4500);
  };

  const handleGoogleSignIn = async () => {
    try {
      setBusyAction('signin');
      await signInWithPopup(auth, googleProvider);
      await onRefreshData(true, true);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    await onRefreshData(false, true);
    showToast('success', 'Signed out from administrator session.');
  };

  const handleLockAndExit = () => {
    onExitAdmin();
  };

  const handleInitializeCloud = async () => {
    try {
      setBusyAction('init');
      await initializeDatabaseWithSampleData();
      await onRefreshData(true, true);
      showToast('success', 'Cloud Firestore initialized with editable sample records.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to initialize database.');
    } finally {
      setBusyAction(null);
    }
  };

  // Unauthenticated or Unauthorized Gate
  if (!authReady) {
    return (
      <div className="min-h-screen pt-24 pb-16 px-4 flex items-center justify-center">
        <div className="glass-surface-strong rounded-3xl p-8 max-w-md w-full text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl mx-auto skeleton-shimmer" />
          <div className="h-6 w-48 mx-auto rounded skeleton-shimmer" />
          <div className="h-4 w-64 mx-auto rounded skeleton-shimmer" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen pt-24 pb-16 px-4 flex items-center justify-center">
        <div className="glass-surface-strong rounded-3xl p-8 sm:p-10 max-w-lg w-full text-center space-y-6">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-800 mx-auto">
            <Shield className="w-7 h-7" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-widest text-blue-800">
              Restricted Institutional Access
            </p>
            <h1 className="font-display text-3xl font-semibold text-slate-950">
              Administrator Sign-In
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Public visitors can explore all published college pages, but editing faculty profiles, results, galleries, or student batch memories requires verified administrator authentication.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={busyAction === 'signin'}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-blue-900 transition-colors disabled:opacity-60"
            >
              <LogIn className="w-4 h-4" aria-hidden="true" />
              {busyAction === 'signin' ? 'Signing in...' : 'Sign in with Google'}
            </button>
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center justify-center px-5 py-3 rounded-xl glass-surface text-slate-700 text-sm font-medium hover:bg-white transition-colors"
            >
              Return to Portal
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!adminStatus.isAdmin) {
    return (
      <div className="min-h-screen pt-24 pb-16 px-4 flex items-center justify-center">
        <div className="glass-surface-strong rounded-3xl p-8 sm:p-10 max-w-lg w-full text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-800 mx-auto">
            <AlertCircle className="w-7 h-7" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-3xl font-semibold text-slate-950">
              Administrator Role Required
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Signed in as <span className="font-medium text-slate-900">{user.email}</span> (UID:{' '}
              <span className="font-mono-tabular text-xs">{user.uid}</span>). This account does not have editor or administrator permissions for the college portal.
            </p>
            <p className="text-xs text-slate-500">
              Contact the portal super administrator ({BOOTSTRAPPED_ADMIN_EMAIL}) to authorize your UID.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition-colors"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              Sign Out
            </button>
            <button
              type="button"
              onClick={onExitAdmin}
              className="px-5 py-2.5 rounded-xl glass-surface text-slate-700 text-sm font-medium hover:bg-white transition-colors"
            >
              Return to Portal
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Event Category list for Event Form
  const availableCategories = Array.from(
    new Set([
      ...DEFAULT_EVENT_CATEGORIES,
      ...portalData.eventCategories.map((c) => c.name),
    ])
  );

  // Handlers
  const submitFaculty = async (e: React.FormEvent) => {
    e.preventDefault();
    const degrees = facultyForm.degreesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 10);

    const payload: FacultyMember = {
      id: editingFacultyId ?? slugifyId('fac', facultyForm.fullName),
      fullName: facultyForm.fullName.trim(),
      subject: facultyForm.subject.trim(),
      department: facultyForm.department.trim(),
      teachingLevel: facultyForm.teachingLevel,
      shortIntro: facultyForm.shortIntro.trim(),
      qualifications: facultyForm.qualifications.trim(),
      degreesAndCerts: degrees.length > 0 ? degrees : [facultyForm.qualifications.trim()],
      experienceYears: Number(facultyForm.experienceYears),
      achievements: facultyForm.achievements.trim(),
      verifiedDetails: facultyForm.verifiedDetails.trim(),
      photoUrl: facultyForm.photoUrl.trim(),
      portraitTheme: 'slate-lapis',
      displayOrder: Number(facultyForm.displayOrder) || portalData.faculty.length + 1,
      isSample: false,
    };

    const err = validateFacultyInput(payload);
    if (err) {
      showToast('error', err);
      return;
    }

    try {
      setBusyAction('faculty');
      await upsertFaculty(payload, !editingFacultyId);
      await onRefreshData(true, true);
      setEditingFacultyId(null);
      setFacultyForm({
        fullName: '',
        subject: '',
        department: '',
        teachingLevel: 'Science',
        shortIntro: '',
        qualifications: '',
        degreesText: '',
        experienceYears: 5,
        achievements: '',
        verifiedDetails: '',
        photoUrl: '',
        displayOrder: portalData.faculty.length + 2,
      });
      showToast('success', 'Faculty profile saved to Firestore.');
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : 'Failed to save faculty.');
    } finally {
      setBusyAction(null);
    }
  };

  const submitAcademic = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: AcademicResult = {
      id: editingAcademicId ?? slugifyId('acad', academicForm.academicYear),
      academicYear: academicForm.academicYear.trim(),
      overallPassPercentage: Number(academicForm.overallPassPercentage),
      sciencePassPercentage: Number(academicForm.sciencePassPercentage),
      commercePassPercentage: Number(academicForm.commercePassPercentage),
      artsPassPercentage: Number(academicForm.artsPassPercentage),
      distinctionCount: Number(academicForm.distinctionCount),
      topScoreSummary: academicForm.topScoreSummary.trim(),
      achievementsNote: academicForm.achievementsNote.trim(),
      isCurrent: academicForm.isCurrent,
      isSample: false,
    };
    const err = validateAcademicInput(payload);
    if (err) {
      showToast('error', err);
      return;
    }
    try {
      setBusyAction('academic');
      await upsertAcademicResult(payload, !editingAcademicId);
      await onRefreshData(true, true);
      setEditingAcademicId(null);
      showToast('success', 'Academic performance record saved.');
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : 'Failed to save academic result.');
    } finally {
      setBusyAction(null);
    }
  };

  const submitEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    const gallery = eventForm.galleryUrlsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 20);
    if (eventForm.coverImageUrl.trim() && !gallery.includes(eventForm.coverImageUrl.trim())) {
      gallery.unshift(eventForm.coverImageUrl.trim());
    }

    const payload: CollegeEvent = {
      id: editingEventId ?? slugifyId('evt', eventForm.title),
      title: eventForm.title.trim(),
      category: eventForm.category.trim(),
      eventDate: eventForm.eventDate.trim(),
      description: eventForm.description.trim(),
      coverImageUrl: eventForm.coverImageUrl.trim(),
      galleryImages: gallery.slice(0, 20),
      isSample: false,
    };

    const err = validateEventInput(payload);
    if (err) {
      showToast('error', err);
      return;
    }

    try {
      setBusyAction('event');
      await upsertEvent(payload, !editingEventId);
      await onRefreshData(true, true);
      setEditingEventId(null);
      setEventForm({
        title: '',
        category: 'Annual Day',
        eventDate: '2026-03-15',
        description: '',
        coverImageUrl: '',
        galleryUrlsText: '',
      });
      showToast('success', 'College event saved.');
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : 'Failed to save event.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleAddCategory = async () => {
    const clean = newCategoryName.trim();
    if (clean.length < 2 || clean.length > 60) {
      showToast('error', 'Category name must be 2–60 characters.');
      return;
    }
    try {
      setBusyAction('category');
      await createEventCategory({
        id: slugifyId('cat', clean),
        name: clean,
        displayOrder: portalData.eventCategories.length + 1,
      });
      setNewCategoryName('');
      await onRefreshData(true, true);
      showToast('success', `Added category "${clean}".`);
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : 'Failed to add category.');
    } finally {
      setBusyAction(null);
    }
  };

  const submitSport = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: SportsAchievement = {
      id: editingSportId ?? slugifyId('spt', sportForm.playerName),
      category: sportForm.category.trim(),
      playerName: sportForm.playerName.trim(),
      competitionName: sportForm.competitionName.trim(),
      level: sportForm.level,
      rank: sportForm.rank.trim(),
      year: sportForm.year.trim(),
      playerPhotoUrl: sportForm.playerPhotoUrl.trim(),
      awardPhotoUrl: sportForm.awardPhotoUrl.trim(),
      verifiedDetails: sportForm.verifiedDetails.trim(),
      isSample: false,
    };

    const err = validateSportInput(payload);
    if (err) {
      showToast('error', err);
      return;
    }

    try {
      setBusyAction('sport');
      await upsertSport(payload, !editingSportId);
      await onRefreshData(true, true);
      setEditingSportId(null);
      setSportForm({
        category: 'Athletics',
        playerName: '',
        competitionName: '',
        level: 'State',
        rank: '',
        year: '2026',
        playerPhotoUrl: '',
        awardPhotoUrl: '',
        verifiedDetails: '',
      });
      showToast('success', 'Sports achievement saved.');
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : 'Failed to save sports honor.');
    } finally {
      setBusyAction(null);
    }
  };

  const submitStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: StudentMemory = {
      id: editingStudentId ?? slugifyId('stu', studentForm.fullName),
      fullName: studentForm.fullName.trim(),
      batchYear: studentForm.batchYear.trim(),
      stream: studentForm.stream.trim(),
      motivationalMessage: studentForm.motivationalMessage.trim(),
      quoteFontStyle: studentForm.quoteFontStyle,
      photoUrl: studentForm.photoUrl.trim(),
      portraitTheme: 'ivory-blue',
      consentConfirmed: studentForm.consentConfirmed,
      isSample: false,
    };

    const err = validateStudentInput(payload);
    if (err) {
      showToast('error', err);
      return;
    }

    try {
      setBusyAction('student');
      await upsertStudent(payload, !editingStudentId);
      await onRefreshData(true, true);
      setEditingStudentId(null);
      setStudentForm({
        fullName: '',
        batchYear: '2026',
        stream: 'Science',
        motivationalMessage: '',
        quoteFontStyle: 'auto',
        photoUrl: '',
        consentConfirmed: false,
      });
      showToast('success', 'Student batch memory saved.');
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : 'Failed to save student memory.');
    } finally {
      setBusyAction(null);
    }
  };

  const submitTimeline = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: TimelineMilestone = {
      id: editingTimelineId ?? slugifyId('tl', timelineForm.year),
      year: timelineForm.year.trim(),
      title: timelineForm.title.trim(),
      category: timelineForm.category,
      description: timelineForm.description.trim(),
      sortYear: Number(timelineForm.sortYear),
      isSample: false,
    };

    const err = validateTimelineInput(payload);
    if (err) {
      showToast('error', err);
      return;
    }

    try {
      setBusyAction('timeline');
      await upsertTimeline(payload, !editingTimelineId);
      await onRefreshData(true, true);
      setEditingTimelineId(null);
      setTimelineForm({
        year: '2026',
        title: '',
        category: 'Milestone',
        description: '',
        sortYear: 2026,
      });
      showToast('success', 'Timeline milestone saved.');
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : 'Failed to save timeline milestone.');
    } finally {
      setBusyAction(null);
    }
  };

  const submitCollegeInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned: CollegeInfo = {
      ...collegeForm,
      establishedYear: Number(collegeForm.establishedYear),
    };
    const err = validateCollegeInfoInput(cleaned);
    if (err) {
      showToast('error', err);
      return;
    }
    try {
      setBusyAction('settings');
      await saveCollegeInfo(cleaned);
      await onRefreshData(true, true);
      showToast('success', 'College identity & settings updated.');
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : 'Failed to update college info.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminForm.uid.trim() || !newAdminForm.email.trim() || !newAdminForm.displayName.trim()) {
      showToast('error', 'UID, email, and display name are required.');
      return;
    }
    try {
      setBusyAction('adminRole');
      await upsertAdminRole({
        uid: newAdminForm.uid.trim(),
        email: newAdminForm.email.trim(),
        displayName: newAdminForm.displayName.trim(),
        role: newAdminForm.role,
      });
      const updated = await listAdmins();
      setAdmins(updated);
      setNewAdminForm({ uid: '', email: '', displayName: '', role: 'editor' });
      showToast('success', 'Authorized administrator added.');
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : 'Failed to add administrator.');
    } finally {
      setBusyAction(null);
    }
  };

  const tabs: { id: AdminTab; label: string; icon: React.ElementType }[] = [
    { id: 'overview', label: 'Overview', icon: Database },
    { id: 'settings', label: 'Hero & Info', icon: Settings },
    { id: 'faculty', label: 'Faculty', icon: BookOpen },
    { id: 'events', label: 'Gallery', icon: Calendar },
    { id: 'students', label: 'Stories', icon: GraduationCap },
    { id: 'sports', label: 'Sports', icon: ShieldCheck },
    { id: 'timeline', label: 'History', icon: Milestone },
    { id: 'academics', label: 'Academics', icon: Award },
  ];

  const stepGuide: {
    step: string;
    title: string;
    desc: string;
    tab: AdminTab;
    stat: string;
  }[] = [
    {
      step: 'Step 1',
      title: 'Hero & College Info',
      desc: 'Update college name, hero campus photo, contact details & upload keys.',
      tab: 'settings',
      stat: collegeForm.heroImageUrl ? 'Hero Set' : 'Needs Photo',
    },
    {
      step: 'Step 2',
      title: 'Faculty Profiles',
      desc: 'Upload portraits, choose teaching level, subject, bio & experience.',
      tab: 'faculty',
      stat: `${portalData.faculty.length} Profiles`,
    },
    {
      step: 'Step 3',
      title: 'Live Events Gallery',
      desc: 'Add event covers and append multiple photos directly to each gallery.',
      tab: 'events',
      stat: `${portalData.events.length} Events`,
    },
    {
      step: 'Step 4',
      title: 'Stories & Quote Fonts',
      desc: 'Add student photo, motivation line & pick distinct story typography.',
      tab: 'students',
      stat: `${portalData.students.length} Stories`,
    },
    {
      step: 'Step 5',
      title: 'Sports Honors Podium',
      desc: 'Upload 1st, 2nd & 3rd place champion photos and competition details.',
      tab: 'sports',
      stat: `${portalData.sports.length} Honors`,
    },
    {
      step: 'Step 6',
      title: 'College History',
      desc: 'Add or edit chronological milestones in the college timeline.',
      tab: 'timeline',
      stat: `${portalData.timeline.length} Milestones`,
    },
  ];

  return (
    <div className="min-h-screen pt-20 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 left-4 right-4 sm:left-auto sm:right-6 z-50 glass-surface-strong rounded-2xl px-4 sm:px-5 py-3 flex items-center gap-3 sm:max-w-md border ${
            toast.type === 'success'
              ? 'border-blue-200 text-slate-900'
              : 'border-red-200 text-red-900'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-blue-700 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
          )}
          <span className="text-xs sm:text-sm font-medium">{toast.message}</span>
        </div>
      )}

      {/* Admin Top Header Card */}
      <div className="glass-surface-strong rounded-3xl p-5 sm:p-8 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1 font-semibold text-blue-800">
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              {adminStatus.role === 'super_admin' ? 'Super Administrator' : 'Portal Editor'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{user.email}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-semibold text-slate-950 leading-tight">
            College Portal Admin Studio
          </h1>
          <p className="text-xs text-slate-500">
            Private workspace protected by verified admin sign-in & Cloud Firestore access rules.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {!portalData.isCloudInitialized && (
            <button
              type="button"
              onClick={handleInitializeCloud}
              disabled={busyAction === 'init'}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-700 text-white text-xs sm:text-sm font-medium hover:bg-blue-800 transition-colors disabled:opacity-60"
            >
              <Database className="w-4 h-4" />
              {busyAction === 'init' ? 'Syncing...' : 'Sync Cloud DB'}
            </button>
          )}
          <button
            type="button"
            onClick={handleLockAndExit}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-medium hover:bg-blue-900 transition-colors"
          >
            <Lock className="w-3.5 h-3.5" />
            Lock & Exit
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs sm:text-sm font-medium hover:bg-slate-50 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Smooth Mobile Horizontal Scrollable Tab Strip */}
      <div
        className="flex flex-nowrap items-center gap-1 p-1.5 rounded-2xl bg-slate-200/70 border border-slate-200/80 mb-6 sm:mb-8 overflow-x-auto hide-scrollbar"
        role="tablist"
        aria-label="Admin management sections"
      >
        {tabs.map((t) => {
          const Icon = t.icon;
          const isSelected = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                isSelected
                  ? 'bg-white text-slate-950 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {!portalData.isCloudInitialized && (
            <div className="glass-surface rounded-2xl p-5 sm:p-6 border border-blue-200 bg-blue-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h2 className="text-sm font-semibold text-slate-900">
                    Database Awaiting Initial Sync
                  </h2>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Click “Sync Sample to Firestore” once so all sample sections are stored in your live database and editable permanently.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleInitializeCloud}
                disabled={busyAction === 'init'}
                className="px-4 py-2.5 rounded-xl bg-blue-700 text-white text-xs font-medium hover:bg-blue-800 transition-colors shrink-0"
              >
                {busyAction === 'init' ? 'Syncing...' : 'Sync Sample to Firestore'}
              </button>
            </div>
          )}

          {/* Step-by-Step Control Center Cards */}
          <div className="space-y-3">
            <h2 className="font-display text-2xl font-semibold text-slate-950">
              Step-by-Step Portal Controls
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {stepGuide.map((item) => (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => setActiveTab(item.tab)}
                  className="group glass-surface rounded-2xl p-5 text-left hover:bg-white transition-all border border-white hover:border-blue-200 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-medium">
                      <span className="uppercase tracking-[0.14em] text-blue-800 font-semibold">
                        {item.step}
                      </span>
                      <span className="font-mono-tabular text-slate-500">{item.stat}</span>
                    </div>
                    <h3 className="font-display text-xl font-semibold text-slate-950">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-900 group-hover:text-blue-800">
                    Open Editor
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            {[
              { label: 'Faculty Profiles', count: portalData.faculty.length },
              { label: 'Events & Galleries', count: portalData.events.length },
              { label: 'Student Stories', count: portalData.students.length },
              {
                label: 'Cloud Status',
                count: portalData.isCloudInitialized ? 'Synced' : 'Preview',
              },
            ].map((stat) => (
              <div key={stat.label} className="glass-surface rounded-2xl p-4 sm:p-5">
                <p className="text-[11px] sm:text-xs text-slate-500">{stat.label}</p>
                <p className="font-mono-tabular text-xl sm:text-2xl font-semibold text-slate-950 mt-1">
                  {stat.count}
                </p>
              </div>
            ))}
          </div>

          {adminStatus.isBootstrapped && (
            <div className="glass-surface rounded-3xl p-6 sm:p-8 space-y-6">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-700" />
                <h2 className="font-display text-2xl font-semibold text-slate-950">
                  Authorized Administrators
                </h2>
              </div>

              <form onSubmit={handleAddAdmin} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input
                  type="text"
                  placeholder="Firebase User UID"
                  value={newAdminForm.uid}
                  onChange={(e) => setNewAdminForm((p) => ({ ...p, uid: e.target.value }))}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                />
                <input
                  type="email"
                  placeholder="Email address"
                  value={newAdminForm.email}
                  onChange={(e) => setNewAdminForm((p) => ({ ...p, email: e.target.value }))}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                />
                <input
                  type="text"
                  placeholder="Display name"
                  value={newAdminForm.displayName}
                  onChange={(e) =>
                    setNewAdminForm((p) => ({ ...p, displayName: e.target.value }))
                  }
                  className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                />
                <div className="flex gap-2">
                  <select
                    value={newAdminForm.role}
                    onChange={(e) =>
                      setNewAdminForm((p) => ({
                        ...p,
                        role: e.target.value as 'super_admin' | 'editor',
                      }))
                    }
                    className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm flex-1"
                  >
                    <option value="editor">Editor</option>
                    <option value="super_admin">Super Admin</option>
                  </select>
                  <button
                    type="submit"
                    disabled={busyAction === 'adminRole'}
                    className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-blue-900"
                  >
                    Add
                  </button>
                </div>
              </form>

              {admins.length > 0 && (
                <div className="divide-y divide-slate-200/70">
                  {admins.map((adm) => (
                    <div
                      key={adm.uid}
                      className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm"
                    >
                      <div>
                        <span className="font-medium text-slate-900">{adm.displayName}</span>{' '}
                        <span className="text-slate-500">· {adm.email}</span>{' '}
                        <span className="text-xs font-mono-tabular text-blue-800">
                          · {adm.role}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmState({
                            title: 'Revoke Admin Access',
                            message: `Remove administrator permissions for ${adm.email}?`,
                            onConfirm: async () => {
                              await removeAdminRole(adm.uid);
                              setAdmins(await listAdmins());
                              showToast('success', 'Administrator removed.');
                            },
                          })
                        }
                        className="text-xs text-red-600 hover:text-red-800 font-medium"
                      >
                        Revoke
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* FACULTY MANAGEMENT TAB */}
      {activeTab === 'faculty' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={submitFaculty}
            className="lg:col-span-5 glass-surface-strong rounded-3xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold text-slate-950">
                {editingFacultyId ? 'Edit Faculty Profile' : 'Add Faculty Profile'}
              </h2>
              {editingFacultyId && (
                <button
                  type="button"
                  onClick={() => setEditingFacultyId(null)}
                  className="text-xs text-slate-500 hover:text-slate-900"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={facultyForm.fullName}
                  onChange={(e) => setFacultyForm((p) => ({ ...p, fullName: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Teaching Level *
                </label>
                <select
                  value={facultyForm.teachingLevel}
                  onChange={(e) =>
                    setFacultyForm((p) => ({
                      ...p,
                      teachingLevel: e.target.value as TeachingLevel,
                    }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                >
                  {TEACHING_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Subject Taught *
                </label>
                <input
                  type="text"
                  required
                  value={facultyForm.subject}
                  onChange={(e) => setFacultyForm((p) => ({ ...p, subject: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Department *
                </label>
                <input
                  type="text"
                  required
                  value={facultyForm.department}
                  onChange={(e) => setFacultyForm((p) => ({ ...p, department: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Qualifications *
                </label>
                <input
                  type="text"
                  required
                  value={facultyForm.qualifications}
                  onChange={(e) =>
                    setFacultyForm((p) => ({ ...p, qualifications: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Experience (Yrs)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={70}
                    value={facultyForm.experienceYears}
                    onChange={(e) =>
                      setFacultyForm((p) => ({
                        ...p,
                        experienceYears: Number(e.target.value),
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Order</label>
                  <input
                    type="number"
                    min={1}
                    max={999}
                    value={facultyForm.displayOrder}
                    onChange={(e) =>
                      setFacultyForm((p) => ({ ...p, displayOrder: Number(e.target.value) }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Short Professional Introduction *
              </label>
              <textarea
                rows={3}
                required
                value={facultyForm.shortIntro}
                onChange={(e) => setFacultyForm((p) => ({ ...p, shortIntro: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Degrees & Certifications (one per line)
              </label>
              <textarea
                rows={3}
                value={facultyForm.degreesText}
                onChange={(e) => setFacultyForm((p) => ({ ...p, degreesText: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Professional Achievements
              </label>
              <textarea
                rows={2}
                value={facultyForm.achievements}
                onChange={(e) => setFacultyForm((p) => ({ ...p, achievements: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Additional Verified Info
              </label>
              <input
                type="text"
                value={facultyForm.verifiedDetails}
                onChange={(e) =>
                  setFacultyForm((p) => ({ ...p, verifiedDetails: e.target.value }))
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              />
            </div>

            <AdminImageField
              label="Faculty Portrait Photograph"
              value={facultyForm.photoUrl}
              onChange={(url) => setFacultyForm((p) => ({ ...p, photoUrl: url }))}
              cloudName={collegeForm.cloudinaryCloudName}
              uploadPreset={collegeForm.cloudinaryUploadPreset}
              fallbackType="faculty"
              previewName={facultyForm.fullName || 'Faculty'}
              onErrorToast={(msg) => showToast('error', msg)}
            />

            <button
              type="submit"
              disabled={busyAction === 'faculty'}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-blue-900 transition-colors disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              {busyAction === 'faculty'
                ? 'Saving...'
                : editingFacultyId
                ? 'Update Faculty Profile'
                : 'Add Faculty Profile'}
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {portalData.faculty.map((f) => (
              <div
                key={f.id}
                className="glass-surface rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono-tabular">#{f.displayOrder}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-blue-800 font-medium">{f.teachingLevel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{f.department}</span>
                  </div>
                  <h3 className="font-display text-xl font-semibold text-slate-950">
                    {f.fullName}
                  </h3>
                  <p className="text-xs text-slate-600">
                    {f.subject} · {f.qualifications}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingFacultyId(f.id);
                      setFacultyForm({
                        fullName: f.fullName,
                        subject: f.subject,
                        department: f.department,
                        teachingLevel: f.teachingLevel,
                        shortIntro: f.shortIntro,
                        qualifications: f.qualifications,
                        degreesText: f.degreesAndCerts.join('\n'),
                        experienceYears: f.experienceYears,
                        achievements: f.achievements ?? '',
                        verifiedDetails: f.verifiedDetails ?? '',
                        photoUrl: f.photoUrl ?? '',
                        displayOrder: f.displayOrder,
                      });
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:text-blue-800"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setConfirmState({
                        title: 'Delete Faculty Profile',
                        message: `Remove ${f.fullName} from the faculty directory?`,
                        onConfirm: async () => {
                          await deleteFaculty(f.id);
                          await onRefreshData(true, true);
                          showToast('success', 'Faculty profile deleted.');
                        },
                      })
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-200 bg-red-50/70 text-xs font-medium text-red-700 hover:bg-red-100"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ACADEMICS MANAGEMENT TAB */}
      {activeTab === 'academics' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={submitAcademic}
            className="lg:col-span-5 glass-surface-strong rounded-3xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold text-slate-950">
                {editingAcademicId ? 'Edit Academic Year' : 'Add Academic Result'}
              </h2>
              {editingAcademicId && (
                <button
                  type="button"
                  onClick={() => setEditingAcademicId(null)}
                  className="text-xs text-slate-500"
                >
                  Cancel
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Academic Year *
                </label>
                <input
                  type="text"
                  required
                  value={academicForm.academicYear}
                  onChange={(e) =>
                    setAcademicForm((p) => ({ ...p, academicYear: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Distinction Count *
                </label>
                <input
                  type="number"
                  min={0}
                  max={5000}
                  required
                  value={academicForm.distinctionCount}
                  onChange={(e) =>
                    setAcademicForm((p) => ({
                      ...p,
                      distinctionCount: Number(e.target.value),
                    }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Overall Pass %
                </label>
                <input
                  type="number"
                  step="0.1"
                  min={0}
                  max={100}
                  value={academicForm.overallPassPercentage}
                  onChange={(e) =>
                    setAcademicForm((p) => ({
                      ...p,
                      overallPassPercentage: Number(e.target.value),
                    }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Science Pass %
                </label>
                <input
                  type="number"
                  step="0.1"
                  min={0}
                  max={100}
                  value={academicForm.sciencePassPercentage}
                  onChange={(e) =>
                    setAcademicForm((p) => ({
                      ...p,
                      sciencePassPercentage: Number(e.target.value),
                    }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Commerce Pass %
                </label>
                <input
                  type="number"
                  step="0.1"
                  min={0}
                  max={100}
                  value={academicForm.commercePassPercentage}
                  onChange={(e) =>
                    setAcademicForm((p) => ({
                      ...p,
                      commercePassPercentage: Number(e.target.value),
                    }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Arts Pass %</label>
                <input
                  type="number"
                  step="0.1"
                  min={0}
                  max={100}
                  value={academicForm.artsPassPercentage}
                  onChange={(e) =>
                    setAcademicForm((p) => ({
                      ...p,
                      artsPassPercentage: Number(e.target.value),
                    }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Top Score Summary *
              </label>
              <input
                type="text"
                required
                value={academicForm.topScoreSummary}
                onChange={(e) =>
                  setAcademicForm((p) => ({ ...p, topScoreSummary: e.target.value }))
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Academic Achievements Note *
              </label>
              <textarea
                rows={3}
                required
                value={academicForm.achievementsNote}
                onChange={(e) =>
                  setAcademicForm((p) => ({ ...p, achievementsNote: e.target.value }))
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              />
            </div>

            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={academicForm.isCurrent}
                onChange={(e) =>
                  setAcademicForm((p) => ({ ...p, isCurrent: e.target.checked }))
                }
              />
              Mark as featured current academic year
            </label>

            <button
              type="submit"
              disabled={busyAction === 'academic'}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-blue-900 transition-colors"
            >
              <Save className="w-4 h-4" />
              {busyAction === 'academic' ? 'Saving...' : 'Save Academic Record'}
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {portalData.academicResults.map((res) => (
              <div
                key={res.id}
                className="glass-surface rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="text-xs text-blue-800 font-mono-tabular font-semibold">
                    {res.academicYear} {res.isCurrent ? '· Featured Current' : ''}
                  </div>
                  <h3 className="font-display text-xl font-semibold text-slate-950">
                    Overall {res.overallPassPercentage}% · {res.distinctionCount} Distinctions
                  </h3>
                  <p className="text-xs text-slate-600 font-mono-tabular">
                    Science {res.sciencePassPercentage}% · Commerce {res.commercePassPercentage}% · Arts{' '}
                    {res.artsPassPercentage}%
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingAcademicId(res.id);
                      setAcademicForm({
                        academicYear: res.academicYear,
                        overallPassPercentage: res.overallPassPercentage,
                        sciencePassPercentage: res.sciencePassPercentage,
                        commercePassPercentage: res.commercePassPercentage,
                        artsPassPercentage: res.artsPassPercentage,
                        distinctionCount: res.distinctionCount,
                        topScoreSummary: res.topScoreSummary,
                        achievementsNote: res.achievementsNote,
                        isCurrent: res.isCurrent,
                      });
                    }}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setConfirmState({
                        title: 'Delete Academic Record',
                        message: `Delete performance data for ${res.academicYear}?`,
                        onConfirm: async () => {
                          await deleteAcademicResult(res.id);
                          await onRefreshData(true, true);
                          showToast('success', 'Academic record deleted.');
                        },
                      })
                    }
                    className="px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 text-xs font-medium text-red-700"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* EVENTS MANAGEMENT TAB */}
      {activeTab === 'events' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-6">
            <form
              onSubmit={submitEvent}
              className="glass-surface-strong rounded-3xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-semibold text-slate-950">
                  {editingEventId ? 'Edit College Event' : 'Add College Event'}
                </h2>
                {editingEventId && (
                  <button
                    type="button"
                    onClick={() => setEditingEventId(null)}
                    className="text-xs text-slate-500"
                  >
                    Cancel
                  </button>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Event Title *</label>
                <input
                  type="text"
                  required
                  value={eventForm.title}
                  onChange={(e) => setEventForm((p) => ({ ...p, title: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Category *</label>
                  <select
                    value={eventForm.category}
                    onChange={(e) => setEventForm((p) => ({ ...p, category: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                  >
                    {availableCategories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Date *</label>
                  <input
                    type="date"
                    required
                    value={eventForm.eventDate}
                    onChange={(e) => setEventForm((p) => ({ ...p, eventDate: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={eventForm.description}
                  onChange={(e) => setEventForm((p) => ({ ...p, description: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                />
              </div>

              <AdminImageField
                label="Cover Image"
                value={eventForm.coverImageUrl}
                onChange={(url) => setEventForm((p) => ({ ...p, coverImageUrl: url }))}
                cloudName={collegeForm.cloudinaryCloudName}
                uploadPreset={collegeForm.cloudinaryUploadPreset}
                fallbackType="event"
                previewName={eventForm.title || 'Event'}
                onErrorToast={(msg) => showToast('error', msg)}
              />

              <div className="space-y-3 pt-2 border-t border-slate-200/70">
                <AdminImageField
                  label="Add Photo to Live Gallery (Upload or Pick Preset)"
                  value={galleryPhotoDraft}
                  onChange={(url) => setGalleryPhotoDraft(url)}
                  cloudName={collegeForm.cloudinaryCloudName}
                  uploadPreset={collegeForm.cloudinaryUploadPreset}
                  fallbackType="event"
                  previewName="Gallery Photo"
                  onErrorToast={(msg) => showToast('error', msg)}
                />
                <button
                  type="button"
                  onClick={() => {
                    const trimmed = galleryPhotoDraft.trim();
                    if (!trimmed) {
                      showToast('error', 'Upload, paste, or select a photo before adding.');
                      return;
                    }
                    const current = eventForm.galleryUrlsText
                      .split('\n')
                      .map((s) => s.trim())
                      .filter(Boolean);
                    if (current.length >= 20) {
                      showToast('error', 'Maximum 20 gallery photos per event.');
                      return;
                    }
                    if (!current.includes(trimmed)) {
                      setEventForm((p) => ({
                        ...p,
                        galleryUrlsText: [...current, trimmed].join('\n'),
                      }));
                    }
                    setGalleryPhotoDraft('');
                    showToast('success', 'Photo added to event gallery list. Save Event to publish.');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-blue-200 bg-blue-50/70 hover:bg-blue-100 text-xs font-semibold text-blue-900 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Photo to Gallery List
                </button>

                {/* Visual Thumbnail Strip of Added Gallery Photos */}
                {(() => {
                  const urls = eventForm.galleryUrlsText
                    .split('\n')
                    .map((s) => s.trim())
                    .filter(Boolean);
                  if (urls.length === 0) return null;
                  return (
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-medium text-slate-600">
                        Gallery Photos ({urls.length}/20)
                      </p>
                      <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
                        {urls.map((url, idx) => (
                          <div
                            key={`${url}-${idx}`}
                            className="relative aspect-square rounded-xl overflow-hidden border border-slate-200 bg-slate-100 group"
                          >
                            <img
                              src={url}
                              alt={`Gallery ${idx + 1}`}
                              className="w-full h-full object-cover"
                            />
                            <button
                              type="button"
                              aria-label={`Remove gallery photo ${idx + 1}`}
                              onClick={() => {
                                const next = urls.filter((_, i) => i !== idx);
                                setEventForm((p) => ({ ...p, galleryUrlsText: next.join('\n') }));
                              }}
                              className="absolute top-1 right-1 w-5 h-5 rounded-full bg-slate-950/75 text-white flex items-center justify-center hover:bg-red-600 transition-colors"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}

                <details className="text-xs text-slate-500">
                  <summary className="cursor-pointer hover:text-slate-800 font-medium">
                    Edit gallery URLs as text (optional)
                  </summary>
                  <textarea
                    rows={3}
                    value={eventForm.galleryUrlsText}
                    onChange={(e) =>
                      setEventForm((p) => ({ ...p, galleryUrlsText: e.target.value }))
                    }
                    placeholder="https://... (one URL per line)"
                    className="mt-2 w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-900"
                  />
                </details>
              </div>

              <button
                type="submit"
                disabled={busyAction === 'event'}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-blue-900 transition-colors"
              >
                <Save className="w-4 h-4" />
                {busyAction === 'event' ? 'Saving...' : 'Save Event'}
              </button>
            </form>

            {/* Create Custom Event Category */}
            <div className="glass-surface rounded-3xl p-6 space-y-4">
              <h3 className="font-display text-xl font-semibold text-slate-950">
                Create Event Category
              </h3>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. Science Symposium"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                />
                <button
                  type="button"
                  onClick={handleAddCategory}
                  disabled={busyAction === 'category'}
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-medium hover:bg-blue-900"
                >
                  <Plus className="w-4 h-4" />
                  Add
                </button>
              </div>
              {portalData.eventCategories.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {portalData.eventCategories.map((cat) => (
                    <div
                      key={cat.id}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs text-slate-700"
                    >
                      <span>{cat.name}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmState({
                            title: 'Delete Event Category',
                            message: `Remove category "${cat.name}"?`,
                            onConfirm: async () => {
                              await deleteEventCategory(cat.id);
                              await onRefreshData(true, true);
                              showToast('success', 'Category deleted.');
                            },
                          })
                        }
                        aria-label={`Delete ${cat.name}`}
                        className="text-slate-400 hover:text-red-600"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 space-y-3">
            {portalData.events.map((ev) => (
              <div
                key={ev.id}
                className="glass-surface rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="text-xs text-slate-500">
                    <span className="text-blue-800 font-medium">{ev.category}</span> ·{' '}
                    <span className="font-mono-tabular">{ev.eventDate}</span> ·{' '}
                    {ev.galleryImages.length} photos
                  </div>
                  <h3 className="font-display text-xl font-semibold text-slate-950">{ev.title}</h3>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingEventId(ev.id);
                      setEventForm({
                        title: ev.title,
                        category: ev.category,
                        eventDate: ev.eventDate,
                        description: ev.description,
                        coverImageUrl: ev.coverImageUrl ?? '',
                        galleryUrlsText: ev.galleryImages.join('\n'),
                      });
                    }}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setConfirmState({
                        title: 'Delete Event',
                        message: `Remove "${ev.title}" from the event gallery?`,
                        onConfirm: async () => {
                          await deleteEvent(ev.id);
                          await onRefreshData(true, true);
                          showToast('success', 'Event deleted.');
                        },
                      })
                    }
                    className="px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 text-xs font-medium text-red-700"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SPORTS MANAGEMENT TAB */}
      {activeTab === 'sports' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={submitSport}
            className="lg:col-span-5 glass-surface-strong rounded-3xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold text-slate-950">
                {editingSportId ? 'Edit Sports Honor' : 'Add Sports Achievement'}
              </h2>
              {editingSportId && (
                <button
                  type="button"
                  onClick={() => setEditingSportId(null)}
                  className="text-xs text-slate-500"
                >
                  Cancel
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Sport Category *
                </label>
                <input
                  type="text"
                  required
                  value={sportForm.category}
                  onChange={(e) => setSportForm((p) => ({ ...p, category: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Level *</label>
                <select
                  value={sportForm.level}
                  onChange={(e) =>
                    setSportForm((p) => ({ ...p, level: e.target.value as SportLevel }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                >
                  {(['District', 'State', 'National', 'Inter-Collegiate'] as SportLevel[]).map(
                    (lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    )
                  )}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Player / Team Name *
              </label>
              <input
                type="text"
                required
                value={sportForm.playerName}
                onChange={(e) => setSportForm((p) => ({ ...p, playerName: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Competition Name *
              </label>
              <input
                type="text"
                required
                value={sportForm.competitionName}
                onChange={(e) =>
                  setSportForm((p) => ({ ...p, competitionName: e.target.value }))
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-700">
                Championship Placement Quick Select
              </label>
              <div className="flex flex-wrap gap-1.5">
                {[
                  '1st Place · Gold Medal',
                  '2nd Place · Silver Medal',
                  '3rd Place · Bronze Medal',
                  '4th Place · Finalist',
                  '5th Place · Finalist',
                ].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setSportForm((p) => ({ ...p, rank: preset }))}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                      sportForm.rank === preset
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300'
                    }`}
                  >
                    {preset.split(' · ')[0]}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Rank / Medal *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 1st Place · Gold Medal"
                  value={sportForm.rank}
                  onChange={(e) => setSportForm((p) => ({ ...p, rank: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Year *</label>
                <input
                  type="text"
                  required
                  value={sportForm.year}
                  onChange={(e) => setSportForm((p) => ({ ...p, year: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Verified Accomplishment Details *
              </label>
              <textarea
                rows={3}
                required
                value={sportForm.verifiedDetails}
                onChange={(e) =>
                  setSportForm((p) => ({ ...p, verifiedDetails: e.target.value }))
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              />
            </div>

            <AdminImageField
              label="Champion Portrait / Upload Photo (1st, 2nd, 3rd & Rankings)"
              value={sportForm.playerPhotoUrl}
              onChange={(url) =>
                setSportForm((p) => ({ ...p, playerPhotoUrl: url, awardPhotoUrl: url }))
              }
              cloudName={collegeForm.cloudinaryCloudName}
              uploadPreset={collegeForm.cloudinaryUploadPreset}
              fallbackType="sport"
              previewName={sportForm.playerName || 'Champion'}
              onErrorToast={(msg) => showToast('error', msg)}
            />

            <button
              type="submit"
              disabled={busyAction === 'sport'}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-blue-900 transition-colors"
            >
              <Save className="w-4 h-4" />
              {busyAction === 'sport' ? 'Saving...' : 'Save Sports Achievement'}
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {portalData.sports.map((sp) => (
              <div
                key={sp.id}
                className="glass-surface rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="text-xs text-slate-500">
                    <span className="text-blue-800 font-medium">{sp.category}</span> · {sp.level} ·{' '}
                    <span className="font-mono-tabular">{sp.year}</span>
                  </div>
                  <h3 className="font-display text-xl font-semibold text-slate-950">
                    {sp.playerName} — {sp.rank}
                  </h3>
                  <p className="text-xs text-slate-600">{sp.competitionName}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSportId(sp.id);
                      setSportForm({
                        category: sp.category,
                        playerName: sp.playerName,
                        competitionName: sp.competitionName,
                        level: sp.level,
                        rank: sp.rank,
                        year: sp.year,
                        playerPhotoUrl: sp.playerPhotoUrl ?? '',
                        awardPhotoUrl: sp.awardPhotoUrl ?? '',
                        verifiedDetails: sp.verifiedDetails,
                      });
                    }}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setConfirmState({
                        title: 'Delete Sports Honor',
                        message: `Remove sports record for ${sp.playerName}?`,
                        onConfirm: async () => {
                          await deleteSport(sp.id);
                          await onRefreshData(true, true);
                          showToast('success', 'Sports achievement deleted.');
                        },
                      })
                    }
                    className="px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 text-xs font-medium text-red-700"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* STUDENTS BATCH MEMORIES TAB */}
      {activeTab === 'students' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={submitStudent}
            className="lg:col-span-5 glass-surface-strong rounded-3xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold text-slate-950">
                {editingStudentId ? 'Edit Student Memory' : 'Add Student Memory'}
              </h2>
              {editingStudentId && (
                <button
                  type="button"
                  onClick={() => setEditingStudentId(null)}
                  className="text-xs text-slate-500"
                >
                  Cancel
                </button>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Student Full Name *
              </label>
              <input
                type="text"
                required
                value={studentForm.fullName}
                onChange={(e) => setStudentForm((p) => ({ ...p, fullName: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Batch Year *</label>
                <input
                  type="text"
                  required
                  value={studentForm.batchYear}
                  onChange={(e) => setStudentForm((p) => ({ ...p, batchYear: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Stream *</label>
                <input
                  type="text"
                  required
                  value={studentForm.stream}
                  onChange={(e) => setStudentForm((p) => ({ ...p, stream: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Individual Motivational Message *
              </label>
              <textarea
                rows={3}
                required
                value={studentForm.motivationalMessage}
                onChange={(e) =>
                  setStudentForm((p) => ({ ...p, motivationalMessage: e.target.value }))
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              />
            </div>

            {/* Multiple Quote Font Style Picker with Live Typography Previews */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
                <Type className="w-3.5 h-3.5 text-blue-700" aria-hidden="true" />
                <span>Story Quote Font Style</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {STORY_QUOTE_FONTS.map((fontKey) => {
                  const meta = STORY_FONT_META[fontKey];
                  const selected = studentForm.quoteFontStyle === fontKey;
                  return (
                    <button
                      key={fontKey}
                      type="button"
                      onClick={() =>
                        setStudentForm((p) => ({ ...p, quoteFontStyle: fontKey }))
                      }
                      className={`text-left p-2.5 rounded-xl border transition-all ${
                        selected
                          ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                          : 'bg-white text-slate-800 border-slate-200 hover:border-blue-300'
                      }`}
                    >
                      <p className="text-[11px] font-semibold tracking-wide">{meta.label}</p>
                      <p
                        className={`mt-1 text-sm leading-snug truncate ${meta.fontClass} ${
                          selected ? 'text-white/90' : 'text-slate-600'
                        }`}
                      >
                        {studentForm.motivationalMessage.trim().slice(0, 26) || meta.sample.slice(0, 26)}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <AdminImageField
              label="Student Circular Portrait"
              value={studentForm.photoUrl}
              onChange={(url) => setStudentForm((p) => ({ ...p, photoUrl: url }))}
              cloudName={collegeForm.cloudinaryCloudName}
              uploadPreset={collegeForm.cloudinaryUploadPreset}
              fallbackType="student"
              previewName={studentForm.fullName || 'Student'}
              onErrorToast={(msg) => showToast('error', msg)}
            />

            <label className="flex items-start gap-2.5 text-xs text-slate-700 bg-blue-50/70 border border-blue-100 rounded-xl p-3">
              <input
                type="checkbox"
                checked={studentForm.consentConfirmed}
                onChange={(e) =>
                  setStudentForm((p) => ({ ...p, consentConfirmed: e.target.checked }))
                }
                className="mt-0.5"
              />
              <span>
                I confirm verified student/guardian permission has been obtained to publish this photograph and message.
              </span>
            </label>

            <button
              type="submit"
              disabled={busyAction === 'student'}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-blue-900 transition-colors"
            >
              <Save className="w-4 h-4" />
              {busyAction === 'student' ? 'Saving...' : 'Save Student Profile'}
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {portalData.students.map((st) => (
              <div
                key={st.id}
                className="glass-surface rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 font-mono-tabular">
                    <span>Batch {st.batchYear}</span>
                    <span aria-hidden="true">·</span>
                    <span>{st.stream}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-blue-800 font-sans font-medium">
                      {STORY_FONT_META[st.quoteFontStyle ?? 'auto'].label}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-semibold text-slate-950">
                    {st.fullName}
                  </h3>
                  <p className="text-xs text-slate-600 line-clamp-2">
                    “{st.motivationalMessage}”
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingStudentId(st.id);
                      setStudentForm({
                        fullName: st.fullName,
                        batchYear: st.batchYear,
                        stream: st.stream,
                        motivationalMessage: st.motivationalMessage,
                        quoteFontStyle: st.quoteFontStyle ?? 'auto',
                        photoUrl: st.photoUrl ?? '',
                        consentConfirmed: st.consentConfirmed,
                      });
                    }}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setConfirmState({
                        title: 'Delete Student Memory',
                        message: `Remove batch memory for ${st.fullName}?`,
                        onConfirm: async () => {
                          await deleteStudent(st.id);
                          await onRefreshData(true, true);
                          showToast('success', 'Student memory deleted.');
                        },
                      })
                    }
                    className="px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 text-xs font-medium text-red-700"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TIMELINE MANAGEMENT TAB */}
      {activeTab === 'timeline' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={submitTimeline}
            className="lg:col-span-5 glass-surface-strong rounded-3xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold text-slate-950">
                {editingTimelineId ? 'Edit Milestone' : 'Add Timeline Milestone'}
              </h2>
              {editingTimelineId && (
                <button
                  type="button"
                  onClick={() => setEditingTimelineId(null)}
                  className="text-xs text-slate-500"
                >
                  Cancel
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Year Label *</label>
                <input
                  type="text"
                  required
                  value={timelineForm.year}
                  onChange={(e) => setTimelineForm((p) => ({ ...p, year: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Sort Year *</label>
                <input
                  type="number"
                  min={1800}
                  max={2100}
                  required
                  value={timelineForm.sortYear}
                  onChange={(e) =>
                    setTimelineForm((p) => ({ ...p, sortYear: Number(e.target.value) }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Category *</label>
              <select
                value={timelineForm.category}
                onChange={(e) =>
                  setTimelineForm((p) => ({
                    ...p,
                    category: e.target.value as TimelineCategory,
                  }))
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              >
                {TIMELINE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Title *</label>
              <input
                type="text"
                required
                value={timelineForm.title}
                onChange={(e) => setTimelineForm((p) => ({ ...p, title: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Verified Milestone Description *
              </label>
              <textarea
                rows={3}
                required
                value={timelineForm.description}
                onChange={(e) => setTimelineForm((p) => ({ ...p, description: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={busyAction === 'timeline'}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-blue-900 transition-colors"
            >
              <Save className="w-4 h-4" />
              {busyAction === 'timeline' ? 'Saving...' : 'Save Milestone'}
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {portalData.timeline.map((tl) => (
              <div
                key={tl.id}
                className="glass-surface rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="text-xs text-slate-500">
                    <span className="font-mono-tabular font-semibold text-blue-800">{tl.year}</span>{' '}
                    · {tl.category}
                  </div>
                  <h3 className="font-display text-xl font-semibold text-slate-950">{tl.title}</h3>
                  <p className="text-xs text-slate-600 line-clamp-2">{tl.description}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingTimelineId(tl.id);
                      setTimelineForm({
                        year: tl.year,
                        title: tl.title,
                        category: tl.category,
                        description: tl.description,
                        sortYear: tl.sortYear,
                      });
                    }}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setConfirmState({
                        title: 'Delete Milestone',
                        message: `Remove "${tl.title}" (${tl.year}) from timeline?`,
                        onConfirm: async () => {
                          await deleteTimeline(tl.id);
                          await onRefreshData(true, true);
                          showToast('success', 'Timeline milestone deleted.');
                        },
                      })
                    }
                    className="px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 text-xs font-medium text-red-700"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* COLLEGE INFO & CLOUDINARY SETTINGS TAB */}
      {activeTab === 'settings' && (
        <form
          onSubmit={submitCollegeInfo}
          className="glass-surface-strong rounded-3xl p-6 sm:p-8 max-w-4xl space-y-6"
        >
          <h2 className="font-display text-2xl font-semibold text-slate-950">
            Institutional Identity & Media Settings
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                College Full Name *
              </label>
              <input
                type="text"
                required
                value={collegeForm.name}
                onChange={(e) => setCollegeForm((p) => ({ ...p, name: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Navbar Short Name *
              </label>
              <input
                type="text"
                required
                value={collegeForm.shortName}
                onChange={(e) => setCollegeForm((p) => ({ ...p, shortName: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">Hero Tagline *</label>
              <input
                type="text"
                required
                value={collegeForm.tagline}
                onChange={(e) => setCollegeForm((p) => ({ ...p, tagline: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Established Year *
              </label>
              <input
                type="number"
                min={1800}
                max={2100}
                required
                value={collegeForm.establishedYear}
                onChange={(e) =>
                  setCollegeForm((p) => ({ ...p, establishedYear: Number(e.target.value) }))
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">About College *</label>
            <textarea
              rows={3}
              required
              value={collegeForm.about}
              onChange={(e) => setCollegeForm((p) => ({ ...p, about: e.target.value }))}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Contact Email *
              </label>
              <input
                type="email"
                required
                value={collegeForm.email}
                onChange={(e) => setCollegeForm((p) => ({ ...p, email: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Phone *</label>
              <input
                type="text"
                required
                value={collegeForm.phone}
                onChange={(e) => setCollegeForm((p) => ({ ...p, phone: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Website URL</label>
              <input
                type="url"
                value={collegeForm.websiteUrl ?? ''}
                onChange={(e) => setCollegeForm((p) => ({ ...p, websiteUrl: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Campus Address *</label>
            <input
              type="text"
              required
              value={collegeForm.address}
              onChange={(e) => setCollegeForm((p) => ({ ...p, address: e.target.value }))}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
            />
          </div>

          <AdminImageField
            label="Hero Campus Photograph"
            value={collegeForm.heroImageUrl ?? ''}
            onChange={(url) => setCollegeForm((p) => ({ ...p, heroImageUrl: url }))}
            cloudName={collegeForm.cloudinaryCloudName}
            uploadPreset={collegeForm.cloudinaryUploadPreset}
            fallbackType="campus"
            previewName={collegeForm.name}
            onErrorToast={(msg) => showToast('error', msg)}
          />

          <div className="pt-4 border-t border-slate-200/80 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Cloudinary Cloud Name (Optional for direct file upload)
              </label>
              <input
                type="text"
                value={collegeForm.cloudinaryCloudName ?? ''}
                onChange={(e) =>
                  setCollegeForm((p) => ({ ...p, cloudinaryCloudName: e.target.value }))
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Cloudinary Unsigned Upload Preset
              </label>
              <input
                type="text"
                value={collegeForm.cloudinaryUploadPreset ?? ''}
                onChange={(e) =>
                  setCollegeForm((p) => ({ ...p, cloudinaryUploadPreset: e.target.value }))
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={collegeForm.isSamplePreview}
              onChange={(e) =>
                setCollegeForm((p) => ({ ...p, isSamplePreview: e.target.checked }))
              }
            />
            Display “Sample Institutional Preview” label in Hero & Footer
          </label>

          <button
            type="submit"
            disabled={busyAction === 'settings'}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-blue-900 transition-colors"
          >
            <Save className="w-4 h-4" />
            {busyAction === 'settings' ? 'Saving...' : 'Save College Information'}
          </button>
        </form>
      )}

      {/* Confirmation Dialog */}
      <GlassModal
        open={Boolean(confirmState)}
        onClose={() => setConfirmState(null)}
        title={confirmState?.title ?? 'Confirm Action'}
        maxWidthClass="max-w-md"
      >
        {confirmState && (
          <div className="space-y-6">
            <p className="text-sm text-slate-600 leading-relaxed">{confirmState.message}</p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmState(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const fn = confirmState.onConfirm;
                  setConfirmState(null);
                  try {
                    await fn();
                  } catch (err) {
                    showToast(
                      'error',
                      err instanceof Error ? err.message : 'Action failed.'
                    );
                  }
                }}
                className="px-4 py-2 rounded-xl bg-red-600 text-white text-sm font-medium hover:bg-red-700"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        )}
      </GlassModal>
    </div>
  );
}
