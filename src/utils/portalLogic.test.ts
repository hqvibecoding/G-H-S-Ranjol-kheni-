import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FACULTY_PAGE_SIZE,
  filterEventsByCategory,
  filterStudentsByBatch,
  getBatchYears,
  getCurrentAcademicResult,
  getFacultyAlignment,
  getNextLightboxIndex,
  getPaginatedFaculty,
  getPrevLightboxIndex,
  slugifyId,
  sortSportsByLeaderboard,
  sortTimelineChronological,
  validateAcademicInput,
  validateFacultyInput,
  validateStudentInput,
} from './portalLogic';
import type {
  AcademicResult,
  CollegeEvent,
  FacultyMember,
  SportsAchievement,
  StudentMemory,
  TimelineMilestone,
} from '../types/portal';

const mockFaculty = (n: number): FacultyMember[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `f_${i + 1}`,
    fullName: `Faculty Member ${i + 1}`,
    subject: 'Physics',
    department: 'Natural Sciences',
    teachingLevel: 'Science',
    shortIntro: 'Dedicated educator inspiring critical inquiry across cohorts.',
    qualifications: 'M.Sc., B.Ed.',
    degreesAndCerts: ['M.Sc. Physics'],
    experienceYears: 10 + i,
    displayOrder: i + 1,
    isSample: true,
  }));

test('faculty alternating alignment alternates left on even index and right on odd index', () => {
  assert.equal(getFacultyAlignment(0), 'left');
  assert.equal(getFacultyAlignment(1), 'right');
  assert.equal(getFacultyAlignment(2), 'left');
  assert.equal(getFacultyAlignment(3), 'right');
});

test('faculty pagination displays 6 initially and reveals next 6 without duplicates', () => {
  const list = mockFaculty(14);
  const page1 = getPaginatedFaculty(list, FACULTY_PAGE_SIZE);
  assert.equal(page1.visible.length, 6);
  assert.equal(page1.hasMore, true);
  assert.equal(page1.remainingCount, 8);
  assert.equal(page1.nextIncrement, 6);

  const page2 = getPaginatedFaculty(list, FACULTY_PAGE_SIZE * 2);
  assert.equal(page2.visible.length, 12);
  assert.equal(page2.hasMore, true);
  assert.equal(page2.remainingCount, 2);
  assert.equal(page2.nextIncrement, 2);

  const page3 = getPaginatedFaculty(list, FACULTY_PAGE_SIZE * 3);
  assert.equal(page3.visible.length, 14);
  assert.equal(page3.hasMore, false);
  assert.equal(new Set(page3.visible.map((f) => f.id)).size, 14);
});

test('lightbox navigation wraps cleanly forwards and backwards', () => {
  assert.equal(getNextLightboxIndex(0, 4), 1);
  assert.equal(getNextLightboxIndex(3, 4), 0);
  assert.equal(getPrevLightboxIndex(0, 4), 3);
  assert.equal(getPrevLightboxIndex(2, 4), 1);
});

test('event filtering matches exact category or returns all', () => {
  const events: CollegeEvent[] = [
    {
      id: 'e1',
      title: 'Annual Convocation',
      category: 'Annual Day',
      eventDate: '2026-02-15',
      description: 'Annual celebration',
      galleryImages: [],
      isSample: true,
    },
    {
      id: 'e2',
      title: 'Flag Hoisting',
      category: 'Independence Day',
      eventDate: '2025-08-15',
      description: 'Independence Day assembly',
      galleryImages: [],
      isSample: true,
    },
  ];
  assert.equal(filterEventsByCategory(events, 'All').length, 2);
  assert.equal(filterEventsByCategory(events, 'Annual Day').length, 1);
  assert.equal(filterEventsByCategory(events, 'Farewell').length, 0);
});

test('student memory filters enforce consentConfirmed and batch year grouping', () => {
  const students: StudentMemory[] = [
    {
      id: 's1',
      fullName: 'Aarav',
      batchYear: '2026',
      stream: 'Science',
      motivationalMessage: 'Keep building with curiosity.',
      consentConfirmed: true,
      isSample: true,
    },
    {
      id: 's2',
      fullName: 'Private Student',
      batchYear: '2026',
      stream: 'Arts',
      motivationalMessage: 'Should not appear publicly.',
      consentConfirmed: false,
      isSample: true,
    },
    {
      id: 's3',
      fullName: 'Meera',
      batchYear: '2025',
      stream: 'Commerce',
      motivationalMessage: 'Lead with kindness.',
      consentConfirmed: true,
      isSample: true,
    },
  ];
  assert.deepEqual(getBatchYears(students), ['2026', '2025']);
  assert.equal(filterStudentsByBatch(students, 'All').length, 2);
  assert.equal(filterStudentsByBatch(students, '2026').length, 1);
  assert.equal(filterStudentsByBatch(students, '2026')[0].fullName, 'Aarav');
});

test('academic current result and timeline sorting behave deterministically', () => {
  const results: AcademicResult[] = [
    {
      id: 'r1',
      academicYear: '2024-2025',
      overallPassPercentage: 97.4,
      sciencePassPercentage: 98.2,
      commercePassPercentage: 97.0,
      artsPassPercentage: 96.5,
      distinctionCount: 142,
      topScoreSummary: '98.8% aggregate',
      achievementsNote: 'District merit scholars',
      isCurrent: false,
      isSample: true,
    },
    {
      id: 'r2',
      academicYear: '2025-2026',
      overallPassPercentage: 98.6,
      sciencePassPercentage: 99.1,
      commercePassPercentage: 98.4,
      artsPassPercentage: 98.0,
      distinctionCount: 168,
      topScoreSummary: '99.2% aggregate',
      achievementsNote: 'Top regional distinction rate',
      isCurrent: true,
      isSample: true,
    },
  ];
  assert.equal(getCurrentAcademicResult(results)?.academicYear, '2025-2026');

  const timeline: TimelineMilestone[] = [
    { id: 't2', year: '2012', title: 'Science Wing', category: 'Infrastructure', description: 'New labs', sortYear: 2012, isSample: true },
    { id: 't1', year: '1971', title: 'Founding', category: 'Establishment', description: 'Founded', sortYear: 1971, isSample: true },
  ];
  assert.deepEqual(
    sortTimelineChronological(timeline).map((m) => m.id),
    ['t1', 't2']
  );
});

test('payload validators reject out-of-bounds values and missing student consent', () => {
  assert.ok(
    validateFacultyInput({
      fullName: 'A',
      subject: 'Math',
      department: 'Math',
      teachingLevel: 'Science',
      shortIntro: 'Short intro text here.',
      qualifications: 'M.Sc.',
      experienceYears: 5,
    })
  );
  assert.equal(
    validateFacultyInput({
      fullName: 'Dr. Kavita Rao',
      subject: 'Mathematics',
      department: 'Mathematics',
      teachingLevel: 'Science',
      shortIntro: 'Dedicated mentor guiding honors calculus cohorts.',
      qualifications: 'Ph.D. Mathematics',
      experienceYears: 14,
    }),
    null
  );
  assert.ok(
    validateAcademicInput({
      academicYear: '2025-2026',
      overallPassPercentage: 110,
      sciencePassPercentage: 99,
      commercePassPercentage: 98,
      artsPassPercentage: 97,
      distinctionCount: 100,
      topScoreSummary: '99% top score',
      achievementsNote: 'Merit awards',
    })
  );
  assert.ok(
    validateStudentInput({
      fullName: 'Rohan Sharma',
      batchYear: '2026',
      stream: 'Science',
      motivationalMessage: 'Stay curious and kind.',
      consentConfirmed: false,
    })
  );
  assert.match(slugifyId('fac', 'Dr. Rao!'), /^fac_dr_rao_[a-z0-9]+$/);
});

test('championship leaderboard sorts 1st, 2nd, 3rd and rising ranks deterministically', () => {
  const entries: SportsAchievement[] = [
    {
      id: 's4',
      category: 'Athletics',
      playerName: 'Fourth',
      competitionName: 'Meet',
      level: 'State',
      rank: '4th Place',
      year: '2026',
      verifiedDetails: 'Qualified finalist',
      isSample: true,
    },
    {
      id: 's2',
      category: 'Chess',
      playerName: 'Second',
      competitionName: 'Open',
      level: 'State',
      rank: '2nd Place · Silver Medal',
      year: '2026',
      verifiedDetails: 'Silver medalist',
      isSample: true,
    },
    {
      id: 's1',
      category: 'Athletics',
      playerName: 'First',
      competitionName: 'Meet',
      level: 'State',
      rank: '1st Place · Gold Medal',
      year: '2026',
      verifiedDetails: 'Gold medalist',
      isSample: true,
    },
    {
      id: 's3',
      category: 'Cricket',
      playerName: 'Third',
      competitionName: 'Shield',
      level: 'District',
      rank: '3rd Place · Bronze Medal',
      year: '2026',
      verifiedDetails: 'Bronze medalist',
      isSample: true,
    },
  ];

  assert.deepEqual(
    sortSportsByLeaderboard(entries).map((s) => s.id),
    ['s1', 's2', 's3', 's4']
  );
});

test('story viewer advances sequentially and terminates after final story', async () => {
  const { getNextStoryIndex, getPrevStoryIndex } = await import('./portalLogic');
  assert.equal(getNextStoryIndex(0, 3), 1);
  assert.equal(getNextStoryIndex(1, 3), 2);
  assert.equal(getNextStoryIndex(2, 3), null);
  assert.equal(getNextStoryIndex(0, 0), null);
  assert.equal(getPrevStoryIndex(0, 3), 0);
  assert.equal(getPrevStoryIndex(2, 3), 1);
});

test('story quote font resolver auto-rotates across distinct styles and preserves explicit selection', async () => {
  const { resolveStoryQuoteFont, validateStudentInput } = await import('./portalLogic');
  const autoFonts = [0, 1, 2, 3, 4].map((idx) => resolveStoryQuoteFont('auto', idx));
  assert.equal(new Set(autoFonts).size, 5);
  assert.equal(resolveStoryQuoteFont(undefined, 0), autoFonts[0]);
  assert.equal(resolveStoryQuoteFont('handwritten-script', 2), 'handwritten-script');
  assert.equal(resolveStoryQuoteFont('minimal-mono', 0), 'minimal-mono');
  assert.equal(
    validateStudentInput({
      fullName: 'Ananya Verma',
      batchYear: '2026',
      stream: 'Arts',
      motivationalMessage: 'Create memories that inspire.',
      quoteFontStyle: 'modern-bold',
      consentConfirmed: true,
    }),
    null
  );
  assert.ok(
    validateStudentInput({
      fullName: 'Ananya Verma',
      batchYear: '2026',
      stream: 'Arts',
      motivationalMessage: 'Create memories that inspire.',
      quoteFontStyle: 'invalid-font' as never,
      consentConfirmed: true,
    })
  );
});

