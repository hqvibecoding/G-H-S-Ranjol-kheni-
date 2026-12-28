import type {
  AcademicResult,
  CollegeEvent,
  CollegeInfo,
  EventCategory,
  FacultyMember,
  PortalData,
  SportsAchievement,
  StudentMemory,
  TimelineMilestone,
} from '../types/portal';

export const ASSET_IMAGES = {
  campusHero: '/src/assets/images/hero_college_campus_1797597001412.jpg',
  facultyDean: '/src/assets/images/faculty_senior_dean_1797597001695.jpg',
  facultyScience: '/src/assets/images/faculty_science_chair_1797597003134.jpg',
  facultyCommerce: '/src/assets/images/faculty_commerce_prof_1797613177353.jpg',
  facultyChem: '/src/assets/images/faculty_chem_ms_1797613177250.jpg',
  facultyMath: '/src/assets/images/faculty_math_mr_1797613177344.jpg',
  eventConvocation: '/src/assets/images/event_annual_convocation_1797597003841.jpg',
  sportsTrophy: '/src/assets/images/sports_championship_trophy_1797597003004.jpg',
  studentGraduate: '/src/assets/images/student_graduate_portrait_1797597004712.jpg',
  studentBoyOne: '/src/assets/images/student_boy_one_1797613178104.jpg',
  studentGirlOne: '/src/assets/images/student_girl_one_1797613178497.jpg',
  studentBoyTwo: '/src/assets/images/student_boy_two_1797613178534.jpg',
};

export const SAMPLE_COLLEGE_INFO: CollegeInfo = {
  id: 'main',
  name: "St. Austin's College",
  shortName: "St. Austin's Portal",
  tagline:
    'A living digital archive dedicated by the Graduating Class of 2026 to preserve our mentors, milestones, and shared legacy.',
  establishedYear: 1971,
  about:
    "Founded as an institution of scholarly rigor and civic character, St. Austin's College (Sample Preview) bridges foundational Primary and Secondary instruction with distinguished Senior Science, Commerce, and Arts faculties. This portal is gifted by the graduating cohort for generations to come.",
  address: '14 Heritage Colonnade, Knowledge Park Avenue, Academic District 400001',
  email: 'archives@staustins-sample.edu',
  phone: '+91 (022) 2480-1971',
  heroImageUrl: ASSET_IMAGES.campusHero,
  websiteUrl: 'https://staustins-sample.edu',
  instagramUrl: 'https://instagram.com',
  linkedinUrl: 'https://linkedin.com',
  youtubeUrl: 'https://youtube.com',
  cloudinaryCloudName: '',
  cloudinaryUploadPreset: '',
  isSamplePreview: true,
};

export const SAMPLE_FACULTY: FacultyMember[] = [
  {
    id: 'fac_01',
    fullName: 'Dr. Arvind Deshmukh',
    subject: 'Postcolonial & World Literature',
    department: 'Humanities & English',
    teachingLevel: 'Arts',
    shortIntro:
      'Dean of Humanities guiding critical reading seminars, student journalism, and inter-collegiate literary symposia for over two decades.',
    qualifications: 'Ph.D. in English Literature, M.A. (Hons), B.Ed.',
    degreesAndCerts: [
      'Ph.D. in Comparative Literature',
      'M.A. English Literature (First Class)',
      'Cambridge Academic Mentorship Certificate',
    ],
    experienceYears: 24,
    achievements:
      'Authored 14 peer-reviewed monographs on modernist prose; mentored 18 State Debate Championship finalists.',
    verifiedDetails:
      'Sample preview profile · Faculty Chair since 2011 · Office hours: Mon–Fri 11:00–13:00.',
    photoUrl: ASSET_IMAGES.facultyDean,
    portraitTheme: 'slate-lapis',
    displayOrder: 1,
    isSample: true,
  },
  {
    id: 'fac_02',
    fullName: 'Dr. Eleanor Vance',
    subject: 'Astrophysics & Quantum Mechanics',
    department: 'Department of Physics',
    teachingLevel: 'Science',
    shortIntro:
      'Chairperson of Physical Sciences leading the college observatory club, experimental optics lab, and Olympiad preparation.',
    qualifications: 'Ph.D. in Theoretical Physics, M.Sc. Physics',
    degreesAndCerts: [
      'Ph.D. Theoretical Astrophysics',
      'M.Sc. Physics (Gold Medalist)',
      'National STEM Curriculum Fellow',
    ],
    experienceYears: 17,
    achievements:
      'Guided 32 senior students to National Science Olympiad merit rankings and established the campus photonics bench.',
    verifiedDetails:
      'Sample preview profile · Head of Physical Sciences · Laboratory Block B.',
    photoUrl: ASSET_IMAGES.facultyScience,
    portraitTheme: 'ivory-blue',
    displayOrder: 2,
    isSample: true,
  },
  {
    id: 'fac_03',
    fullName: 'Prof. Raghavendra Kulkarni',
    subject: 'Financial Accounting & Corporate Law',
    department: 'School of Commerce',
    teachingLevel: 'Commerce',
    shortIntro:
      'Connects classical balance-sheet rigor with modern ethical finance, taxation workshops, and student entrepreneurship cells.',
    qualifications: 'M.Com., Chartered Accountant (Fellow), B.Ed.',
    degreesAndCerts: [
      'Fellow Chartered Accountant (FCA)',
      'Master of Commerce (Distinction)',
      'Certified Financial Literacy Educator',
    ],
    experienceYears: 19,
    achievements:
      'Achieved 99%+ Commerce cohort pass rate across six consecutive academic years; faculty advisor to the Young Economists Guild.',
    verifiedDetails:
      'Sample preview profile · Senior Commerce Faculty · Academic Wing East.',
    photoUrl: ASSET_IMAGES.facultyCommerce,
    portraitTheme: 'silver-navy',
    displayOrder: 3,
    isSample: true,
  },
  {
    id: 'fac_04',
    fullName: 'Ms. Nandini Iyer',
    subject: 'Organic Chemistry & Biochemistry',
    department: 'Chemical Sciences',
    teachingLevel: 'Science',
    shortIntro:
      'Transforms complex reaction mechanisms into tactile laboratory discoveries with green-chemistry micro-scale experiments.',
    qualifications: 'M.Sc. Organic Chemistry, B.Ed., NET Qualified',
    degreesAndCerts: [
      'M.Sc. Organic Chemistry',
      'UGC-NET Lectureship',
      'Green Lab Safety Certification',
    ],
    experienceYears: 13,
    achievements:
      'Published 9 pedagogy guides on sustainable high-school lab titration and mentored Regional Science Fair winners.',
    verifiedDetails:
      'Sample preview profile · Science Wing Lab Coordinator · Verified faculty record.',
    photoUrl: ASSET_IMAGES.facultyChem,
    portraitTheme: 'mist-cobalt',
    displayOrder: 4,
    isSample: true,
  },
  {
    id: 'fac_05',
    fullName: 'Mr. Thomas Mathew',
    subject: 'Pure & Applied Mathematics',
    department: 'Mathematics & Computing',
    teachingLevel: 'High School',
    shortIntro:
      'Known for crystal-clear geometric intuition and cultivating fearless problem-solving across calculus and linear algebra.',
    qualifications: 'M.Sc. Mathematics, B.Ed.',
    degreesAndCerts: [
      'M.Sc. Pure Mathematics',
      'Bachelor of Education',
      'Regional Mathematics Olympiad Coach',
    ],
    experienceYears: 16,
    achievements:
      'Coached 4 consecutive High School cohorts to zero-failure board mathematics scores and 64 distinctions.',
    verifiedDetails:
      'Sample preview profile · High School Mathematics Lead.',
    photoUrl: ASSET_IMAGES.facultyMath,
    portraitTheme: 'pearl-indigo',
    displayOrder: 5,
    isSample: true,
  },
  {
    id: 'fac_06',
    fullName: 'Mrs. Priya Malhotra',
    subject: 'Environmental Studies & Foundational Literacy',
    department: 'Primary & Foundation Wing',
    teachingLevel: 'Primary',
    shortIntro:
      'Nurtures early curiosity through storytelling, campus botanical walks, and foundational numeracy workshops.',
    qualifications: 'M.A. Child Psychology, D.El.Ed., B.Ed.',
    degreesAndCerts: [
      'M.A. Educational Psychology',
      'Montessori & Foundational Pedagogy Diploma',
      'B.Ed. Elementary Education',
    ],
    experienceYears: 15,
    achievements:
      'Designed the campus Outdoor Reading Pavilion curriculum adopted across all Primary grades.',
    verifiedDetails:
      'Sample preview profile · Primary Wing Coordinator.',
    photoUrl: ASSET_IMAGES.facultyScience,
    portraitTheme: 'warm-slate',
    displayOrder: 6,
    isSample: true,
  },
  {
    id: 'fac_07',
    fullName: 'Prof. Siddharth Banerjee',
    subject: 'Macroeconomics & Statistical Methods',
    department: 'School of Commerce',
    teachingLevel: 'Commerce',
    shortIntro:
      'Guides senior scholars in empirical policy analysis, econometric modeling, and collegiate quiz competitions.',
    qualifications: 'M.Phil. Economics, M.A. Economics',
    degreesAndCerts: [
      'M.Phil. Development Economics',
      'M.A. Quantitative Economics',
      'Data Literacy Pedagogy Fellow',
    ],
    experienceYears: 12,
    achievements:
      'Mentored inter-collegiate Economics Conclave first-prize paper presenters in 2024 and 2025.',
    verifiedDetails: 'Sample preview profile · Commerce & Economics Faculty.',
    photoUrl: ASSET_IMAGES.facultyDean,
    portraitTheme: 'ice-steel',
    displayOrder: 7,
    isSample: true,
  },
  {
    id: 'fac_08',
    fullName: 'Dr. Farida Qureshi',
    subject: 'Modern History & Political Thought',
    department: 'Social Sciences',
    teachingLevel: 'Arts',
    shortIntro:
      'Brings archival primary sources and Model United Nations diplomacy into vivid classroom debate.',
    qualifications: 'Ph.D. Modern History, M.A., B.Ed.',
    degreesAndCerts: [
      'Ph.D. Constitutional History',
      'M.A. History (University Rank 2)',
      'Civic Education Fellow',
    ],
    experienceYears: 18,
    achievements:
      'Established the St. Austin’s Oral History Archive preserving alumni testimonials since 1971.',
    verifiedDetails: 'Sample preview profile · Arts & Civics Lead.',
    photoUrl: ASSET_IMAGES.facultyChem,
    portraitTheme: 'cloud-lapis',
    displayOrder: 8,
    isSample: true,
  },
  {
    id: 'fac_09',
    fullName: 'Ms. Ananya Chatterjee',
    subject: 'Integrated Sciences & Robotics',
    department: 'Middle School STEM',
    teachingLevel: 'Middle School',
    shortIntro:
      'Bridges Middle School curiosity with hands-on sensor circuits, ecological inquiry, and scientific sketching.',
    qualifications: 'M.Sc. Biotechnology, B.Ed.',
    degreesAndCerts: [
      'M.Sc. Biotechnology',
      'STEM Maker Educator Certification',
      'B.Ed. Science Education',
    ],
    experienceYears: 9,
    achievements:
      'Led the Middle School Makerspace team to Best Prototype honors at the District Junior Tech Expo.',
    verifiedDetails: 'Sample preview profile · Middle School Science Advisor.',
    photoUrl: ASSET_IMAGES.studentGirlOne,
    portraitTheme: 'silver-teal',
    displayOrder: 9,
    isSample: true,
  },
  {
    id: 'fac_10',
    fullName: 'Mr. Vikramaditya Nair',
    subject: 'Computer Science & Algorithmic Thinking',
    department: 'Mathematics & Computing',
    teachingLevel: 'High School',
    shortIntro:
      'Mentors senior students in structured programming, web architecture, and ethical computing.',
    qualifications: 'M.Tech. Computer Science, B.Ed.',
    degreesAndCerts: [
      'M.Tech. Software Systems',
      'B.Ed. Instructional Technology',
      'Open Source Education Mentor',
    ],
    experienceYears: 11,
    achievements:
      'Faculty mentor for the Graduating Class of 2026 Digital Legacy Portal initiative.',
    verifiedDetails: 'Sample preview profile · Computing Lab Supervisor.',
    photoUrl: ASSET_IMAGES.facultyMath,
    portraitTheme: 'frost-cobalt',
    displayOrder: 10,
    isSample: true,
  },
  {
    id: 'fac_11',
    fullName: 'Mrs. Clara D’Souza',
    subject: 'Fine Arts, Design & Visual Heritage',
    department: 'Performing & Visual Arts',
    teachingLevel: 'Middle School',
    shortIntro:
      'Cultivates observational drawing, architectural sketching, and Annual Day stage curation.',
    qualifications: 'M.F.A. Painting & Printmaking, B.F.A.',
    degreesAndCerts: [
      'Master of Fine Arts (Distinction)',
      'Diploma in Art Conservation',
    ],
    experienceYears: 14,
    achievements:
      'Curated five consecutive Annual Heritage Exhibitions showcasing over 400 student works.',
    verifiedDetails: 'Sample preview profile · Visual Arts Studio.',
    photoUrl: ASSET_IMAGES.facultyScience,
    portraitTheme: 'alabaster-rose',
    displayOrder: 11,
    isSample: true,
  },
  {
    id: 'fac_12',
    fullName: 'Mr. Harishchandra Joshi',
    subject: 'Primary Numeracy & Creative Reasoning',
    department: 'Primary & Foundation Wing',
    teachingLevel: 'Primary',
    shortIntro:
      'Makes early mathematics joyful using origami geometry, rhythm games, and visual puzzles.',
    qualifications: 'B.Sc. Mathematics, B.Ed., D.El.Ed.',
    degreesAndCerts: [
      'B.Sc. Mathematics',
      'Diploma in Elementary Education',
      'Play-Based Numeracy Specialist',
    ],
    experienceYears: 10,
    achievements:
      'Recognized for 100% foundational numeracy mastery across Grade 4 and Grade 5 cohorts.',
    verifiedDetails: 'Sample preview profile · Primary Mathematics Faculty.',
    photoUrl: ASSET_IMAGES.facultyCommerce,
    portraitTheme: 'slate-lapis',
    displayOrder: 12,
    isSample: true,
  },
];

export const SAMPLE_ACADEMIC_RESULTS: AcademicResult[] = [
  {
    id: 'acad_2022_23',
    academicYear: '2022-2023',
    overallPassPercentage: 96.4,
    sciencePassPercentage: 97.2,
    commercePassPercentage: 96.1,
    artsPassPercentage: 95.8,
    distinctionCount: 134,
    topScoreSummary: '98.2% Highest Aggregate (Science)',
    achievementsNote:
      '134 Distinction scholars across senior board examinations with zero drop in Science practical honors.',
    isCurrent: false,
    isSample: true,
  },
  {
    id: 'acad_2023_24',
    academicYear: '2023-2024',
    overallPassPercentage: 97.2,
    sciencePassPercentage: 98.1,
    commercePassPercentage: 97.0,
    artsPassPercentage: 96.4,
    distinctionCount: 149,
    topScoreSummary: '98.6% Highest Aggregate (Commerce)',
    achievementsNote:
      '149 Distinctions and 14 regional merit certificates across Physics, Accountancy, and Literature.',
    isCurrent: false,
    isSample: true,
  },
  {
    id: 'acad_2024_25',
    academicYear: '2024-2025',
    overallPassPercentage: 98.1,
    sciencePassPercentage: 98.9,
    commercePassPercentage: 98.0,
    artsPassPercentage: 97.3,
    distinctionCount: 164,
    topScoreSummary: '99.0% Highest Aggregate (Science)',
    achievementsNote:
      'Highest five-year Commerce pass ratio alongside 164 distinction honors across all three streams.',
    isCurrent: false,
    isSample: true,
  },
  {
    id: 'acad_2025_26',
    academicYear: '2025-2026',
    overallPassPercentage: 98.8,
    sciencePassPercentage: 99.4,
    commercePassPercentage: 98.6,
    artsPassPercentage: 98.2,
    distinctionCount: 186,
    topScoreSummary: '99.4% Highest Aggregate · 186 Distinctions',
    achievementsNote:
      'Record institutional performance in the 2025–2026 cohort: 99.4% Science pass rate, 98.6% Commerce, 98.2% Arts, and 27 State Merit Scholarship recipients.',
    isCurrent: true,
    isSample: true,
  },
];

export const SAMPLE_EVENT_CATEGORIES: EventCategory[] = [
  { id: 'cat_1', name: 'Independence Day', displayOrder: 1 },
  { id: 'cat_2', name: 'Republic Day', displayOrder: 2 },
  { id: 'cat_3', name: 'Annual Day', displayOrder: 3 },
  { id: 'cat_4', name: 'Cultural Events', displayOrder: 4 },
  { id: 'cat_5', name: 'Farewell', displayOrder: 5 },
  { id: 'cat_6', name: 'Other College Events', displayOrder: 6 },
];

export const SAMPLE_EVENTS: CollegeEvent[] = [
  {
    id: 'evt_annual_day',
    title: '55th Annual Day & Convocation',
    category: 'Annual Day',
    eventDate: '2026-02-14',
    description:
      'Honoring graduating distinction scholars, faculty service awards, and orchestral performances in the Main Auditorium.',
    coverImageUrl: ASSET_IMAGES.eventConvocation,
    galleryImages: [
      ASSET_IMAGES.eventConvocation,
      ASSET_IMAGES.campusHero,
      ASSET_IMAGES.studentGraduate,
      ASSET_IMAGES.facultyDean,
      ASSET_IMAGES.sportsTrophy,
    ],
    isSample: true,
  },
  {
    id: 'evt_independence',
    title: '79th Independence Day Parade',
    category: 'Independence Day',
    eventDate: '2025-08-15',
    description:
      'Tricolor flag hoisting on the Heritage Lawn, NCC guard of honor, and patriotic choral recital by senior students.',
    coverImageUrl: ASSET_IMAGES.campusHero,
    galleryImages: [
      ASSET_IMAGES.campusHero,
      ASSET_IMAGES.eventConvocation,
      ASSET_IMAGES.sportsTrophy,
      ASSET_IMAGES.studentGraduate,
      ASSET_IMAGES.facultyScience,
    ],
    isSample: true,
  },
  {
    id: 'evt_farewell',
    title: 'Class of 2026 Farewell Legacy',
    category: 'Farewell',
    eventDate: '2026-03-08',
    description:
      'Candlelight legacy walk across the colonnade, memory wall unveiling, and dedication of this Digital Legacy Portal.',
    coverImageUrl: ASSET_IMAGES.studentGraduate,
    galleryImages: [
      ASSET_IMAGES.studentGraduate,
      ASSET_IMAGES.campusHero,
      ASSET_IMAGES.eventConvocation,
      ASSET_IMAGES.facultyDean,
      ASSET_IMAGES.facultyScience,
    ],
    isSample: true,
  },
];

export const SAMPLE_SPORTS: SportsAchievement[] = [
  {
    id: 'spt_01',
    category: 'Athletics',
    playerName: 'Kabir Sengupta',
    competitionName: 'State Inter-Collegiate Track & Field Meet',
    level: 'State',
    rank: '1st Place · Gold Medal (400m)',
    year: '2026',
    playerPhotoUrl: ASSET_IMAGES.studentBoyOne,
    awardPhotoUrl: ASSET_IMAGES.sportsTrophy,
    verifiedDetails:
      'Sample preview record · Clocked 48.42s in the 400m final and anchored the 4x400m relay quartet.',
    isSample: true,
  },
  {
    id: 'spt_02',
    category: 'Chess',
    playerName: 'Devansh Patwardhan',
    competitionName: 'State Collegiate Classical Chess Open',
    level: 'State',
    rank: '2nd Place · Silver Medal',
    year: '2025',
    playerPhotoUrl: ASSET_IMAGES.studentBoyTwo,
    awardPhotoUrl: ASSET_IMAGES.sportsTrophy,
    verifiedDetails:
      'Sample preview record · Scored 7.5/9 rounds against rated university players across the state.',
    isSample: true,
  },
  {
    id: 'spt_03',
    category: 'Cricket',
    playerName: "St. Austin's Senior XI",
    competitionName: 'Inter-Collegiate Heritage Shield',
    level: 'Inter-Collegiate',
    rank: '3rd Place · Bronze Shield',
    year: '2025',
    playerPhotoUrl: ASSET_IMAGES.sportsTrophy,
    awardPhotoUrl: ASSET_IMAGES.sportsTrophy,
    verifiedDetails:
      'Sample preview record · Secured third place podium finish among 24 participating colleges.',
    isSample: true,
  },
  {
    id: 'spt_04',
    category: 'Badminton',
    playerName: 'Rhea Deshpande',
    competitionName: 'District Senior Singles Championship',
    level: 'District',
    rank: '4th Place · District Finalist',
    year: '2025',
    playerPhotoUrl: ASSET_IMAGES.studentGirlOne,
    awardPhotoUrl: ASSET_IMAGES.sportsTrophy,
    verifiedDetails:
      'Sample preview record · Advanced undefeated through three knockout rounds to finish 4th overall.',
    isSample: true,
  },
  {
    id: 'spt_05',
    category: 'Basketball',
    playerName: "St. Austin's Women's Varsity",
    competitionName: 'Regional Collegiate Invitational Cup',
    level: 'Inter-Collegiate',
    rank: '5th Place · Regional Semi-Finalist',
    year: '2026',
    playerPhotoUrl: ASSET_IMAGES.studentBoyTwo,
    awardPhotoUrl: ASSET_IMAGES.sportsTrophy,
    verifiedDetails:
      'Sample preview record · Captained by Tara Menon; top-five finish in the regional collegiate league.',
    isSample: true,
  },
  {
    id: 'spt_06',
    category: 'Swimming',
    playerName: 'Zoya Merchant',
    competitionName: 'District Aquatic Meet — 200m Freestyle',
    level: 'District',
    rank: '6th Place · Aquatic Finalist',
    year: '2026',
    playerPhotoUrl: ASSET_IMAGES.studentGirlOne,
    awardPhotoUrl: ASSET_IMAGES.sportsTrophy,
    verifiedDetails:
      'Sample preview record · Clocked personal best in the 200m Freestyle championship final.',
    isSample: true,
  },
];

export const SAMPLE_STUDENTS: StudentMemory[] = [
  {
    id: 'stu_01',
    fullName: 'Aadhya Krishnan',
    batchYear: '2026',
    stream: 'Science',
    motivationalMessage:
      'Stay endlessly curious, ask brave questions in every lab, and remember that kindness outlasts every grade.',
    photoUrl: ASSET_IMAGES.studentGraduate,
    portraitTheme: 'ivory-blue',
    consentConfirmed: true,
    isSample: true,
  },
  {
    id: 'stu_02',
    fullName: 'Vivaan Kapoor',
    batchYear: '2026',
    stream: 'Commerce',
    motivationalMessage:
      'Build things that outlive your résumé. The friendships forged along these colonnades are our truest capital.',
    photoUrl: ASSET_IMAGES.studentBoyOne,
    portraitTheme: 'slate-lapis',
    consentConfirmed: true,
    isSample: true,
  },
  {
    id: 'stu_03',
    fullName: 'Meera Nambiar',
    batchYear: '2026',
    stream: 'Arts',
    motivationalMessage:
      'Let literature teach you empathy and let history anchor your courage whenever the road ahead feels uncharted.',
    photoUrl: ASSET_IMAGES.studentGirlOne,
    portraitTheme: 'mist-cobalt',
    consentConfirmed: true,
    isSample: true,
  },
  {
    id: 'stu_04',
    fullName: 'Rohan Kulkarni',
    batchYear: '2026',
    stream: 'Science',
    motivationalMessage:
      'Every late evening solving calculus problems together became a memory I will carry into every university hall.',
    photoUrl: ASSET_IMAGES.studentBoyTwo,
    portraitTheme: 'silver-navy',
    consentConfirmed: true,
    isSample: true,
  },
  {
    id: 'stu_05',
    fullName: 'Ishita Sen',
    batchYear: '2026',
    stream: 'Commerce',
    motivationalMessage:
      'Lead quietly, verify your facts, and never miss a sunrise over the Heritage Lawn before morning assembly.',
    photoUrl: ASSET_IMAGES.facultyChem,
    portraitTheme: 'pearl-indigo',
    consentConfirmed: true,
    isSample: true,
  },
  {
    id: 'stu_06',
    fullName: 'Arjun Subramanian',
    batchYear: '2026',
    stream: 'Science',
    motivationalMessage:
      'To the batches arriving after us: leave the campus warmer, wiser, and more generous than you found it.',
    photoUrl: ASSET_IMAGES.studentBoyOne,
    portraitTheme: 'ice-steel',
    consentConfirmed: true,
    isSample: true,
  },
  {
    id: 'stu_07',
    fullName: 'Sanya Mirza-Rao',
    batchYear: '2026',
    stream: 'Arts',
    motivationalMessage:
      'Our voices learned clarity on this auditorium stage; carry that confidence wherever your craft takes you.',
    photoUrl: ASSET_IMAGES.studentGraduate,
    portraitTheme: 'alabaster-rose',
    consentConfirmed: true,
    isSample: true,
  },
  {
    id: 'stu_08',
    fullName: 'Karanveer Gill',
    batchYear: '2025',
    stream: 'Commerce',
    motivationalMessage:
      'From the track field to the library reading tables, every hour here taught us discipline with joy.',
    photoUrl: ASSET_IMAGES.studentBoyTwo,
    portraitTheme: 'cloud-lapis',
    consentConfirmed: true,
    isSample: true,
  },
  {
    id: 'stu_09',
    fullName: 'Niharika Joshi',
    batchYear: '2025',
    stream: 'Science',
    motivationalMessage:
      'Thank you to every mentor who saw potential in us long before we saw it in ourselves.',
    photoUrl: ASSET_IMAGES.studentGirlOne,
    portraitTheme: 'warm-slate',
    consentConfirmed: true,
    isSample: true,
  },
];

export const SAMPLE_TIMELINE: TimelineMilestone[] = [
  {
    id: 'tl_1971',
    year: '1971',
    title: 'Foundation of the Heritage Campus',
    category: 'Establishment',
    description:
      'Established with three foundational classrooms and an inaugural cohort of 94 students committed to accessible academic excellence.',
    sortYear: 1971,
    isSample: true,
  },
  {
    id: 'tl_1986',
    year: '1986',
    title: 'Inauguration of Science & Library Wing',
    category: 'Infrastructure',
    description:
      'Completed the limestone colonnade, central reading library of 18,000 volumes, and dedicated Physics and Chemistry laboratories.',
    sortYear: 1986,
    isSample: true,
  },
  {
    id: 'tl_1999',
    year: '1999',
    title: 'State Center for Academic Distinction',
    category: 'Academic',
    description:
      'Recorded our first 100% senior cohort pass milestone and established annual merit scholarships across Science, Commerce, and Arts.',
    sortYear: 1999,
    isSample: true,
  },
  {
    id: 'tl_2014',
    year: '2014',
    title: 'Synthetic Athletic Track & Auditorium',
    category: 'Infrastructure',
    description:
      'Opened the 400m collegiate athletic track and the 750-seat Acoustic Auditorium hosting regional symposia and cultural festivals.',
    sortYear: 2014,
    isSample: true,
  },
  {
    id: 'tl_2021',
    year: '2021',
    title: 'Golden Jubilee — 50 Years of Stewardship',
    category: 'Cultural',
    description:
      'Celebrated five decades of alumni across academia, public service, medicine, and engineering with a campus time capsule.',
    sortYear: 2021,
    isSample: true,
  },
  {
    id: 'tl_2026',
    year: '2026',
    title: 'Launch of the Digital College Legacy Portal',
    category: 'Milestone',
    description:
      'Created and gifted by the Graduating Class of 2026 to preserve verified faculty profiles, results, sports honors, and batch memories.',
    sortYear: 2026,
    isSample: true,
  },
];

export function getSamplePortalData(): PortalData {
  return {
    collegeInfo: SAMPLE_COLLEGE_INFO,
    faculty: SAMPLE_FACULTY,
    academicResults: SAMPLE_ACADEMIC_RESULTS,
    events: SAMPLE_EVENTS,
    eventCategories: SAMPLE_EVENT_CATEGORIES,
    sports: SAMPLE_SPORTS,
    students: SAMPLE_STUDENTS,
    timeline: SAMPLE_TIMELINE,
    isCloudInitialized: false,
  };
}
