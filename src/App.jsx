import React, { useEffect, useRef, useState } from 'react';
import LandingPage from './components/LandingPage';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import OverviewPage from './components/OverviewPage';
import AssignmentsPage from './components/AssignmentsPage';
import EventPlannerPage from './components/EventPlannerPage';
import {
  AttendancePage,
  CoursesPage,
  NotificationsPage,
  ProfilePage,
  ResultsPage,
  SettingsPage,
  SupportPage,
  TimetablePage,
} from './components/SubPages';
import {
  CourseDetailModal,
  EditProfileModal,
  PrivacyModal,
  SupportTicketModal,
  ToastBanner,
} from './components/Modals';
import {
  ASSESSMENTS,
  buildInitialAssignments,
  getAssignmentMeta,
  getCurrentTermInfo,
  getLocalTodayIso,
  INITIAL_COURSES,
  INITIAL_NOTIFICATIONS,
  INITIAL_SETTINGS,
  INITIAL_STUDENT,
  PAGE_BREADCRUMBS,
  TERM_INFO,
  WEEKLY_TIMETABLE,
} from './data/portalData';

const VALID_PAGES = new Set([
  'overview',
  'profile',
  'attendance',
  'courses',
  'assignments',
  'event-planner',
  'timetable',
  'results',
  'notifications',
  'support',
  'settings',
]);

const STORAGE_KEY = 'northstar_portal_state_v1';

function parseHashPage() {
  const raw = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  return VALID_PAGES.has(raw) ? raw : 'overview';
}

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export default function App() {
  const saved = useRef(loadSavedState()).current;

  const [signedIn, setSignedIn] = useState(saved?.signedIn ?? false);
  const [signedOutBanner, setSignedOutBanner] = useState(false);
  const [language, setLanguage] = useState(saved?.language ?? 'EN');
  const [activePage, setActivePage] = useState(() =>
    saved?.signedIn ? parseHashPage() : 'overview'
  );
  const [student, setStudent] = useState(saved?.student ?? INITIAL_STUDENT);
  const [courses] = useState(INITIAL_COURSES);
  const [assessments, setAssessments] = useState(
    saved?.assessments ?? ASSESSMENTS
  );
  const [assignments, setAssignments] = useState(
    () => saved?.assignments ?? buildInitialAssignments()
  );
  const [eventPlan, setEventPlan] = useState(saved?.eventPlan ?? null);
  const [notifications, setNotifications] = useState(
    saved?.notifications ?? INITIAL_NOTIFICATIONS
  );
  const [settings, setSettings] = useState(saved?.settings ?? INITIAL_SETTINGS);
  const [unseenResultsCount, setUnseenResultsCount] = useState(
    saved?.unseenResultsCount ?? 2
  );

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [supportModalOpen, setSupportModalOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [toast, setToast] = useState('');

  const mainAreaRef = useRef(null);
  const toastTimerRef = useRef(null);

  function showToast(msg) {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(''), 4000);
  }

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          signedIn,
          language,
          student,
          assessments,
          assignments,
          eventPlan,
          notifications,
          settings,
          unseenResultsCount,
        })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [
    signedIn,
    language,
    student,
    assessments,
    assignments,
    eventPlan,
    notifications,
    settings,
    unseenResultsCount,
  ]);

  useEffect(() => {
    if (!signedIn) {
      document.title = 'Northstar — Student Portal';
      return;
    }
    const pageMeta = PAGE_BREADCRUMBS[activePage];
    document.title = pageMeta
      ? `${pageMeta.title} · Northstar`
      : 'Northstar — Student Portal';
  }, [signedIn, activePage]);

  useEffect(() => {
    function handleHashChange() {
      if (!signedIn) return;
      const next = parseHashPage();
      setActivePage(next);
      window.scrollTo(0, 0);
      if (mainAreaRef.current) mainAreaRef.current.scrollTop = 0;
    }
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [signedIn]);

  function navigateTo(pageId) {
    const target = VALID_PAGES.has(pageId) ? pageId : 'overview';
    setActivePage(target);
    setMobileNavOpen(false);
    if (window.location.hash !== `#/${target}`) {
      window.location.hash = `#/${target}`;
    }
    if (target === 'results' && unseenResultsCount > 0) {
      setUnseenResultsCount(0);
    }
    window.scrollTo(0, 0);
    if (mainAreaRef.current) mainAreaRef.current.scrollTop = 0;
  }

  function handleSignIn(identifier) {
    setSignedIn(true);
    setSignedOutBanner(false);
    if (identifier && identifier.includes('@') && identifier !== student.email) {
      setStudent((prev) => ({ ...prev, email: identifier }));
    }
    setActivePage('overview');
    window.location.hash = '#/overview';
    window.scrollTo(0, 0);
    showToast(`Welcome back, ${student.name.split(' ')[0]}.`);
  }

  function handleSignOut() {
    setSignedIn(false);
    setSignedOutBanner(true);
    setMobileNavOpen(false);
    setSelectedCourse(null);
    setEditProfileOpen(false);
    setSupportModalOpen(false);
    window.location.hash = '#/';
    window.scrollTo(0, 0);
  }

  function handleMarkNotificationRead(id) {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: false } : n))
    );
  }

  function handleMarkAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    showToast('All notifications marked as read.');
  }

  function handleDownloadTranscript(stu, courseList, assessmentList, gpaValue) {
    const lines = [
      'NORTHSTAR UNIVERSITY — UNOFFICIAL ACADEMIC TRANSCRIPT',
      '======================================================',
      `Student Name:        ${stu.name}`,
      `Student ID:          ${stu.studentId}`,
      `University Email:    ${stu.email}`,
      `Degree Programme:    ${stu.degree}`,
      `Academic Year:       ${stu.academicYear}`,
      `Faculty:             ${stu.faculty}`,
      `Academic Standing:   ${stu.standing}`,
      `Term:                ${TERM_INFO.semester} 2025 (${TERM_INFO.dateRange})`,
      '',
      `Semester GPA:        ${gpaValue} / 4.00`,
      'Credits This Term:   16 cr',
      'Credits Completed:   64 / 120 cr',
      '',
      'ENROLLED COURSES — FALL 2025',
      '------------------------------------------------------',
      ...courseList.map(
        (c) =>
          `${c.code.padEnd(8)} | ${c.title.padEnd(30)} | ${c.credits} cr | Grade: ${c.grade}`
      ),
      '',
      'ASSESSMENT BREAKDOWN',
      '------------------------------------------------------',
      ...assessmentList.map(
        (a) =>
          `${a.date.padEnd(14)} | ${a.title.padEnd(28)} | ${a.score.padEnd(9)} | ${a.grade}`
      ),
      '',
      `Generated on ${new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })} via Northstar Student Portal`,
    ];

    const blob = new Blob([lines.join('\n')], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Northstar_Transcript_${stu.studentId}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast(`Transcript downloaded (${stu.studentId}).`);
  }

  function handleSaveProfile(updated) {
    setStudent(updated);
    showToast('Profile details updated.');
  }

  function handleUpdateSettings(patch) {
    setSettings((prev) => ({ ...prev, ...patch }));
    showToast('Preferences saved.');
  }

  function handleResetSettings() {
    setSettings(INITIAL_SETTINGS);
    showToast('Preferences reset to defaults.');
  }

  function handleAddAssignment({ title, subject, dueDate }) {
    const newItem = {
      id: `asgn-${Date.now()}`,
      title,
      subject,
      dueDate,
      completed: false,
    };
    setAssignments((prev) => [newItem, ...prev]);
    showToast(`Assignment added: "${title}"`);
  }

  function handleToggleAssignment(id) {
    let toggledTitle = '';
    let nextDone = false;
    setAssignments((prev) =>
      prev.map((a) => {
        if (a.id !== id) return a;
        toggledTitle = a.title;
        nextDone = !a.completed;
        return { ...a, completed: nextDone };
      })
    );
    if (toggledTitle) {
      showToast(
        nextDone
          ? `Marked "${toggledTitle}" as completed.`
          : `Reopened "${toggledTitle}".`
      );
    }
  }

  function handleDeleteAssignment(id) {
    const target = assignments.find((a) => a.id === id);
    setAssignments((prev) => prev.filter((a) => a.id !== id));
    if (target) {
      showToast(`Removed "${target.title}".`);
    }
  }

  const todayIso = getLocalTodayIso();
  const currentTerm = getCurrentTermInfo();
  const pendingAssignmentsCount = assignments.filter((a) => !a.completed).length;
  const overdueAssignmentsCount = assignments.filter(
    (a) => !a.completed && getAssignmentMeta(a, todayIso).isOverdue
  ).length;
  const unreadNotificationsCount = notifications.filter((n) => n.unread).length;
  const todaySessions = WEEKLY_TIMETABLE[0].sessions;

  return (
    <div
      className={`app-root ${settings.compactTimetable ? 'compact-mode' : ''} ${
        settings.reducedMotion ? 'reduced-motion' : ''
      }`}
    >
      {!signedIn ? (
        <LandingPage
          language={language}
          onChangeLanguage={setLanguage}
          onSignIn={handleSignIn}
          onOpenPrivacy={() => setPrivacyOpen(true)}
          signedOutBanner={signedOutBanner}
        />
      ) : (
        <div className="portal-shell">
          <Sidebar
            activePage={activePage}
            onNavigate={navigateTo}
            student={student}
            termInfo={currentTerm}
            unseenResultsCount={unseenResultsCount}
            unreadNotificationsCount={unreadNotificationsCount}
            pendingAssignmentsCount={pendingAssignmentsCount}
            overdueAssignmentsCount={overdueAssignmentsCount}
            onSignOut={handleSignOut}
            mobileOpen={mobileNavOpen}
            onCloseMobile={() => setMobileNavOpen(false)}
          />

          <div className="portal-main" ref={mainAreaRef}>
            <Topbar
              activePage={activePage}
              student={student}
              courses={courses}
              assessments={assessments}
              assignments={assignments}
              notifications={notifications}
              onNavigate={navigateTo}
              onOpenCourse={setSelectedCourse}
              onMarkNotificationRead={handleMarkNotificationRead}
              onMarkAllRead={handleMarkAllRead}
              onSignOut={handleSignOut}
              onOpenMobileNav={() => setMobileNavOpen(true)}
            />

            <main className="portal-content">
              {activePage === 'overview' && (
                <OverviewPage
                  student={student}
                  termInfo={currentTerm}
                  courses={courses}
                  assignments={assignments}
                  todaySessions={todaySessions}
                  onNavigate={navigateTo}
                  onOpenCourse={setSelectedCourse}
                  onToggleAssignment={handleToggleAssignment}
                />
              )}
              {activePage === 'profile' && (
                <ProfilePage
                  student={student}
                  onOpenEditProfile={() => setEditProfileOpen(true)}
                />
              )}
              {activePage === 'attendance' && (
                <AttendancePage onNavigate={navigateTo} />
              )}
              {activePage === 'courses' && (
                <CoursesPage
                  courses={courses}
                  onNavigate={navigateTo}
                  onOpenCourse={setSelectedCourse}
                />
              )}
              {activePage === 'assignments' && (
                <AssignmentsPage
                  courses={courses}
                  assignments={assignments}
                  onAddAssignment={handleAddAssignment}
                  onToggleAssignment={handleToggleAssignment}
                  onDeleteAssignment={handleDeleteAssignment}
                />
              )}
              {activePage === 'event-planner' && (
                <EventPlannerPage
                  assignments={assignments}
                  plan={eventPlan}
                  onChangePlan={setEventPlan}
                  onNavigate={navigateTo}
                />
              )}
              {activePage === 'timetable' && (
                <TimetablePage onNavigate={navigateTo} />
              )}
              {activePage === 'results' && (
                <ResultsPage
                  student={student}
                  courses={courses}
                  assessments={assessments}
                  onDownloadTranscript={handleDownloadTranscript}
                />
              )}
              {activePage === 'notifications' && (
                <NotificationsPage
                  notifications={notifications}
                  onMarkRead={handleMarkNotificationRead}
                  onMarkAllRead={handleMarkAllRead}
                  onNavigate={navigateTo}
                />
              )}
              {activePage === 'support' && (
                <SupportPage
                  onOpenSupportModal={() => setSupportModalOpen(true)}
                />
              )}
              {activePage === 'settings' && (
                <SettingsPage
                  settings={settings}
                  onUpdateSettings={handleUpdateSettings}
                  onResetSettings={handleResetSettings}
                />
              )}
            </main>

            <footer className="portal-footer">
              <span>© 2025 Northstar University</span>
              <span className="status-ok">
                <i className="live-dot" aria-hidden="true" />
                All systems operational
              </span>
              <button
                type="button"
                className="link-plain"
                onClick={() => setPrivacyOpen(true)}
              >
                Privacy &amp; terms
              </button>
            </footer>
          </div>
        </div>
      )}

      <CourseDetailModal
        course={selectedCourse}
        onClose={() => setSelectedCourse(null)}
        onNavigate={navigateTo}
      />
      <EditProfileModal
        open={editProfileOpen}
        student={student}
        onClose={() => setEditProfileOpen(false)}
        onSave={handleSaveProfile}
      />
      <SupportTicketModal
        open={supportModalOpen}
        student={student}
        onClose={() => setSupportModalOpen(false)}
        onSubmitted={(ticketId, subject) =>
          showToast(`Support request ${ticketId} sent: "${subject}"`)
        }
      />
      <PrivacyModal open={privacyOpen} onClose={() => setPrivacyOpen(false)} />
      <ToastBanner toast={toast} onDismiss={() => setToast('')} />
    </div>
  );
}
