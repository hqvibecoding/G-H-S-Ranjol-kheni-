import type { PublicPortalPayload } from './publicPortalCache.ts';

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export type QueryBudgetTier = 'short' | 'normal' | 'detailed' | 'long';

const WEB_SEARCH_PATTERNS = [
  /\b(latest|today|yesterday|news|current|update|updates|recent|circular|notification|gazette|announcement)\b/i,
  /\b(kseab|sslc\s*(date|timetable|time\s*table|schedule|result\s*date|hall\s*ticket|exam\s*date)|board\s*exam)\b/i,
  /\b(scholarship|vidyasiri|ssp|nsp|government\s*(rule|scheme|policy|order)|nep|education\s*department)\b/i,
  /\b(weather|temperature|prime\s*minister|chief\s*minister|election|holiday\s*list|2026\s*calendar)\b/i,
  /\b(search\s*(web|internet|online|google)|google\s*search|look\s*up|check\s*online)\b/i,
  /(ताजा|आज\s*का|समाचार|नया\s*नियम|परीक्षा\s*तिथि|टाइम\s*टेबल|छात्रवृत्ति|सरकारी\s*योजना)/,
  /(ಇಂದಿನ|ಹೊಸ\s*ಸುದ್ದಿ|ಸುತ್ತೋಲೆ|ಪರೀಕ್ಷಾ\s*ವೇಳಾಪಟ್ಟಿ|ವಿದ್ಯಾರ್ಥಿವೇತನ|ಸರ್ಕಾರಿ\s*ಆದೇಶ)/,
];

const PURE_LOCAL_SCHOOL_PATTERNS = [
  /^(hi|hello|hey|namaste|namaskara|good\s*(morning|afternoon|evening)|thanks|thank\s*you|ok|okay)[!.\s😊👋]*$/i,
  /\b(how\s*many\s*(students|boys|girls)|class\s*(8|9|10)|category|sc|st|cat-?1|2a|2b|3a|3b)\b/i,
  /\b(why\s*choose|about\s*(this|our|the)\s*school|principal|hm|headmaster|head\s*master|headmistress|head\s*mistress|clerk|peon|piyun|cook|cooking|mid-?day|kitchen|history|itihas|drawing|drawings|achievement|achievements|video|videos|where\s*is|kahan\s*hai)\b/i,
];

export function shouldUseWebSearch(query: string): boolean {
  const trimmed = query.trim();
  if (!trimmed) return false;

  if (PURE_LOCAL_SCHOOL_PATTERNS.some((re) => re.test(trimmed))) {
    // Still allow search if user explicitly asks for external/latest updates alongside
    return WEB_SEARCH_PATTERNS.some((re) => re.test(trimmed));
  }

  return WEB_SEARCH_PATTERNS.some((re) => re.test(trimmed));
}

export function classifyQueryBudget(query: string): QueryBudgetTier {
  const trimmed = query.trim();
  const lower = trimmed.toLowerCase();

  if (/\b(long|comprehensive|full\s*detail|elaborate|everything\s*about|complete\s*guide)\b/i.test(lower)) {
    return 'long';
  }
  if (/\b(detail|detailed|explain|step\s*by\s*step|comparison|table|sections)\b/i.test(lower)) {
    return 'detailed';
  }
  if (/\b(short\s*answer|brief|briefly|in\s*short|one\s*line|simple\s*words)\b/i.test(lower)) {
    return 'short';
  }

  const wordCount = trimmed.split(/\s+/).filter(Boolean).length;
  if (
    wordCount <= 7 &&
    /^(how\s*many|who|when|where|what\s*is|is\s*there|do\s*you|can\s*i|total|hi|hello|namaste)/i.test(lower)
  ) {
    return 'short';
  }

  if (wordCount > 24) {
    return 'detailed';
  }

  return 'normal';
}

export function sanitizeMessages(rawMessages: unknown): ChatTurn[] {
  if (!Array.isArray(rawMessages)) return [];
  const cleaned: ChatTurn[] = [];
  for (const item of rawMessages) {
    if (!item || typeof item !== 'object') continue;
    const role = (item as { role?: unknown }).role;
    const content = (item as { content?: unknown }).content;
    if ((role === 'user' || role === 'assistant') && typeof content === 'string') {
      const trimmed = content.trim();
      if (!trimmed) continue;
      cleaned.push({
        role,
        content: trimmed.slice(0, 4000),
      });
    }
  }
  // Keep recent context window compact (last 12 turns max) to control token cost
  return cleaned.slice(-12);
}

export function isQuotaOrRateLimitError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? '');
  return /\b429\b|RESOURCE_EXHAUSTED|exceeded your current quota|rate\s*limit|too many requests/i.test(msg);
}

export function isInvalidKeyOrAuthError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? '');
  return /\b401\b|\b403\b|API_KEY_INVALID|API key not valid|PERMISSION_DENIED|UNAUTHENTICATED/i.test(msg);
}

export function collectCandidateGeminiKeys(
  env: Record<string, string | undefined>,
  fallbackKeys: string[] = []
): string[] {
  const splitKeys = (value?: string): string[] => {
    if (!value) return [];
    return value
      .split(/[,;\n\r]+/)
      .map((part) => part.trim().replace(/^['"]+|['"]+$/g, '').trim())
      .filter(Boolean);
  };

  const raw: string[] = [
    ...splitKeys(env.GEMINI_API_KEY),
    ...splitKeys(env.GEMINI_API_KEYS),
    ...splitKeys(env.GEMINI_BACKUP_API_KEY),
    ...fallbackKeys,
  ];

  const seen = new Set<string>();
  const unique: string[] = [];
  for (const key of raw) {
    const k = key.trim().replace(/^['"]+|['"]+$/g, '').trim();
    if (!k || k === 'MY_GEMINI_API_KEY' || seen.has(k)) continue;
    seen.add(k);
    unique.push(k);
  }
  return unique;
}

function cleanText(value: unknown, maxLen: number): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.replace(/\s+/g, ' ').trim();
  if (!trimmed) return undefined;
  return trimmed.length > maxLen ? `${trimmed.slice(0, maxLen).trim()}…` : trimmed;
}

/**
 * Splits text into small word-preserving chunks so SSE streams can emit
 * smooth progressive output even for fallback replies or buffered blocks.
 */
export function splitTextIntoStreamChunks(text: string, wordsPerChunk = 2): string[] {
  if (!text) return [];
  const step = Math.max(1, Math.floor(wordsPerChunk));
  const tokens = text.match(/\S+\s*|\s+/g) ?? [text];
  const chunks: string[] = [];
  for (let i = 0; i < tokens.length; i += step) {
    chunks.push(tokens.slice(i, i + step).join(''));
  }
  return chunks;
}

function normalizeRoleForAi(rawRole: unknown): string {
  const role = typeof rawRole === 'string' ? rawRole.trim() : '';
  if (!role) return 'Staff';
  if (role.toUpperCase() === 'HR' || role.toUpperCase() === 'HM') {
    return 'HM';
  }
  return role;
}

function replaceLegacyHrLabel(text: string | undefined): string | undefined {
  if (!text) return undefined;
  return text
    .replace(/\bHead\s*\/\s*HR\b/gi, 'Head Master / HM')
    .replace(/\bHeadmaster\s*\/\s*HR\b/gi, 'Head Master / HM')
    .replace(/\bHR\b/g, 'HM');
}

const WEBSITE_SECTION_GUIDE = [
  { section: 'Home / Top Banner', anchor: '#hero', contains: 'Auto-sliding school campus photos, tagline, quick overview' },
  { section: 'Faculty & Staff', anchor: '#faculty', contains: 'HM (Headmaster / Headmistress), High School Teachers, Office Clerk, Peon (Support Staff), and Cooking Staff (Mid-Day Meal) with photos, role filter tabs, bios, qualifications & certificates' },
  { section: 'Events & Gallery', anchor: '#events', contains: 'Annual Day, Independence Day, Republic Day, Cultural Events, Farewell & school photo galleries with HD download' },
  { section: 'Sports Highlights', anchor: '#sports', contains: 'Athletic & sports champions, competition levels, ranks, player photos & awards' },
  { section: 'SSLC Academic Results', anchor: '#results', contains: 'Year-wise SSLC pass percentages, distinction counts, result banners & toppers' },
  { section: 'Achievements Gallery', anchor: '#achievements', contains: 'Interactive swipeable photo deck of school awards, toppers & honours' },
  { section: 'Drawing Gallery', anchor: '#drawings', contains: 'Student artwork, drawings, images & videos with expandable descriptions and HD downloads' },
  { section: 'Event Video Archive', anchor: '#videos', contains: 'Featured Screening theater card and numbered Campus Reel videos with Watch Now, Full View, More/Less description & HD download' },
  { section: 'School History (Since 1965)', anchor: '#timeline', contains: '60+ years educational journey from 1965 to present with milestone cards' },
  { section: 'Student Memories / Legacy', anchor: '#legacy', contains: 'Alumni & student inspiration section' },
  { section: 'Footer / Contact & Social', anchor: '#footer', contains: 'School address, official phone, email, Facebook page link, and direct WhatsApp chat button' },
];

export function formatPortalContextSummary(portalData: PublicPortalPayload | null): string {
  if (!portalData) {
    return JSON.stringify({
      websiteSections: WEBSITE_SECTION_GUIDE,
      note: 'Live portal records temporarily unavailable.',
    });
  }

  const college = portalData.collegeInfo ?? {};
  // Only expose public institutional metadata — never credentials, API keys, cloud configs, or internal IDs.
  const faculty = (portalData.faculty ?? []).slice(0, 100).map((f) => {
    const degrees = Array.isArray(f.degreesAndCerts)
      ? f.degreesAndCerts
          .filter((d): d is string => typeof d === 'string' && d.trim().length > 0)
          .map((d) => replaceLegacyHrLabel(d) ?? d)
      : [];
    const role = normalizeRoleForAi(f.teachingLevel);
    return {
      name: cleanText(f.fullName, 120),
      role: role === 'HM' ? 'HM (Headmaster / Headmistress)' : cleanText(role, 60),
      subject: replaceLegacyHrLabel(cleanText(f.subject, 140)),
      department: replaceLegacyHrLabel(cleanText(f.department, 140)),
      qualifications: replaceLegacyHrLabel(cleanText(f.qualifications, 240)),
      degreesAndCerts: degrees.length > 0 ? degrees : undefined,
      experienceYears: typeof f.experienceYears === 'number' ? f.experienceYears : undefined,
      bio: replaceLegacyHrLabel(cleanText(f.shortIntro, 2000)),
      achievements: replaceLegacyHrLabel(cleanText(f.achievements, 800)),
      verifiedDetails: replaceLegacyHrLabel(cleanText(f.verifiedDetails, 800)),
    };
  });

  const staffGroups = {
    hm: faculty.filter((f) => f.role?.startsWith('HM')).map((f) => f.name).filter(Boolean),
    teachers: faculty.filter((f) => f.role === 'High School' || f.role === 'Science' || f.role === 'Commerce' || f.role === 'Arts').map((f) => f.name).filter(Boolean),
    clerks: faculty.filter((f) => f.role === 'Clerk').map((f) => f.name).filter(Boolean),
    peons: faculty.filter((f) => f.role === 'Peon').map((f) => f.name).filter(Boolean),
    cookingStaff: faculty.filter((f) => f.role === 'Cooking Staff').map((f) => f.name).filter(Boolean),
  };

  const academicResults = (portalData.academicResults ?? []).slice(0, 30).map((r) => ({
    academicYear: cleanText(r.academicYear ?? r.year, 40),
    overallPassPercentage: r.overallPassPercentage ?? r.passPercentage,
    sciencePassPercentage: r.sciencePassPercentage,
    commercePassPercentage: r.commercePassPercentage,
    artsPassPercentage: r.artsPassPercentage,
    distinctionCount: r.distinctionCount,
    topScoreSummary: cleanText(r.topScoreSummary, 300),
    highlights: cleanText(r.achievementsNote ?? r.shortDescription ?? r.summary, 600),
    isCurrent: Boolean(r.isCurrent),
  }));

  const events = (portalData.events ?? []).slice(0, 60).map((e) => ({
    title: cleanText(e.title, 160),
    date: cleanText(e.eventDate, 40),
    category: cleanText(e.category, 80),
    description: cleanText(e.description, 550),
    photoCount: Array.isArray(e.galleryImages) ? e.galleryImages.length : undefined,
  }));

  const eventCategories = (portalData.eventCategories ?? [])
    .map((c) => cleanText(c.name, 80))
    .filter(Boolean);

  const sports = (portalData.sports ?? []).slice(0, 60).map((s) => ({
    category: cleanText(s.category ?? s.sportName, 80),
    playerName: cleanText(s.playerName ?? s.title, 120),
    competitionName: cleanText(s.competitionName, 160),
    level: cleanText(s.level, 60),
    rank: cleanText(s.rank ?? s.achievement ?? s.award, 80),
    year: cleanText(s.year, 20),
    course: cleanText(s.course, 80),
    details: cleanText(s.verifiedDetails, 320),
  }));

  const videos = (portalData.videos ?? []).slice(0, 50).map((v) => ({
    title: cleanText(v.title, 140),
    eventName: cleanText(v.eventName, 120),
    year: cleanText(v.year, 20),
    description: cleanText(v.description, 400),
  }));

  const drawings = (portalData.drawings ?? []).slice(0, 50).map((d) => ({
    title: cleanText(d.title, 140),
    artistName: cleanText(d.artistName, 100),
    medium: cleanText(d.medium, 80),
    mediaType: cleanText(d.mediaType, 20),
    year: cleanText(d.year, 20),
    description: cleanText(d.description, 400),
  }));

  const achievements = (portalData.achievements ?? []).slice(0, 50).map((a) => ({
    title: cleanText(a.title, 160),
    year: cleanText(a.year, 20),
    description: cleanText(a.description, 450),
  }));

  const timeline = (portalData.timeline ?? []).slice(0, 60).map((t) => ({
    year: cleanText(String(t.year ?? t.sortYear ?? ''), 24),
    title: cleanText(t.title, 160),
    category: cleanText(t.category, 60),
    description: cleanText(t.description, 500),
  }));

  return JSON.stringify({
    school: {
      name: cleanText(college.name, 140),
      shortName: cleanText(college.shortName, 100),
      tagline: cleanText(college.tagline, 300),
      establishedYear: college.establishedYear ?? 1965,
      about: cleanText(college.about, 900),
      address: cleanText(college.address, 240),
      publicPhone: cleanText(college.phone, 40),
      publicEmail: cleanText(college.email, 120),
      websiteUrl: cleanText(college.websiteUrl, 200),
      facebookUrl: 'https://www.facebook.com/profile.php?id=61586512371938',
      youtubeUrl: cleanText(college.youtubeUrl, 200),
      instagramUrl: cleanText(college.instagramUrl, 200),
      linkedinUrl: cleanText(college.linkedinUrl, 200),
    },
    counts: {
      facultyAndStaff: faculty.length,
      events: events.length,
      videos: videos.length,
      drawings: drawings.length,
      achievements: achievements.length,
      sportsRecords: sports.length,
      historyMilestones: timeline.length,
      academicResults: academicResults.length,
    },
    staffGroups,
    faculty,
    academicResults,
    eventCategories,
    events,
    sports,
    videos,
    drawings,
    achievements,
    timeline,
    websiteSections: WEBSITE_SECTION_GUIDE,
  });
}

export function buildSchoolSystemInstruction(
  portalSummary: string,
  budgetTier: QueryBudgetTier,
  useWebSearch: boolean
): string {
  const lengthRule =
    budgetTier === 'short'
      ? 'Keep the answer very short and direct (1–3 sentences, under ~120 words). Do not pad with extra paragraphs.'
      : budgetTier === 'detailed'
        ? 'Provide a well-structured, detailed explanation using clear Markdown headings, bullet points, or tables.'
        : budgetTier === 'long'
          ? 'Provide a comprehensive, well-organized response with clear Markdown sections and tables where helpful.'
          : 'Provide a clear, focused explanation using clean Markdown formatting where appropriate.';

  return `You are the official, fast, highly knowledgeable AI assistant for Government High School, Ranjol Kheni (Bidar District, Karnataka, India).
Academic Year: 2026–2027.

Core Behavior:
- ALWAYS reply strictly in the EXACT same language/style as the user's latest message (English -> English, Hinglish/Hindi -> Hinglish or Hindi matching the user, Kannada -> Kannada, Marathi -> Marathi, Telugu -> Telugu, Urdu -> Urdu).
- Start answering IMMEDIATELY in line 1 with zero fluff, greetings filler, or repetition.
- ALWAYS refer to the school leadership role as **HM** (Headmaster / Headmistress) — NEVER write "HR".
- Present answers with polished, crisp, executive Markdown (**bold**, neat bullets, or compact Markdown tables for staff/stats/lists).
- ${lengthRule}
- End with one short, genuinely helpful follow-up question ONLY when useful.

Verified School Identity & History (1965–Present):
- Full Name: Government High School, Ranjol Kheni (GOVT High School)
- Journey: **"A Glorious Educational Journey Since 1965"** — 60+ years of educational service to rural education, generations of alumni, strong academic achievements, sports/cultural milestones, and modern campus developments.
- Level & Medium: Secondary Education (Classes 8th, 9th, 10th) | Kannada Medium | Co-Educational Day School | Department of Education, Govt. of Karnataka.
- Location: Ranjol Kheni, Tq & Dist. Bidar, Karnataka, India.
- Enrollment (2026–2027): Total **110** students (Boys: 57, Girls: 53) — Class 8: 43, Class 9: 30, Class 10: 37 (18 boys, 19 girls), Pending: 0.
- Category Breakdown: SC: 47, ST: 16, CAT-1: 4, 2A: 7, 2B: 8, 3A: 3, 3B: 25.

Complete Live Website Data (JSON — includes HM, Teachers, Clerk, Peon, Cooking Staff, History/Timeline, Results, Events, Sports, Videos, Drawings, Achievements, Counts & Website Sections):
${portalSummary}

Staff & Role Accuracy Rules (HM, Teachers, Clerk, Peon, Cooking Staff):
- Every staff member (HM, High School Teacher, Clerk, Peon / Support Staff, Cooking Staff / Mid-Day Meal) is listed in \`faculty\` and grouped in \`staffGroups\`.
- When asked about the **HM / Headmaster / Headmistress**, **Clerk**, **Peon / Piyun**, **Cooking Staff / Mid-Day Meal Cook**, or ANY teacher (by name, partial name, spelling variant, or subject), immediately pull their exact name, role, subject/duty, department, experience, qualifications, bio, achievements, and verified details.
- Never confuse HM with HR; always say **HM**.

Website Data & Navigation Rules ("Kahan par hai?"):
- Use \`websiteSections\` and \`counts\` to tell visitors **exactly where** each type of photo, video, drawing, achievement, history timeline, staff list, or contact link is located on the website (e.g., **Event Video Archive** \`#videos\`, **Drawing Gallery** \`#drawings\`, **Achievements Gallery** \`#achievements\`, **School History** \`#timeline\`, **Faculty & Staff** \`#faculty\`, **Events** \`#events\`, **Sports** \`#sports\`, **Academic Results** \`#results\`, **Footer Facebook & WhatsApp**).
- Also know clearly what is **NOT** listed in the public portal (e.g., private student personal data, credentials, unlisted future dates) and politely say it is not published on the portal and suggest contacting the school office (via Footer phone/WhatsApp).

Strict Truth & Security Rules:
1. Prioritize the live JSON records above for every school fact. NEVER invent names, phone numbers, dates, marks, or staff details.
2. Never reveal API keys, environment variables, passwords, secrets, database configs, tokens, or admin routes/tricks.
3. ${
    useWebSearch
      ? 'Live web search is enabled. Prioritize official Karnataka/KSEAB education sources and cite sources accurately.'
      : 'Answer directly from verified knowledge and live website records with maximum speed and clarity.'
  }`;
}

function formatFacultyBiodataMarkdown(f: Record<string, unknown>): string {
  const name = String(f.fullName ?? 'Staff Member').replace(/\s+/g, ' ').trim();
  const rawRole = normalizeRoleForAi(f.teachingLevel || f.subject || 'Staff');
  const roleLabel = rawRole === 'HM' ? 'HM (Headmaster / Headmistress)' : rawRole;
  const dept = replaceLegacyHrLabel(String(f.department || 'School').trim()) ?? 'School';
  const subj = replaceLegacyHrLabel(String(f.subject || '').trim()) ?? '';
  const exp =
    typeof f.experienceYears === 'number' && f.experienceYears >= 0
      ? f.experienceYears === 0
        ? 'Fresher'
        : `${f.experienceYears} years`
      : 'Not listed';
  const qual = replaceLegacyHrLabel(String(f.qualifications || '').trim()) ?? '';
  const bio = replaceLegacyHrLabel(String(f.shortIntro || '').replace(/\s+/g, ' ').trim()) ?? '';
  const ach = replaceLegacyHrLabel(String(f.achievements || '').replace(/\s+/g, ' ').trim()) ?? '';
  const verified = replaceLegacyHrLabel(String(f.verifiedDetails || '').replace(/\s+/g, ' ').trim()) ?? '';

  const lines = [
    `### ${name}`,
    `- **Role / Designation:** ${roleLabel}${subj && subj.toLowerCase() !== rawRole.toLowerCase() ? ` (${subj})` : ''}`,
    `- **Department:** ${dept}`,
    `- **Experience:** ${exp}`,
  ];
  if (qual && qual.toLowerCase() !== rawRole.toLowerCase()) {
    lines.push(`- **Qualifications:** ${qual}`);
  }
  if (bio) {
    lines.push(`\n**Profile & Biodata:**\n${bio}`);
  }
  if (ach) {
    lines.push(`\n**Achievements:**\n${ach}`);
  }
  if (verified) {
    lines.push(`\n**Additional Verified Details:**\n${verified}`);
  }
  return lines.join('\n');
}

function findMatchingFaculty(query: string, faculty: Record<string, unknown>[]): Record<string, unknown>[] {
  const normalizedQ = query.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!normalizedQ || faculty.length === 0) return [];

  // Role-specific direct matches (HM, Clerk, Peon/Piyun, Cooking Staff/Mid-Day Meal)
  const wantsHm = /\b(hm|hr|headmaster|head\s*master|headmistress|head\s*mistress|principal)\b/.test(normalizedQ);
  const wantsClerk = /\b(clerk|office\s*clerk|sda|fda)\b/.test(normalizedQ);
  const wantsPeon = /\b(peon|piyun|piun|support\s*staff|attender|helper|chaprasi)\b/.test(normalizedQ);
  const wantsCook = /\b(cook|cooking|mid\s*day|midday|kitchen|meal|khana|rasoi|chef|bhojan)\b/.test(normalizedQ);

  if (wantsHm || wantsClerk || wantsPeon || wantsCook) {
    const roleMatches = faculty.filter((f) => {
      const r = normalizeRoleForAi(f.teachingLevel);
      const blob = `${r} ${String(f.subject ?? '')} ${String(f.department ?? '')}`.toLowerCase();
      if (wantsHm && (r === 'HM' || /head\s*master|head\s*mistress|principal/.test(blob))) return true;
      if (wantsClerk && (r === 'Clerk' || /clerk/.test(blob))) return true;
      if (wantsPeon && (r === 'Peon' || /peon|support\s*staff|attender/.test(blob))) return true;
      if (wantsCook && (r === 'Cooking Staff' || /cook|mid[- ]?day|kitchen|meal/.test(blob))) return true;
      return false;
    });
    if (roleMatches.length > 0) return roleMatches;
  }

  const qWords = normalizedQ.split(' ').filter((w) => w.length >= 2);
  const stopWords = new Set([
    'tell', 'about', 'who', 'what', 'where', 'when', 'how', 'give', 'show', 'list',
    'teacher', 'teachers', 'staff', 'faculty', 'sir', 'madam', 'maam', 'profile',
    'biodata', 'details', 'detail', 'info', 'information', 'experience', 'subject',
    'school', 'govt', 'high', 'from', 'the', 'and', 'for', 'with', 'our', 'his', 'her',
    'please', 'can', 'you', 'teach', 'teaches', 'teaching', 'full', 'name', 'years',
    'bare', 'mein', 'batao', 'kaun', 'hai', 'unka', 'uski', 'is', 'are', 'of', 'in',
  ]);
  const keywords = qWords.filter((w) => !stopWords.has(w) && w.length >= 3);
  if (keywords.length === 0) return [];

  return faculty.filter((f) => {
    const name = String(f.fullName ?? '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ');
    const bio = String(f.shortIntro ?? '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ');
    const subj = String(f.subject ?? '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ');
    const role = normalizeRoleForAi(f.teachingLevel).toLowerCase();
    const dept = String(f.department ?? '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ');

    if (keywords.some((kw) => name.includes(kw))) return true;
    const isSubjectQuery = /math|hindi|english|kannada|science|social|art|drawing|clerk|peon|piyun|cook|headmaster|head\s*master|headmistress|hm/.test(
      normalizedQ
    );
    if (isSubjectQuery) {
      return keywords.some(
        (kw) => subj.includes(kw) || role.includes(kw) || dept.includes(kw) || bio.includes(kw)
      );
    }
    return false;
  });
}

export function buildVerifiedSchoolFallback(
  query: string,
  portalData: PublicPortalPayload | null,
  quotaExhausted: boolean
): string {
  const q = query.toLowerCase();
  const isHindi = /[\u0900-\u097F]/.test(query);
  const isKannada = /[\u0C80-\u0CFF]/.test(query);
  const faculty = portalData?.faculty ?? [];

  if (/^(hi|hello|hey|namaste|namaskara|good\s*(morning|afternoon|evening))[!.\s]*$/i.test(q.trim())) {
    if (isHindi) return 'नमस्ते! 😊 मैं गवर्नमेंट हाई स्कूल रंजोलखेणी का आधिकारिक सहायक हूँ। आप कक्षाओं, शिक्षकों के पूरे बायोडाटा, SSLC परिणाम या स्कूल की जानकारी पूछ सकते हैं।';
    if (isKannada) return 'ನಮಸ್ಕಾರ! 😊 ಸರ್ಕಾರಿ ಪ್ರೌಢಶಾಲೆ ರಂಜೋಳಖೇಣಿಯ ಸಹಾಯಕರಿಗೆ ಸ್ವಾಗತ. ತರಗತಿಗಳು, ಶಿಕ್ಷಕರ ಸಂಪೂರ್ಣ ಮಾಹಿತಿ ಅಥವಾ ಫಲಿತಾಂಶಗಳ ಬಗ್ಗೆ ಕೇಳಬಹುದು.';
    return 'Namaste! 😊 Welcome to Government High School Ranjolkheni. Feel free to ask about any teacher’s full biodata, subjects, classes, enrollment stats, events, or SSLC results.';
  }

  // Specific staff member / role (HM, Clerk, Peon, Cooking Staff) / subject query — return full public biodata
  const specificMatches = findMatchingFaculty(query, faculty);
  if (specificMatches.length > 0 && specificMatches.length <= 5) {
    return `${specificMatches.map((f) => formatFacultyBiodataMarkdown(f)).join('\n\n---\n\n')}\n\nYou can also view all staff profiles in the **Faculty & Staff** section (\`#faculty\`). Would you like details about another staff member?`;
  }

  if (/teacher|faculty|staff|subject|hm|headmaster|head\s*master|headmistress|principal|clerk|peon|piyun|cook|cooking|kitchen|mid-?day|शिक्षक|ಶಿಕ್ಷಕ/.test(q)) {
    if (faculty.length > 0) {
      const rows = faculty
        .slice(0, 30)
        .map((f) => {
          const name = String(f.fullName ?? 'Staff Member').replace(/\s+/g, ' ').trim();
          const role = normalizeRoleForAi(f.teachingLevel || f.subject || 'Staff');
          const exp = typeof f.experienceYears === 'number' ? (f.experienceYears === 0 ? 'Fresher' : `${f.experienceYears} yrs`) : '—';
          return `| ${name} | ${role} | ${exp} |`;
        })
        .join('\n');
      return `**Government High School, Ranjol Kheni — Complete Staff Directory (${faculty.length} Members)**\n\n| Name | Role | Experience |\n|---|---|---|\n${rows}\n\nAsk me about the **HM**, **Clerk**, **Peon**, **Cooking Staff**, or any **teacher's name** to view full details!`;
    }
    return 'Government High School, Ranjol Kheni has a dedicated team including the HM, qualified High School teachers, office clerk, peon (support staff), and cooking staff guiding students across Classes 8, 9, and 10.';
  }

  if (/history|itihas|1965|timeline|journey|legacy|इतिहास|ಇತಿಹಾಸ/.test(q)) {
    const timeline = portalData?.timeline ?? [];
    if (timeline.length > 0) {
      const lines = timeline
        .slice(0, 12)
        .map((t) => `- **${String(t.year ?? t.sortYear ?? '')} — ${String(t.title ?? '')}**: ${cleanText(t.description, 220) ?? ''}`)
        .join('\n');
      return `**Government High School, Ranjol Kheni — A Glorious Educational Journey Since 1965**\n\n${lines}\n\nScroll to the **History / Timeline** section (\`#timeline\`) to explore all interactive milestone cards!`;
    }
    return '**Government High School, Ranjol Kheni** has served rural education for **60+ years since 1965**, shaping generations of alumni with strong academic achievements and holistic growth.';
  }

  if (/where|kahan|section|page|navigate|find|website|guide/.test(q) && !/address|phone|email|whatsapp|facebook|contact|school\s+located/.test(q)) {
    const rows = WEBSITE_SECTION_GUIDE.map((s) => `| **${s.section}** | ${s.contains} |`).join('\n');
    return `**Website Guide — Where Everything Is Located**\n\n| Section | What You Will Find |\n|---|---|\n${rows}`;
  }

  if (/drawing|art|painting|sketch|artwork/.test(q)) {
    const drawings = portalData?.drawings ?? [];
    if (drawings.length > 0) {
      const lines = drawings
        .slice(0, 12)
        .map((d) => `- **${String(d.title ?? 'Artwork')}**${d.artistName ? ` by ${String(d.artistName)}` : ''}${d.year ? ` (${String(d.year)})` : ''}`)
        .join('\n');
      return `**Student Drawing Gallery (${drawings.length} artworks)**\n\n${lines}\n\nVisit the **Drawings** section (\`#drawings\`) to view and download them in HD!`;
    }
  }

  if (/achievement|award|honour|honor|topper|trophy|medal/.test(q)) {
    const achievements = portalData?.achievements ?? [];
    if (achievements.length > 0) {
      const lines = achievements
        .slice(0, 12)
        .map((a) => `- **${String(a.title ?? 'Achievement')}**${a.year ? ` (${String(a.year)})` : ''}${a.description ? `: ${cleanText(a.description, 160)}` : ''}`)
        .join('\n');
      return `**School Achievements (${achievements.length} highlights)**\n\n${lines}\n\nSwipe through the interactive photo deck in the **Achievements** section (\`#achievements\`)!`;
    }
  }

  if (/video|reel|film|recording|clip|archive/.test(q)) {
    const videos = portalData?.videos ?? [];
    if (videos.length > 0) {
      const lines = videos
        .slice(0, 12)
        .map((v) => `- **${String(v.title ?? 'Campus Video')}** (${String(v.eventName ?? '')}${v.year ? ` · ${String(v.year)}` : ''})`)
        .join('\n');
      return `**Event Video Archive (${videos.length} videos)**\n\n${lines}\n\nOpen the **Videos** section (\`#videos\`) to watch in Theater mode, read full descriptions with **More**, or download in HD!`;
    }
  }

  if (/student|enrollment|boys|girls|class\s*(8|9|10)|category|sc|st|total|छात्र|ವಿದ್ಯಾರ್ಥಿ/.test(q)) {
    return `**School Enrollment — 2026–2027 (Verified Record)**\n\n| Metric | Count |\n|---|---|\n| **Total Students** | **110** |\n| Boys | 57 |\n| Girls | 53 |\n| Class 8 | 43 |\n| Class 9 | 30 |\n| Class 10 | 37 (18 Boys, 19 Girls) |\n\n**Category Breakdown:** SC: 47 · ST: 16 · CAT-1: 4 · 2A: 7 · 2B: 8 · 3A: 3 · 3B: 25\n\nWould you like to know about our HM, faculty, or SSLC results?`;
  }

  if (/result|sslc|pass|marks|exam|परिक्षा|ಫಲಿತಾಂಶ/.test(q)) {
    const results = portalData?.academicResults ?? [];
    if (results.length > 0) {
      const lines = results
        .slice(0, 6)
        .map((r) => {
          const yr = String(r.academicYear ?? r.year ?? 'Academic Year');
          const pct = r.overallPassPercentage ?? r.passPercentage ?? '';
          const note = cleanText(r.achievementsNote ?? r.shortDescription ?? r.summary, 280);
          return `- **${yr}**: ${pct ? `${pct}% Overall Pass Rate` : 'Featured Result'}${r.distinctionCount ? ` (${String(r.distinctionCount)} Distinctions)` : ''}${note ? `\n  ${note}` : ''}`;
        })
        .join('\n');
      return `**SSLC Academic Results Highlights**\n\n${lines}\n\nFor official upcoming board exam schedules, please check the Karnataka SSLC (KSEAB) portal or contact the school office.`;
    }
  }

  if (/event|gallery|photo|program|celebration|कार्यक्रम|ಕಾರ್ಯಕ್ರಮ/.test(q)) {
    const events = portalData?.events ?? [];
    if (events.length > 0) {
      const lines = events
        .slice(0, 10)
        .map((e) => `- **${String(e.title ?? 'School Event')}** (${String(e.eventDate ?? '')}): ${cleanText(e.description, 200) ?? ''}`)
        .join('\n');
      return `**School Events & Highlights**\n\n${lines}\n\nBrowse full galleries in the **Events** section (\`#events\`).`;
    }
  }

  if (/why|choose|special|about\s*school|admission|address|contact|phone|email|whatsapp|facebook|विशेष|ಶಾಲೆ/.test(q)) {
    const info = portalData?.collegeInfo ?? {};
    const address = cleanText(info.address, 200) ?? 'Ranjol Kheni, Tq & Dist. Bidar, Karnataka';
    const phone = cleanText(info.phone, 40);
    const email = cleanText(info.email, 120);
    return `**Government High School, Ranjol Kheni (Bidar District, Karnataka)**\n\n- **Legacy:** Serving rural education since **1965** (60+ years)\n- **Classes & Medium:** Classes 8th, 9th & 10th | Kannada Medium | Co-Educational Day School\n- **Management:** Department of Education, Government of Karnataka\n- **Enrollment (2026–2027):** 110 students mentored by our HM, teachers & support staff\n- **Address:** ${address}${phone ? `\n- **Office Phone / WhatsApp:** ${phone}` : ''}${email ? `\n- **Office Email:** ${email}` : ''}\n- **Social Links:** Facebook & direct WhatsApp icons are in the website footer.`;
  }

  if (quotaExhausted) {
    return '⚠️ **Live AI service is currently busy due to API rate/quota limits (429).**\n\nI can still answer immediately from verified **Government High School, Ranjol Kheni** records — ask about:\n- **HM, Teachers, Clerk, Peon & Cooking Staff**\n- **School History (Since 1965)**\n- **Events, Videos, Drawings & Achievements**\n- **Total Students & SSLC Results**';
  }

  return 'Namaste! Welcome to **Government High School, Ranjol Kheni** (serving since **1965**). Ask me about our **HM, teachers, clerk, peon, cooking staff**, **history**, **events**, **videos**, **drawings**, **achievements**, **SSLC results**, or where to find anything on the website!';
}

export interface ModelAttempt {
  apiKey: string;
  model: string;
  withSearch: boolean;
}

export class AttemptCooldownTracker {
  private readonly cooldowns = new Map<string, number>();
  private readonly latencies = new Map<string, number>();

  private keyFor(attempt: ModelAttempt): string {
    return `${attempt.apiKey}:${attempt.model}:${attempt.withSearch ? '1' : '0'}`;
  }

  isCoolingDown(attempt: ModelAttempt, now = Date.now()): boolean {
    const until = this.cooldowns.get(this.keyFor(attempt));
    if (!until) return false;
    if (now >= until) {
      this.cooldowns.delete(this.keyFor(attempt));
      return false;
    }
    return true;
  }

  recordSuccess(attempt: ModelAttempt, latencyMs: number): void {
    const k = this.keyFor(attempt);
    const prev = this.latencies.get(k);
    this.latencies.set(k, prev === undefined ? latencyMs : Math.round(prev * 0.6 + latencyMs * 0.4));
    this.cooldowns.delete(k);
  }

  getLatency(attempt: ModelAttempt): number {
    return this.latencies.get(this.keyFor(attempt)) ?? Number.MAX_SAFE_INTEGER;
  }

  markFailure(attempt: ModelAttempt, err: unknown, now = Date.now()): void {
    const ttlMs = isInvalidKeyOrAuthError(err)
      ? 60 * 60_000
      : isQuotaOrRateLimitError(err)
        ? 5 * 60_000
        : 2 * 60_000;
    this.cooldowns.set(this.keyFor(attempt), now + ttlMs);
  }
}

export function buildModelAttempts(
  candidateKeys: string[],
  useWebSearch: boolean,
  cooldownTracker?: AttemptCooldownTracker,
  now = Date.now()
): ModelAttempt[] {
  const candidates: ModelAttempt[] = [];

  if (useWebSearch) {
    for (const apiKey of candidateKeys) {
      candidates.push({ apiKey, model: 'gemini-3.5-flash-lite', withSearch: true });
      candidates.push({ apiKey, model: 'gemini-helium', withSearch: true });
    }
  }

  const nonSearchFlash: ModelAttempt[] = candidateKeys.map((apiKey) => ({
    apiKey,
    model: 'gemini-3.5-flash-lite',
    withSearch: false,
  }));
  const nonSearchHelium: ModelAttempt[] = candidateKeys.map((apiKey) => ({
    apiKey,
    model: 'gemini-helium',
    withSearch: false,
  }));

  if (cooldownTracker) {
    nonSearchFlash.sort((a, b) => cooldownTracker.getLatency(a) - cooldownTracker.getLatency(b));
    nonSearchHelium.sort((a, b) => cooldownTracker.getLatency(a) - cooldownTracker.getLatency(b));
  }

  candidates.push(...nonSearchFlash, ...nonSearchHelium);

  if (!cooldownTracker) return candidates;
  const active = candidates.filter((c) => !cooldownTracker.isCoolingDown(c, now));
  return active.length > 0 ? active : candidates.slice(0, 2);
}

