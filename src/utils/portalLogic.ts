import type {
  AcademicResult,
  CollegeEvent,
  CollegeInfo,
  FacultyMember,
  SportsAchievement,
  StoryQuoteFont,
  StudentMemory,
  TeachingLevel,
  TimelineCategory,
  TimelineMilestone,
} from '../types/portal';

export const FACULTY_PAGE_SIZE = 6;

export const TEACHING_LEVELS: TeachingLevel[] = [
  'Primary',
  'Middle School',
  'High School',
  'Science',
  'Commerce',
  'Arts',
];

export const DEFAULT_EVENT_CATEGORIES = [
  'Independence Day',
  'Republic Day',
  'Annual Day',
  'Cultural Events',
  'Farewell',
  'Other College Events',
];

export const TIMELINE_CATEGORIES: TimelineCategory[] = [
  'Establishment',
  'Academic',
  'Infrastructure',
  'Cultural',
  'Milestone',
];

export const ID_REGEX = /^[a-zA-Z0-9_-]+$/;

export type ConcreteStoryQuoteFont = Exclude<StoryQuoteFont, 'auto'>;

export const STORY_QUOTE_FONTS: StoryQuoteFont[] = [
  'auto',
  'editorial-serif',
  'handwritten-script',
  'modern-bold',
  'classic-italic',
  'minimal-mono',
];

const CONCRETE_STORY_FONTS: ConcreteStoryQuoteFont[] = [
  'editorial-serif',
  'handwritten-script',
  'modern-bold',
  'classic-italic',
  'minimal-mono',
];

export const STORY_FONT_META: Record<
  StoryQuoteFont,
  {
    label: string;
    sample: string;
    fontClass: string;
    className: string;
  }
> = {
  auto: {
    label: 'Auto Rotate',
    sample: 'Each story gets a distinct font automatically',
    fontClass: 'font-sans',
    className: 'italic font-medium text-base',
  },
  'editorial-serif': {
    label: 'Editorial Serif',
    sample: 'Timeless elegance in every word.',
    fontClass: 'story-font-editorial-serif',
    className: 'italic font-medium tracking-[-0.01em] text-[1.65rem] sm:text-4xl lg:text-[2.75rem] leading-snug',
  },
  'handwritten-script': {
    label: 'Handwritten Script',
    sample: 'Memories straight from the heart.',
    fontClass: 'story-font-handwritten-script',
    className: 'font-semibold tracking-[0.01em] text-[2.25rem] sm:text-5xl lg:text-[3.5rem] leading-[1.15]',
  },
  'modern-bold': {
    label: 'Modern Bold',
    sample: 'DREAM BIG. BUILD BOLDLY.',
    fontClass: 'story-font-modern-bold',
    className: 'font-bold tracking-[-0.025em] text-[1.6rem] sm:text-4xl lg:text-[2.65rem] leading-tight',
  },
  'classic-italic': {
    label: 'Classic Italic',
    sample: 'Quiet wisdom endures across years.',
    fontClass: 'story-font-classic-italic',
    className: 'italic font-semibold tracking-[0.01em] text-[1.85rem] sm:text-[2.75rem] lg:text-[3.2rem] leading-snug',
  },
  'minimal-mono': {
    label: 'Minimal Typewriter',
    sample: 'stay curious // stay kind.',
    fontClass: 'story-font-minimal-mono',
    className: 'font-medium tracking-[-0.02em] text-[1.18rem] sm:text-[1.75rem] lg:text-[2rem] leading-relaxed',
  },
};

export function resolveStoryQuoteFont(
  style: StoryQuoteFont | undefined,
  index = 0
): ConcreteStoryQuoteFont {
  if (style && style !== 'auto' && CONCRETE_STORY_FONTS.includes(style)) {
    return style;
  }
  const safeIdx = Math.abs(Math.floor(index));
  return CONCRETE_STORY_FONTS[safeIdx % CONCRETE_STORY_FONTS.length];
}

export function getFacultyAlignment(index: number): 'left' | 'right' {
  return index % 2 === 0 ? 'left' : 'right';
}

export function getPaginatedFaculty(
  facultyList: FacultyMember[],
  visibleCount: number
): {
  visible: FacultyMember[];
  hasMore: boolean;
  remainingCount: number;
  nextIncrement: number;
} {
  const sorted = [...facultyList].sort((a, b) => a.displayOrder - b.displayOrder);
  const clampedCount = Math.max(0, Math.min(visibleCount, sorted.length));
  const visible = sorted.slice(0, clampedCount);
  const remainingCount = Math.max(0, sorted.length - clampedCount);
  const nextIncrement = Math.min(FACULTY_PAGE_SIZE, remainingCount);
  return {
    visible,
    hasMore: remainingCount > 0,
    remainingCount,
    nextIncrement,
  };
}

export function filterEventsByCategory(
  events: CollegeEvent[],
  category: string
): CollegeEvent[] {
  if (!category || category === 'All') {
    return events;
  }
  return events.filter((ev) => ev.category === category);
}

export function getNextLightboxIndex(current: number, total: number): number {
  if (total <= 0) return 0;
  return (current + 1) % total;
}

export function getPrevLightboxIndex(current: number, total: number): number {
  if (total <= 0) return 0;
  return (current - 1 + total) % total;
}

export function getNextStoryIndex(current: number, total: number): number | null {
  if (total <= 0) return null;
  if (current + 1 >= total) return null;
  return current + 1;
}

export function getPrevStoryIndex(current: number, total: number): number {
  if (total <= 0) return 0;
  return Math.max(0, current - 1);
}

export function getCurrentAcademicResult(results: AcademicResult[]): AcademicResult | null {
  if (results.length === 0) return null;
  const markedCurrent = results.find((r) => r.isCurrent);
  if (markedCurrent) return markedCurrent;
  return [...results].sort((a, b) => b.academicYear.localeCompare(a.academicYear))[0];
}

export function sortAcademicResultsChronological(results: AcademicResult[]): AcademicResult[] {
  return [...results].sort((a, b) => a.academicYear.localeCompare(b.academicYear));
}

export function getBatchYears(students: StudentMemory[]): string[] {
  const years = Array.from(new Set(students.map((s) => s.batchYear)));
  return years.sort((a, b) => b.localeCompare(a));
}

export function filterStudentsByBatch(
  students: StudentMemory[],
  batchYear: string
): StudentMemory[] {
  const consented = students.filter((s) => s.consentConfirmed);
  if (!batchYear || batchYear === 'All') return consented;
  return consented.filter((s) => s.batchYear === batchYear);
}

export function sortTimelineChronological(milestones: TimelineMilestone[]): TimelineMilestone[] {
  return [...milestones].sort((a, b) => a.sortYear - b.sortYear);
}

export function getSportRankOrder(rank: string): number {
  const normalized = (rank ?? '').trim().toLowerCase();
  const explicitMatch = normalized.match(/(?:^|\b|#)(\d+)(?:st|nd|rd|th)?\b/);
  if (explicitMatch) {
    const parsed = parseInt(explicitMatch[1], 10);
    if (!Number.isNaN(parsed) && parsed > 0) return parsed;
  }
  if (normalized.includes('champion') || normalized.includes('gold') || normalized.includes('winner')) {
    return 1;
  }
  if (normalized.includes('runner') || normalized.includes('silver')) {
    return 2;
  }
  if (normalized.includes('bronze')) {
    return 3;
  }
  return 99;
}

export function sortSportsByLeaderboard(sports: SportsAchievement[]): SportsAchievement[] {
  return sports
    .map((item, idx) => ({ item, idx, order: getSportRankOrder(item.rank) }))
    .sort((a, b) => (a.order !== b.order ? a.order - b.order : a.idx - b.idx))
    .map((entry) => entry.item);
}

export function slugifyId(prefix: string, label: string): string {
  const clean = label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48);
  const rand = Math.random().toString(36).slice(2, 7);
  return `${prefix}_${clean || 'item'}_${rand}`;
}

export function validateStringRange(
  value: string | undefined,
  fieldLabel: string,
  min: number,
  max: number
): string | null {
  const trimmed = (value ?? '').trim();
  if (trimmed.length < min) {
    return `${fieldLabel} must be at least ${min} characters.`;
  }
  if (trimmed.length > max) {
    return `${fieldLabel} must be at most ${max} characters.`;
  }
  return null;
}

export function validateFacultyInput(input: Partial<FacultyMember>): string | null {
  return (
    validateStringRange(input.fullName, 'Full name', 2, 100) ||
    validateStringRange(input.subject, 'Subject', 2, 100) ||
    validateStringRange(input.department, 'Department', 2, 100) ||
    (!input.teachingLevel || !TEACHING_LEVELS.includes(input.teachingLevel)
      ? 'Please select a valid teaching level.'
      : null) ||
    validateStringRange(input.shortIntro, 'Short introduction', 10, 400) ||
    validateStringRange(input.qualifications, 'Qualifications', 2, 300) ||
    (typeof input.experienceYears !== 'number' ||
    Number.isNaN(input.experienceYears) ||
    input.experienceYears < 0 ||
    input.experienceYears > 70
      ? 'Experience years must be between 0 and 70.'
      : null) ||
    ((input.photoUrl ?? '').length > 1024 ? 'Photo URL exceeds 1024 characters.' : null)
  );
}

export function validateAcademicInput(input: Partial<AcademicResult>): string | null {
  const checkPct = (val: unknown, label: string) => {
    if (typeof val !== 'number' || Number.isNaN(val) || val < 0 || val > 100) {
      return `${label} must be between 0 and 100.`;
    }
    return null;
  };
  return (
    validateStringRange(input.academicYear, 'Academic year', 4, 20) ||
    checkPct(input.overallPassPercentage, 'Overall pass percentage') ||
    checkPct(input.sciencePassPercentage, 'Science pass percentage') ||
    checkPct(input.commercePassPercentage, 'Commerce pass percentage') ||
    checkPct(input.artsPassPercentage, 'Arts pass percentage') ||
    (typeof input.distinctionCount !== 'number' ||
    Number.isNaN(input.distinctionCount) ||
    input.distinctionCount < 0 ||
    input.distinctionCount > 5000
      ? 'Distinction count must be between 0 and 5000.'
      : null) ||
    validateStringRange(input.topScoreSummary, 'Top score summary', 4, 300) ||
    validateStringRange(input.achievementsNote, 'Achievements note', 4, 600)
  );
}

export function validateEventInput(input: Partial<CollegeEvent>): string | null {
  return (
    validateStringRange(input.title, 'Event title', 2, 140) ||
    validateStringRange(input.category, 'Category', 2, 60) ||
    validateStringRange(input.eventDate, 'Event date', 4, 40) ||
    validateStringRange(input.description, 'Description', 5, 600) ||
    ((input.coverImageUrl ?? '').length > 1024 ? 'Cover image URL exceeds 1024 characters.' : null)
  );
}

export function validateSportInput(input: Partial<SportsAchievement>): string | null {
  const validLevels = ['District', 'State', 'National', 'Inter-Collegiate'];
  return (
    validateStringRange(input.category, 'Sport category', 2, 60) ||
    validateStringRange(input.playerName, 'Player name', 2, 100) ||
    validateStringRange(input.competitionName, 'Competition name', 2, 140) ||
    (!input.level || !validLevels.includes(input.level) ? 'Select a valid competition level.' : null) ||
    validateStringRange(input.rank, 'Rank / medal', 1, 60) ||
    validateStringRange(input.year, 'Year', 4, 12) ||
    validateStringRange(input.verifiedDetails, 'Verified details', 4, 500)
  );
}

export function validateStudentInput(input: Partial<StudentMemory>): string | null {
  return (
    validateStringRange(input.fullName, 'Student name', 2, 100) ||
    validateStringRange(input.batchYear, 'Batch year', 4, 12) ||
    validateStringRange(input.stream, 'Academic stream', 2, 60) ||
    validateStringRange(input.motivationalMessage, 'Motivational message', 5, 500) ||
    (input.quoteFontStyle !== undefined && !STORY_QUOTE_FONTS.includes(input.quoteFontStyle)
      ? 'Please select a valid quote font style.'
      : null) ||
    (input.consentConfirmed !== true
      ? 'Student publication permission must be confirmed before publishing.'
      : null)
  );
}

export function validateTimelineInput(input: Partial<TimelineMilestone>): string | null {
  return (
    validateStringRange(input.year, 'Milestone year label', 4, 20) ||
    validateStringRange(input.title, 'Milestone title', 2, 140) ||
    (!input.category || !TIMELINE_CATEGORIES.includes(input.category)
      ? 'Select a valid milestone category.'
      : null) ||
    validateStringRange(input.description, 'Description', 5, 600) ||
    (typeof input.sortYear !== 'number' ||
    Number.isNaN(input.sortYear) ||
    input.sortYear < 1800 ||
    input.sortYear > 2100
      ? 'Sort year must be between 1800 and 2100.'
      : null)
  );
}

export function validateCollegeInfoInput(input: Partial<CollegeInfo>): string | null {
  return (
    validateStringRange(input.name, 'College name', 2, 120) ||
    validateStringRange(input.shortName, 'Short name', 2, 40) ||
    validateStringRange(input.tagline, 'Tagline', 4, 240) ||
    (typeof input.establishedYear !== 'number' ||
    Number.isNaN(input.establishedYear) ||
    input.establishedYear < 1800 ||
    input.establishedYear > 2100
      ? 'Established year must be between 1800 and 2100.'
      : null) ||
    validateStringRange(input.about, 'About college', 10, 1500) ||
    validateStringRange(input.address, 'Address', 5, 300) ||
    validateStringRange(input.email, 'Email', 5, 120) ||
    validateStringRange(input.phone, 'Phone', 5, 40)
  );
}
