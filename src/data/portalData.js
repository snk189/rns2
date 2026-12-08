export const GRADE_POINTS = {
  A: 4.0,
  'A−': 3.7,
  'A-': 3.7,
  'B+': 3.3,
  B: 3.0,
  'B−': 2.7,
  'B-': 2.7,
  'C+': 2.3,
  C: 2.0,
  'C−': 1.7,
  'C-': 1.7,
  D: 1.0,
  F: 0.0,
};

export function getGradePoints(grade) {
  const normalized = String(grade || '').trim().replace('-', '−');
  return GRADE_POINTS[normalized] ?? GRADE_POINTS[grade] ?? 0.0;
}

export function computeTermGpa(courses) {
  let weightedTenths = 0;
  let totalCredits = 0;
  for (const course of courses) {
    const pointsInTenths = Math.round(getGradePoints(course.grade) * 10);
    weightedTenths += pointsInTenths * course.credits;
    totalCredits += course.credits;
  }
  if (!totalCredits) return '0.00';
  return (Math.round(weightedTenths * 10 / totalCredits) / 100).toFixed(2);
}

export function computeTotalCredits(courses) {
  return courses.reduce((sum, c) => sum + c.credits, 0);
}

export function computeAttendanceDelta() {
  const fallPct = parseFloat(ATTENDANCE_DATA.fall.overall);
  const springPct = parseFloat(ATTENDANCE_DATA.spring.overall);
  const diff = fallPct - springPct;
  return `${diff >= 0 ? '+' : ''}${Number(diff.toFixed(1))}%`;
}

export function getSessionStatus(session, now = new Date()) {
  if (session.startMinutes == null || session.endMinutes == null) return null;
  const mins = now.getHours() * 60 + now.getMinutes();
  if (mins >= session.startMinutes && mins <= session.endMinutes) {
    return 'NOW';
  }
  return null;
}

export const INITIAL_STUDENT = {
  name: 'Maya Chen',
  studentId: 'NS-20481',
  email: 'maya.chen@northstar.edu',
  degree: 'BSc Computer Science',
  academicYear: 'Year 2 · Class of 2027',
  faculty: 'School of Computing & Design',
  expectedGraduation: 'June 2027',
  advisor: 'Dr. Elena Vance',
  advisorEmail: 'e.vance@northstar.edu',
  university: 'Northstar University',
  programLevel: 'Undergraduate',
  campus: 'Northstar Main Campus',
  standing: 'Good Standing · Dean’s List',
};

export const TERM_INFO = {
  semester: 'Fall semester',
  dateRange: '01 Sep — 19 Dec',
};

const termDateFormat = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
});

export function getCurrentTermInfo(today = new Date()) {
  const year = today.getFullYear();
  const start = Date.UTC(year, 8, 1);
  const end = Date.UTC(year, 11, 19);
  const date = Date.UTC(year, today.getMonth(), today.getDate());
  const dayMs = 86400000;
  const termDays = (end - start) / dayMs;
  const elapsedDays = Math.min(termDays, Math.max(0, (date - start) / dayMs));
  const weekNumber = Math.floor(elapsedDays / 7) + 1;
  const weekLabel = 'Week ' + String(weekNumber).padStart(2, '0');
  const status = date < start ? 'Upcoming term' : date > end ? 'Completed term' : 'Current term';
  const isActive = date >= start && date <= end;

  return {
    ...TERM_INFO,
    status,
    isActive,
    weekNumber,
    totalWeeks: Math.ceil((termDays + 1) / 7),
    weekLabel: isActive ? weekLabel : date < start ? 'Starts 01 Sep' : 'Ended 19 Dec',
    progressPercent: Math.round(elapsedDays / termDays * 100),
    heroDate: termDateFormat.format(today).toUpperCase() + (isActive ? ' · ' + weekLabel.toUpperCase() : ''),
  };
}

export const INITIAL_COURSES = [
  {
    id: 'cs-241',
    code: 'CS 241',
    title: 'Human–Computer Interaction',
    instructor: 'Dr. Sofia Ramirez',
    instructorEmail: 's.ramirez@northstar.edu',
    officeHours: 'Tue & Thu · 2:00 PM – 3:30 PM · Design Lab 04',
    credits: 4,
    grade: 'A',
    progress: 78,
    accent: 'lavender',
    scheduleSummary: 'Mon 09:00 AM (Lecture) · Fri 02:30 PM (Studio)',
    location: 'Design Lab 02',
    description:
      'Foundations of interactive systems, user research methods, rapid prototyping, heuristic evaluation, and accessibility-first interface design.',
    topics: [
      'Contextual inquiry & user journey mapping',
      'Cognitive load & visual hierarchy',
      'Interactive prototyping & usability testing',
      'WCAG accessibility & inclusive design',
    ],
    latestScore: '94 / 100',
  },
  {
    id: 'cs-210',
    code: 'CS 210',
    title: 'Data Structures & Algorithms',
    instructor: 'Prof. Oliver James',
    instructorEmail: 'o.james@northstar.edu',
    officeHours: 'Wed · 3:00 PM – 5:00 PM · Computing Lab 03',
    credits: 4,
    grade: 'A−',
    progress: 64,
    accent: 'mint',
    scheduleSummary: 'Mon 11:30 AM (Seminar) · Wed 01:00 PM (Lab)',
    location: 'Hall B · Room 14',
    description:
      'Analysis and implementation of trees, graphs, balanced search structures, dynamic programming, and amortized complexity.',
    topics: [
      'Asymptotic analysis & recurrence relations',
      'AVL, Red-Black trees & priority queues',
      'Shortest paths, MSTs & network flows',
      'Dynamic programming & greedy paradigms',
    ],
    latestScore: '91 / 100',
  },
  {
    id: 'ma-202',
    code: 'MA 202',
    title: 'Applied Statistics',
    instructor: 'Dr. Priya Patel',
    instructorEmail: 'p.patel@northstar.edu',
    officeHours: 'Mon · 1:30 PM – 3:00 PM · Science Hall 11',
    credits: 4,
    grade: 'B+',
    progress: 86,
    accent: 'peach',
    scheduleSummary: 'Tue 10:00 AM (Lecture)',
    location: 'Science Hall 03',
    description:
      'Probability distributions, statistical inference, hypothesis testing, regression modeling, and experimental design with real datasets.',
    topics: [
      'Sampling distributions & Central Limit Theorem',
      'Confidence intervals & hypothesis testing',
      'ANOVA & multiple linear regression',
      'Bayesian estimation & model diagnostics',
    ],
    latestScore: '87 / 100',
  },
  {
    id: 'rs-105',
    code: 'RS 105',
    title: 'Research Methods',
    instructor: 'Prof. Hannah Lee',
    instructorEmail: 'h.lee@northstar.edu',
    officeHours: 'Thu · 1:00 PM – 2:30 PM · Innovation Hub 204',
    credits: 4,
    grade: 'A',
    progress: 51,
    accent: 'blue',
    scheduleSummary: 'Mon 02:00 PM (Workshop) · Thu 11:00 AM (Seminar)',
    location: 'Innovation Hub',
    description:
      'Structured literature synthesis, empirical study design, qualitative and quantitative instrumentation, and scholarly writing.',
    topics: [
      'Formulating testable research questions',
      'Systematic literature reviews & synthesis',
      'Ethics, IRB protocols & reproducibility',
      'Technical reporting & peer presentation',
    ],
    latestScore: '96 / 100',
  },
];

const coursesByCode = new Map(INITIAL_COURSES.map((course) => [course.code, course]));

function timetableSession(id, courseCode, type, startMinutes, endMinutes) {
  const course = coursesByCode.get(courseCode);
  const hours = Math.floor(startMinutes / 60);
  const clockHour = String(hours % 12 || 12).padStart(2, '0');
  const clockMinute = String(startMinutes % 60).padStart(2, '0');
  return {
    id,
    time: clockHour + ':' + clockMinute,
    period: hours < 12 ? 'AM' : 'PM',
    startMinutes,
    endMinutes,
    title: course.title,
    meta: courseCode + ' · ' + type,
    room: course.location,
    accent: course.accent,
  };
}

export const WEEKLY_TIMETABLE = [
  {
    day: 'Monday',
    isToday: true,
    sessions: [
      {
        id: 'mon-1',
        time: '09:00',
        period: 'AM',
        startMinutes: 9 * 60,
        endMinutes: 10 * 60 + 15,
        title: 'Human–Computer Interaction',
        meta: 'CS 241 · Lecture',
        room: 'Design Lab 02',
        accent: 'lavender',
      },
      {
        id: 'mon-2',
        time: '11:30',
        period: 'AM',
        startMinutes: 11 * 60 + 30,
        endMinutes: 12 * 60 + 45,
        title: 'Data Structures & Algorithms',
        meta: 'CS 210 · Seminar',
        room: 'Hall B · Room 14',
        accent: 'mint',
      },
      {
        id: 'mon-3',
        time: '02:00',
        period: 'PM',
        startMinutes: 14 * 60,
        endMinutes: 15 * 60 + 15,
        title: 'Research Methods',
        meta: 'RS 105 · Workshop',
        room: 'Innovation Hub',
        accent: 'blue',
      },
      timetableSession('mon-4', 'MA 202', 'Tutorial', 15 * 60 + 30, 16 * 60 + 30),
    ],
  },
  {
    day: 'Tuesday',
    isToday: false,
    sessions: [
      timetableSession('tue-2', 'CS 241', 'Workshop', 8 * 60 + 45, 9 * 60 + 45),
      {
        id: 'tue-1',
        time: '10:00',
        period: 'AM',
        startMinutes: 10 * 60,
        endMinutes: 11 * 60 + 15,
        title: 'Applied Statistics',
        meta: 'MA 202 · Lecture',
        room: 'Science Hall 03',
        accent: 'peach',
      },
      timetableSession('tue-3', 'RS 105', 'Tutorial', 11 * 60 + 30, 12 * 60 + 30),
      timetableSession('tue-4', 'CS 210', 'Practice', 14 * 60, 15 * 60),
    ],
  },
  {
    day: 'Wednesday',
    isToday: false,
    sessions: [
      timetableSession('wed-2', 'MA 202', 'Workshop', 10 * 60, 11 * 60 + 15),
      {
        id: 'wed-1',
        time: '01:00',
        period: 'PM',
        startMinutes: 13 * 60,
        endMinutes: 14 * 60 + 30,
        title: 'Data Structures & Algorithms',
        meta: 'CS 210 · Lab',
        room: 'Computing Lab 01',
        accent: 'mint',
      },
      timetableSession('wed-3', 'CS 241', 'Seminar', 14 * 60 + 45, 15 * 60 + 45),
      timetableSession('wed-4', 'RS 105', 'Practice', 16 * 60, 17 * 60),
    ],
  },
  {
    day: 'Thursday',
    isToday: false,
    sessions: [
      timetableSession('thu-2', 'CS 210', 'Tutorial', 9 * 60, 10 * 60),
      {
        id: 'thu-1',
        time: '11:00',
        period: 'AM',
        startMinutes: 11 * 60,
        endMinutes: 12 * 60 + 15,
        title: 'Research Methods',
        meta: 'RS 105 · Seminar',
        room: 'Innovation Hub',
        accent: 'blue',
      },
      timetableSession('thu-3', 'CS 241', 'Practice', 12 * 60 + 30, 13 * 60 + 30),
      timetableSession('thu-4', 'MA 202', 'Seminar', 14 * 60, 15 * 60),
    ],
  },
  {
    day: 'Friday',
    isToday: false,
    sessions: [
      timetableSession('fri-2', 'MA 202', 'Problem solving', 9 * 60, 10 * 60),
      timetableSession('fri-3', 'CS 210', 'Workshop', 10 * 60 + 15, 11 * 60 + 15),
      timetableSession('fri-4', 'RS 105', 'Research clinic', 11 * 60 + 30, 12 * 60 + 30),
      {
        id: 'fri-1',
        time: '02:30',
        period: 'PM',
        startMinutes: 14 * 60 + 30,
        endMinutes: 16 * 60,
        title: 'Human–Computer Interaction',
        meta: 'CS 241 · Studio',
        room: 'Design Lab 02',
        accent: 'lavender',
      },
    ],
  },
];

export const WEEKLY_ACTIVITY = {
  thisWeek: {
    label: 'This week',
    totalHours: 20.5,
    previousHours: 17.5,
    updatedLabel: 'Updated 2h ago',
    bars: [
      { day: 'M', hours: 3.5, peak: false },
      { day: 'T', hours: 2.5, peak: false },
      { day: 'W', hours: 5.0, peak: true },
      { day: 'T', hours: 4.0, peak: false },
      { day: 'F', hours: 2.0, peak: false },
      { day: 'S', hours: 1.5, peak: false },
      { day: 'S', hours: 2.0, peak: false },
    ],
  },
  lastWeek: {
    label: 'Last week',
    totalHours: 17.5,
    previousHours: 16.2,
    updatedLabel: 'Previous week',
    bars: [
      { day: 'M', hours: 2.0, peak: false },
      { day: 'T', hours: 3.0, peak: false },
      { day: 'W', hours: 4.5, peak: true },
      { day: 'T', hours: 2.5, peak: false },
      { day: 'F', hours: 3.0, peak: false },
      { day: 'S', hours: 1.0, peak: false },
      { day: 'S', hours: 1.5, peak: false },
    ],
  },
};

export const MINIMUM_ATTENDANCE_PERCENT = 85;

export const ATTENDANCE_DATA = {
  fall: {
    id: 'fall',
    label: 'Fall semester',
    overall: '86%',
    requirementNote: 'Above the 85% university requirement',
    attended: '43 / 50',
    attendedNote: 'Across 4 enrolled courses',
    absences: '07',
    absencesNote: '2 excused · 5 unexcused',
    weekly: [
      { week: 'Sep 01', present: 67, absent: 33 },
      { week: 'Sep 08', present: 100, absent: 0 },
      { week: 'Sep 15', present: 67, absent: 33 },
      { week: 'Sep 22', present: 100, absent: 0 },
      { week: 'Sep 29', present: 67, absent: 33 },
      { week: 'Oct 06', present: 100, absent: 0 },
      { week: 'Oct 13', present: 67, absent: 33 },
      { week: 'Oct 20', present: 100, absent: 0 },
    ],
    recentTitle: 'RECENT CLASSES · FALL SEMESTER',
    recent: [
      {
        id: 'att-f-1',
        course: 'Human–Computer Interaction',
        meta: 'CS 241 · Oct 20, 2025',
        status: 'Present',
      },
      {
        id: 'att-f-2',
        course: 'Data Structures & Algorithms',
        meta: 'CS 210 · Oct 20, 2025',
        status: 'Present',
      },
      {
        id: 'att-f-3',
        course: 'Applied Statistics',
        meta: 'MA 202 · Oct 17, 2025',
        status: 'Absent',
      },
    ],
  },
  spring: {
    id: 'spring',
    label: 'Spring semester',
    overall: '89%',
    requirementNote: 'Above the 85% university requirement',
    attended: '40 / 45',
    attendedNote: 'Across 4 enrolled courses',
    absences: '05',
    absencesNote: '2 excused · 3 unexcused',
    weekly: [
      { week: 'Mar 31', present: 100, absent: 0 },
      { week: 'Apr 07', present: 82, absent: 18 },
      { week: 'Apr 14', present: 100, absent: 0 },
      { week: 'Apr 21', present: 76, absent: 24 },
      { week: 'Apr 28', present: 100, absent: 0 },
      { week: 'May 05', present: 86, absent: 14 },
      { week: 'May 12', present: 100, absent: 0 },
      { week: 'May 19', present: 70, absent: 30 },
    ],
    recentTitle: 'RECENT CLASSES · SPRING SEMESTER',
    recent: [
      {
        id: 'att-s-1',
        course: 'Human–Computer Interaction',
        meta: 'CS 241 · May 16, 2025',
        status: 'Present',
      },
      {
        id: 'att-s-2',
        course: 'Data Structures & Algorithms',
        meta: 'CS 210 · May 15, 2025',
        status: 'Absent',
      },
      {
        id: 'att-s-3',
        course: 'Applied Statistics',
        meta: 'MA 202 · May 14, 2025',
        status: 'Present',
      },
    ],
  },
};

export const ASSESSMENTS = [
  {
    id: 'res-1',
    title: 'Project 1 · Interface study',
    course: 'CS 241 · Human–Computer Interaction',
    date: 'Oct 15, 2025',
    score: '94 / 100',
    grade: 'A',
    credits: 4,
    isNew: true,
    feedback: 'Strong heuristic breakdown and clean accessible prototype flow.',
  },
  {
    id: 'res-2',
    title: 'Midterm examination',
    course: 'MA 202 · Applied Statistics',
    date: 'Oct 08, 2025',
    score: '87 / 100',
    grade: 'B+',
    credits: 4,
    isNew: true,
    feedback: 'Accurate inference work; review residual diagnostics on Q4.',
  },
  {
    id: 'res-3',
    title: 'Problem set 3',
    course: 'CS 210 · Data Structures & Algorithms',
    date: 'Oct 02, 2025',
    score: '91 / 100',
    grade: 'A−',
    credits: 4,
    isNew: false,
    feedback: 'Clean O(E log V) graph implementation and edge-case tests.',
  },
  {
    id: 'res-4',
    title: 'Literature review',
    course: 'RS 105 · Research Methods',
    date: 'Sep 24, 2025',
    score: '96 / 100',
    grade: 'A',
    credits: 4,
    isNew: false,
    feedback: 'Well-synthesized bibliography and clear methodology framing.',
  },
];

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-1',
    timestamp: 'TODAY · 9:42 AM',
    title: 'New grade posted for CS 241',
    body: 'Your Interface Study project has been graded. You received an A (94 / 100).',
    unread: true,
    targetPage: 'results',
  },
  {
    id: 'notif-2',
    timestamp: 'YESTERDAY · 3:15 PM',
    title: 'Room change: Data Structures',
    body: "Tomorrow's seminar will be held in Hall B · Room 14.",
    unread: false,
    targetPage: 'timetable',
  },
  {
    id: 'notif-3',
    timestamp: 'OCT 17 · 11:00 AM',
    title: 'Midterm week is coming up',
    body: 'Your midterm schedule is now available in the student calendar.',
    unread: false,
    targetPage: 'timetable',
  },
];

export const SUPPORT_FAQS = [
  {
    id: 'faq-1',
    q: 'How is my semester GPA calculated?',
    a: 'Your GPA is the credit-weighted average across enrolled courses: (grade points × course credits) ÷ total credits. On the 4.0 scale: A = 4.0, A− = 3.7, B+ = 3.3, B = 3.0.',
  },
  {
    id: 'faq-2',
    q: 'What is the minimum attendance requirement?',
    a: 'Northstar University requires at least 85% overall attendance per term. Excused medical or academic absences should be submitted to your faculty office within 5 business days.',
  },
  {
    id: 'faq-3',
    q: 'How do I download or request an official transcript?',
    a: 'Go to Results → Academic results and select Download transcript to export your unofficial academic record immediately, or contact the Registrar via Student Support for sealed copies.',
  },
  {
    id: 'faq-4',
    q: 'How do I update my student profile or report a room conflict?',
    a: 'Visit My profile → Edit profile to update your contact details. For timetable conflicts or classroom changes, open a support request below.',
  },
];

export const INITIAL_SETTINGS = {
  emailAlerts: true,
  gradeAlerts: true,
  attendanceAlerts: true,
  weeklyDigest: 'Monday mornings',
  compactTimetable: false,
  reducedMotion: false,
  language: 'EN',
};

export const CAMPUS_SLIDES = [
  {
    index: '01 / 04',
    title: 'THE NORTHSTAR QUAD',
    sky: 'linear-gradient(180deg, #8b9b7a 0%, #bdc59a 56%, #d8c99e 100%)',
    ground: '#a39772',
    sunRight: '17%',
    sunTop: '24%',
  },
  {
    index: '02 / 04',
    title: 'DESIGN & COMPUTING LAB',
    sky: 'linear-gradient(180deg, #7f9482 0%, #b4c4ad 56%, #d7d4b3 100%)',
    ground: '#959073',
    sunRight: '26%',
    sunTop: '20%',
  },
  {
    index: '03 / 04',
    title: 'NORTHSTAR LIBRARY',
    sky: 'linear-gradient(180deg, #87987c 0%, #c0c79f 56%, #dfd1a6 100%)',
    ground: '#9e916f',
    sunRight: '68%',
    sunTop: '22%',
  },
  {
    index: '04 / 04',
    title: 'INNOVATION HUB',
    sky: 'linear-gradient(180deg, #7b8f83 0%, #adc0ab 56%, #d2d1b2 100%)',
    ground: '#8f8b6f',
    sunRight: '14%',
    sunTop: '28%',
  },
];

export const LANDING_COPY = {
  EN: {
    code: 'EN',
    label: 'English',
    kicker: 'YOUR CAMPUS, IN SYNC',
    headlineStart: 'Make room for ',
    headlineEm: "what's next.",
    sub: 'One place for your classes, your progress, and everything in between.',
    tagline: 'Curiosity takes you places.',
    welcome: 'WELCOME TO NORTHSTAR',
    panelTitle: 'Your campus, all in one place.',
    panelSub: 'Your classes, progress, and campus updates—ready when you are.',
    cta: 'Explore the student portal',
    privacy: 'Privacy & terms',
    signedOut: 'You have been signed out of your student session.',
  },
  ES: {
    code: 'ES',
    label: 'Español',
    kicker: 'TU CAMPUS, EN SINTONÍA',
    headlineStart: 'Haz espacio para ',
    headlineEm: 'lo que sigue.',
    sub: 'Un solo lugar para tus clases, tu progreso y todo lo demás.',
    tagline: 'La curiosidad te lleva lejos.',
    welcome: 'BIENVENIDO A NORTHSTAR',
    panelTitle: 'Tu campus, en un solo lugar.',
    panelSub: 'Tus clases, progreso y avisos del campus—listos cuando tú lo estés.',
    cta: 'Explorar el portal estudiantil',
    privacy: 'Privacidad y términos',
    signedOut: 'Has cerrado sesión en tu portal estudiantil.',
  },
  FR: {
    code: 'FR',
    label: 'Français',
    kicker: 'VOTRE CAMPUS, SYNCHRONISÉ',
    headlineStart: 'Faites place à ',
    headlineEm: 'la suite.',
    sub: 'Un seul espace pour vos cours, vos progrès et tout le reste.',
    tagline: 'La curiosité vous mène loin.',
    welcome: 'BIENVENUE À NORTHSTAR',
    panelTitle: 'Votre campus, au même endroit.',
    panelSub: 'Vos cours, vos progrès et les actualités du campus—à portée de main.',
    cta: 'Ouvrir le portail étudiant',
    privacy: 'Confidentialité et conditions',
    signedOut: 'Vous avez été déconnecté de votre session étudiante.',
  },
};

export const PAGE_BREADCRUMBS = {
  overview: { section: 'My space', title: 'Student dashboard' },
  profile: { section: 'My space', title: 'My profile' },
  attendance: { section: 'My space', title: 'Attendance' },
  courses: { section: 'My space', title: 'My courses' },
  timetable: { section: 'My space', title: 'Weekly timetable' },
  results: { section: 'My space', title: 'Academic results' },
  notifications: { section: 'My space', title: 'Notifications' },
  support: { section: 'Campus tools', title: 'Help & support' },
  settings: { section: 'Account', title: 'Settings' },
  assignments: { section: 'My space', title: 'Assignments' },
  'event-planner': { section: 'My space', title: 'Can I Go?' },
};

export function getLocalTodayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysIso(baseIso, offsetDays) {
  const [y, m, d] = baseIso.split('-').map(Number);
  const dt = new Date(y, m - 1, d + offsetDays);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(
    dt.getDate()
  ).padStart(2, '0')}`;
}

export function validateAssignmentInput({
  title,
  subject,
  dueDate,
  dueBadInput = false,
  existingAssignments = [],
}) {
  const cleanTitle = String(title || '').trim();
  const cleanSubject = String(subject || '').trim();
  const cleanDate = String(dueDate || '').trim();
  const errors = {};

  const titleLetters = (cleanTitle.match(/[a-zA-Z]/g) || []).length;
  const subjectLetters = (cleanSubject.match(/[a-zA-Z]/g) || []).length;

  if (!cleanTitle) {
    errors.title = 'Please enter an assignment title.';
  } else if (cleanTitle.length > 80) {
    errors.title = 'Title must be 80 characters or fewer.';
  } else if (titleLetters < 2) {
    errors.title = 'Enter a valid title containing at least 2 letters (not numbers or symbols only).';
  }

  if (!cleanSubject) {
    errors.subject = 'Please enter or select a subject.';
  } else if (cleanSubject.length > 80) {
    errors.subject = 'Subject must be 80 characters or fewer.';
  } else if (subjectLetters < 2) {
    errors.subject = 'Enter a valid subject containing at least 2 letters (e.g., CS 210 or Physics).';
  }

  if (dueBadInput) {
    errors.dueDate = 'The due date entered is incomplete or not a valid calendar date.';
  } else if (!cleanDate) {
    errors.dueDate = 'Please choose a due date.';
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(cleanDate)) {
    errors.dueDate = 'Please enter a valid date (YYYY-MM-DD).';
  } else {
    const [y, m, d] = cleanDate.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    const isRealDate =
      y >= 2025 &&
      y <= 2028 &&
      dt.getFullYear() === y &&
      dt.getMonth() === m - 1 &&
      dt.getDate() === d;
    if (!isRealDate) {
      errors.dueDate = 'Please enter a valid academic due date between 2025 and 2028.';
    }
  }

  if (Object.keys(errors).length === 0) {
    const isDuplicate = existingAssignments.some(
      (item) =>
        item.title.trim().toLowerCase() === cleanTitle.toLowerCase() &&
        item.subject.trim().toLowerCase() === cleanSubject.toLowerCase() &&
        item.dueDate === cleanDate
    );
    if (isDuplicate) {
      errors.form = 'This exact assignment (same title, subject, and due date) is already tracked.';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    cleaned: {
      title: cleanTitle,
      subject: cleanSubject,
      dueDate: cleanDate,
    },
  };
}

export function getAssignmentMeta(assignment, todayIso = getLocalTodayIso()) {
  const [ty, tm, td] = todayIso.split('-').map(Number);
  const [dy, dm, dd] = String(assignment.dueDate || todayIso)
    .split('-')
    .map(Number);
  const todayUtc = Date.UTC(ty, tm - 1, td);
  const dueUtc = Date.UTC(dy, dm - 1, dd);
  const daysDiff = Math.round((dueUtc - todayUtc) / 86400000);

  const isOverdue = !assignment.completed && daysDiff < 0;
  const isDueToday = !assignment.completed && daysDiff === 0;
  const isDueSoon = !assignment.completed && daysDiff > 0 && daysDiff <= 3;

  const formattedDate = new Date(dy, dm - 1, dd).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  let statusLabel = '';
  let statusKind = 'upcoming';
  if (assignment.completed) {
    statusLabel = 'Completed';
    statusKind = 'completed';
  } else if (isOverdue) {
    const lateDays = Math.abs(daysDiff);
    statusLabel = `Overdue · ${lateDays}d late`;
    statusKind = 'overdue';
  } else if (isDueToday) {
    statusLabel = 'Due today';
    statusKind = 'due-today';
  } else if (isDueSoon) {
    statusLabel = `Due in ${daysDiff}d`;
    statusKind = 'due-soon';
  } else {
    statusLabel = `Due in ${daysDiff}d`;
    statusKind = 'upcoming';
  }

  return {
    daysDiff,
    isOverdue,
    isDueToday,
    isDueSoon,
    formattedDate,
    statusLabel,
    statusKind,
  };
}

export function buildInitialAssignments() {
  const today = getLocalTodayIso();
  return [
    {
      id: 'asgn-1',
      title: 'Graph traversal writeup',
      subject: 'CS 210 · Data Structures & Algorithms',
      dueDate: addDaysIso(today, -3),
      completed: false,
    },
    {
      id: 'asgn-2',
      title: 'Hypothesis testing lab',
      subject: 'MA 202 · Applied Statistics',
      dueDate: addDaysIso(today, -1),
      completed: false,
    },
    {
      id: 'asgn-3',
      title: 'Usability heuristic report',
      subject: 'CS 241 · Human–Computer Interaction',
      dueDate: addDaysIso(today, 2),
      completed: false,
    },
    {
      id: 'asgn-4',
      title: 'Methodology peer critique',
      subject: 'RS 105 · Research Methods',
      dueDate: addDaysIso(today, 6),
      completed: false,
    },
    {
      id: 'asgn-5',
      title: 'Interface study prototype',
      subject: 'CS 241 · Human–Computer Interaction',
      dueDate: addDaysIso(today, -5),
      completed: true,
    },
  ];
}

export function getSubjectAccent(text) {
  const s = String(text || '').toLowerCase();
  if (s.includes('cs 241') || s.includes('human') || s.includes('hci')) return 'lavender';
  if (s.includes('cs 210') || s.includes('data structures') || s.includes('algorithm')) return 'mint';
  if (s.includes('ma 202') || s.includes('statistics')) return 'peach';
  if (s.includes('rs 105') || s.includes('research')) return 'blue';
  return 'sage';
}

export function getGradeAccent(grade) {
  const g = String(grade || '').trim().replace('-', '−');
  if (g === 'A') return 'grade-a';
  if (g === 'A−') return 'grade-a-minus';
  if (g === 'B+' || g === 'B') return 'grade-b';
  return 'grade-low';
}
