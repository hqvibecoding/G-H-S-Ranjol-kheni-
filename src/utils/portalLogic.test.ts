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

test('hero multi-image helper filters unsafe URLs and cycles cleanly', async () => {
  const { getHeroImages, getNextHeroIndex } = await import('./portalLogic');
  const images = getHeroImages(
    {
      heroImageUrl: 'https://example.com/fallback.jpg',
      heroImages: ['https://example.com/1.jpg', 'javascript:alert(1)', '/src/assets/images/hero.jpg'],
    },
    '/default.jpg'
  );
  assert.deepEqual(images, ['https://example.com/1.jpg', '/src/assets/images/hero.jpg']);
  assert.equal(getNextHeroIndex(0, 3), 1);
  assert.equal(getNextHeroIndex(2, 3), 0);
  assert.equal(getNextHeroIndex(0, 1), 0);
  assert.deepEqual(
    getHeroImages({ heroImageUrl: '', heroImages: [] }, '/default.jpg'),
    ['/default.jpg']
  );
});

test('video URL parser handles YouTube, Vimeo, direct MP4, and rejects unsafe schemes', async () => {
  const { parseVideoSource, validateVideoInput, sortResultBannersDescending } = await import(
    './portalLogic'
  );
  const yt = parseVideoSource('https://www.youtube.com/watch?v=aqz-KE-bpKQ');
  assert.equal(yt.kind, 'youtube');
  if (yt.kind === 'youtube') {
    assert.match(yt.embedUrl, /youtube-nocookie\.com\/embed\/aqz-KE-bpKQ/);
  }
  const ytShort = parseVideoSource('https://youtu.be/LXb3EKWsInQ');
  assert.equal(ytShort.kind, 'youtube');

  const vimeo = parseVideoSource('https://vimeo.com/76979871');
  assert.equal(vimeo.kind, 'vimeo');
  if (vimeo.kind === 'vimeo') {
    assert.equal(vimeo.embedUrl, 'https://player.vimeo.com/video/76979871');
  }

  const direct = parseVideoSource('https://res.cloudinary.com/demo/video/upload/campus.mp4');
  assert.equal(direct.kind, 'direct');

  assert.equal(parseVideoSource('javascript:alert(1)').kind, 'invalid');
  assert.equal(parseVideoSource('data:text/html,<script>alert(1)</script>').kind, 'invalid');

  assert.equal(
    validateVideoInput({
      title: 'Annual Day Film',
      eventName: 'Annual Day',
      videoUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
      year: '2026',
      displayOrder: 1,
    }),
    null
  );
  assert.ok(
    validateVideoInput({
      title: 'Bad Video',
      eventName: 'Annual Day',
      videoUrl: 'javascript:void(0)',
      year: '2026',
      displayOrder: 1,
    })
  );

  const banners: AcademicResult[] = [
    {
      id: 'r1',
      academicYear: '2022-2023',
      overallPassPercentage: 95,
      sciencePassPercentage: 95,
      commercePassPercentage: 95,
      artsPassPercentage: 95,
      distinctionCount: 100,
      topScoreSummary: '98% top',
      achievementsNote: 'Good',
      isCurrent: false,
      isSample: true,
    },
    {
      id: 'r2',
      academicYear: '2025-2026',
      overallPassPercentage: 99,
      sciencePassPercentage: 99,
      commercePassPercentage: 99,
      artsPassPercentage: 99,
      distinctionCount: 180,
      topScoreSummary: '99.4% top',
      achievementsNote: 'Record year',
      isCurrent: true,
      isSample: true,
    },
  ];
  assert.deepEqual(
    sortResultBannersDescending(banners).map((b) => b.academicYear),
    ['2025-2026', '2022-2023']
  );
});

test('getFeaturedResultBanner returns current banner, else latest year, or null', async () => {
  const { getFeaturedResultBanner } = await import('./portalLogic');
  assert.equal(getFeaturedResultBanner([]), null);
  const older: AcademicResult = {
    id: 'r1',
    academicYear: '2022-2023',
    overallPassPercentage: 95,
    sciencePassPercentage: 95,
    commercePassPercentage: 95,
    artsPassPercentage: 95,
    distinctionCount: 100,
    topScoreSummary: '98% top',
    achievementsNote: 'Good',
    isCurrent: false,
    isSample: true,
  };
  const newer: AcademicResult = {
    ...older,
    id: 'r2',
    academicYear: '2025-2026',
    isCurrent: false,
  };
  assert.equal(getFeaturedResultBanner([older, newer])?.id, 'r2');
  assert.equal(
    getFeaturedResultBanner([{ ...older, isCurrent: true }, newer])?.id,
    'r1'
  );
});

test('staff role helpers support HR, High School, Clerk, and Peon in strict order', async () => {
  const { STAFF_ROLES, normalizeStaffRole, isSpecialStaffRole, sortFacultyByRoleOrder } =
    await import('./portalLogic');
  assert.deepEqual([...STAFF_ROLES], ['HR', 'High School', 'Clerk', 'Peon']);
  assert.equal(normalizeStaffRole('HR'), 'HR');
  assert.equal(normalizeStaffRole('Clerk'), 'Clerk');
  assert.equal(normalizeStaffRole('Peon'), 'Peon');
  assert.equal(normalizeStaffRole('High School'), 'High School');
  assert.equal(normalizeStaffRole('Primary'), 'High School');
  assert.equal(normalizeStaffRole('Middle School'), 'High School');
  assert.equal(normalizeStaffRole('Science'), 'High School');
  assert.equal(normalizeStaffRole(undefined), 'High School');
  assert.equal(isSpecialStaffRole('HR'), true);
  assert.equal(isSpecialStaffRole('Clerk'), true);
  assert.equal(isSpecialStaffRole('Peon'), true);
  assert.equal(isSpecialStaffRole('High School'), false);

  const makeMember = (id: string, fullName: string, teachingLevel: any, displayOrder: number) => ({
    id,
    fullName,
    subject: 'Sub',
    department: 'Dept',
    teachingLevel,
    shortIntro: 'Short intro text here.',
    qualifications: 'M.Sc.',
    degreesAndCerts: [],
    experienceYears: 5,
    displayOrder,
    isSample: false,
  });

  const sorted = sortFacultyByRoleOrder([
    makeMember('p1', 'Ramesh Peon', 'Peon', 1),
    makeMember('c1', 'Suresh Clerk', 'Clerk', 1),
    makeMember('t2', 'B Teacher', 'High School', 2),
    makeMember('t1', 'A Teacher', 'Science', 1),
    makeMember('h1', 'Chief HR', 'HR', 99),
  ]);
  assert.deepEqual(
    sorted.map((m) => m.id),
    ['h1', 't1', 't2', 'c1', 'p1']
  );
});

test('optimizeCloudinaryUrl injects f_auto,q_auto and width safely without mutating other URLs', async () => {
  const { optimizeCloudinaryUrl } = await import('./portalLogic');
  assert.equal(
    optimizeCloudinaryUrl('https://res.cloudinary.com/demo/image/upload/v123/school/hero.jpg', {
      width: 420,
      crop: 'thumb',
      gravity: 'face',
    }),
    'https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,w_420,c_thumb,g_face/v123/school/hero.jpg'
  );
  // Already-transformed URL stays unchanged
  const existing =
    'https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,w_800/v123/school/hero.jpg';
  assert.equal(optimizeCloudinaryUrl(existing, { width: 420 }), existing);
  // Non-Cloudinary URLs stay untouched
  const drive = 'https://lh3.googleusercontent.com/d/abc1234567890=w1600';
  assert.equal(optimizeCloudinaryUrl(drive, { width: 420 }), drive);
  assert.equal(optimizeCloudinaryUrl('/src/assets/images/hero.jpg', { width: 420 }), '/src/assets/images/hero.jpg');
});

test('hidden admin route detection only opens for explicit #admin or ?admin parameter', async () => {
  const { isAdminRouteRequested } = await import('./portalLogic');
  assert.equal(isAdminRouteRequested('#admin', ''), true);
  assert.equal(isAdminRouteRequested('#/admin', ''), true);
  assert.equal(isAdminRouteRequested('', '?admin'), true);
  assert.equal(isAdminRouteRequested('', '?admin=1'), true);
  assert.equal(isAdminRouteRequested('#faculty', ''), false);
  assert.equal(isAdminRouteRequested('', ''), false);
});

test('HD media download helpers clean Cloudinary resize params and sanitize filenames', async () => {
  const { getHdMediaUrl, sanitizeDownloadFilename } = await import('./downloadMedia');
  const resized = 'https://res.cloudinary.com/demo/image/upload/w_400,h_300,c_fill/v1700000000/sample.jpg';
  assert.equal(
    getHdMediaUrl(resized),
    'https://res.cloudinary.com/demo/image/upload/v1700000000/sample.jpg'
  );
  const multiSegmentVideo =
    'https://res.cloudinary.com/demo/video/upload/f_auto,q_auto/w_720,c_limit/v1700000000/ghs_school/videos/annual.mp4';
  assert.equal(
    getHdMediaUrl(multiSegmentVideo),
    'https://res.cloudinary.com/demo/video/upload/v1700000000/ghs_school/videos/annual.mp4'
  );
  const unversioned =
    'https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,w_900/ghs_school/images/banner.webp';
  assert.equal(
    getHdMediaUrl(unversioned),
    'https://res.cloudinary.com/demo/image/upload/ghs_school/images/banner.webp'
  );
  const direct = 'https://firebasestorage.googleapis.com/v0/b/app/o/photo.jpg?alt=media';
  assert.equal(getHdMediaUrl(direct), direct);
  assert.equal(sanitizeDownloadFilename('Annual Day: 2026/Photo!', 'jpg'), 'annual_day_2026_photo.jpg');
  assert.equal(sanitizeDownloadFilename('   ', 'mp4'), 'ghs_media.mp4');
});

test('error formatters translate Firestore JSON and Storage codes without leaking admin email by default', async () => {
  const { formatPortalErrorMessage, formatStorageErrorMessage, countSampleRecords } = await import(
    './portalLogic'
  );

  const unauthJson = JSON.stringify({
    error: 'Missing or insufficient permissions.',
    operationType: 'delete',
    path: 'faculty/fac_01',
    authInfo: { email: null, emailVerified: null },
  });
  const defaultMsg = formatPortalErrorMessage(unauthJson);
  assert.match(defaultMsg, /authorized school Google Admin account/);
  assert.equal(defaultMsg.includes('hellovibecoding'), false);

  const unauthMsg = formatPortalErrorMessage(unauthJson, 'admin@school.edu');
  assert.match(unauthMsg, /sign in with/);
  assert.match(unauthMsg, /admin@school\.edu/);

  const wrongEmailJson = JSON.stringify({
    error: 'permission-denied',
    operationType: 'write',
    path: 'events/e1',
    authInfo: { email: 'visitor@gmail.com', emailVerified: true },
  });
  assert.match(formatPortalErrorMessage(wrongEmailJson, 'admin@school.edu'), /visitor@gmail\.com/);

  assert.match(
    formatStorageErrorMessage({ code: 'storage/unauthorized', message: '403' }),
    /permission denied/i
  );
  assert.match(
    formatStorageErrorMessage({ code: 'storage/bucket-not-found', message: '404' }),
    /not enabled yet/i
  );

  assert.equal(
    countSampleRecords({
      faculty: [{ isSample: true }, { isSample: false }],
      academicResults: [{ isSample: true }],
      events: [],
      sports: [{ isSample: true }],
      videos: [],
      students: [{ isSample: false }],
      timeline: [{ isSample: true }],
    }),
    4
  );
});

test('normalizeImageUrl converts Google Drive share links to direct HTTPS image URLs', async () => {
  const { normalizeImageUrl } = await import('./portalLogic');
  assert.equal(
    normalizeImageUrl('https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUv/view?usp=sharing'),
    'https://lh3.googleusercontent.com/d/1AbCdEfGhIjKlMnOpQrStUv=w1600'
  );
  assert.equal(
    normalizeImageUrl('https://drive.google.com/open?id=1AbCdEfGhIjKlMnOpQrStUv'),
    'https://lh3.googleusercontent.com/d/1AbCdEfGhIjKlMnOpQrStUv=w1600'
  );
  assert.equal(
    normalizeImageUrl('https://res.cloudinary.com/demo/image/upload/sample.jpg'),
    'https://res.cloudinary.com/demo/image/upload/sample.jpg'
  );
  assert.equal(normalizeImageUrl('   '), '');
});

