import React, { useEffect, useRef, useState } from 'react';
import GpaProjector from './GpaProjector';
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  ChevronDownIcon,
} from './Icons';
import {
  ATTENDANCE_DATA,
  computeTermGpa,
  getGradeAccent,
  getSessionStatus,
  getSubjectAccent,
  SUPPORT_FAQS,
  WEEKLY_TIMETABLE,
} from '../data/portalData';

export function ProfilePage({ student, onOpenEditProfile }) {
  const initials = student.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  const fields = [
    { label: 'Student ID', value: student.studentId },
    { label: 'University email', value: student.email },
    { label: 'Degree programme', value: student.degree },
    { label: 'Academic year', value: student.academicYear },
    { label: 'Faculty', value: student.faculty },
    { label: 'Expected graduation', value: student.expectedGraduation },
    { label: 'Academic advisor', value: `${student.advisor} (${student.advisorEmail})` },
    { label: 'Campus & standing', value: `${student.campus} · ${student.standing}` },
  ];

  return (
    <div className="page-stack">
      <header className="subpage-header">
        <div>
          <div className="mono-kicker">YOUR DETAILS</div>
          <h1>My profile</h1>
          <p>Your student identity, all in one place.</p>
        </div>
      </header>

      <section className="panel profile-hero">
        <div className="profile-hero-left">
          <div className="avatar-circle large">{initials || 'MC'}</div>
          <div>
            <span className="status-pill active">ACTIVE STUDENT</span>
            <h2>{student.name}</h2>
            <p>
              {student.degree} · {student.academicYear}
            </p>
          </div>
        </div>
        <button
          type="button"
          className="btn-primary"
          onClick={onOpenEditProfile}
        >
          Edit profile
        </button>
      </section>

      <section className="profile-grid" aria-label="Student profile fields">
        {fields.map((f) => (
          <article key={f.label} className="panel detail-card">
            <span className="mono-kicker">{f.label.toUpperCase()}</span>
            <strong>{f.value}</strong>
          </article>
        ))}
      </section>
    </div>
  );
}

export function AttendancePage({ onNavigate }) {
  const [semester, setSemester] = useState('fall');
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const data = ATTENDANCE_DATA[semester];

  useEffect(() => {
    function handleOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    function handleEscape(e) {
      if (e.key === 'Escape') setMenuOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  return (
    <div className="page-stack">
      <header className="subpage-header row-between">
        <div>
          <div className="mono-kicker">SHOWING UP COUNTS</div>
          <h1>Attendance</h1>
          <p>Your class attendance at a glance.</p>
        </div>
        <div className="dropdown-wrap" ref={menuRef}>
          <button
            type="button"
            id="attendance-semester"
            className="dropdown-trigger semester-btn"
            aria-label="Select semester"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span>{data.label}</span>
            <ChevronDownIcon size={13} />
          </button>
          {menuOpen && (
            <div className="popover-menu" role="menu" aria-label="Semester selector">
              <button
                type="button"
                role="menuitemradio"
                aria-checked={semester === 'fall'}
                className={`popover-item ${semester === 'fall' ? 'active' : ''}`}
                onClick={() => {
                  setSemester('fall');
                  setMenuOpen(false);
                }}
              >
                Fall semester
              </button>
              <button
                type="button"
                role="menuitemradio"
                aria-checked={semester === 'spring'}
                className={`popover-item ${semester === 'spring' ? 'active' : ''}`}
                onClick={() => {
                  setSemester('spring');
                  setMenuOpen(false);
                }}
              >
                Spring semester
              </button>
            </div>
          )}
        </div>
      </header>

      <section className="metrics-grid">
        <article className="panel stat-box">
          <div className="mono-kicker">OVERALL ATTENDANCE</div>
          <div className="big-stat">{data.overall}</div>
          <p className="muted-sm">{data.requirementNote}</p>
        </article>
        <article className="panel stat-box">
          <div className="mono-kicker">CLASSES ATTENDED</div>
          <div className="big-stat">{data.attended}</div>
          <p className="muted-sm">{data.attendedNote}</p>
        </article>
        <article className="panel stat-box">
          <div className="mono-kicker">ABSENCES</div>
          <div className="big-stat">{data.absences}</div>
          <p className="muted-sm">{data.absencesNote}</p>
        </article>
      </section>

      <section className="panel" aria-label="Attendance by week">
        <div className="panel-header">
          <div>
            <div className="mono-kicker">WEEKLY BREAKDOWN · {data.label.toUpperCase()}</div>
            <h2>Attendance by week</h2>
          </div>
          <div className="legend-pair">
            <span className="legend-dot-row">
              <i className="dot-green" aria-hidden="true" />
              Present
            </span>
            <span className="legend-dot-row">
              <i className="dot-peach" aria-hidden="true" />
              Absent
            </span>
          </div>
        </div>

        <div className="att-chart-wrap">
          <div className="y-axis att-y-axis" aria-hidden="true">
            <span>100%</span>
            <span>50%</span>
            <span>0%</span>
          </div>
          <div className="att-plot-area">
            <div className="chart-guide-lines" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <div className="att-bars-grid">
              {data.weekly.map((w) => (
                <div
                  key={w.week}
                  className="att-bar-col"
                  title={`${w.week}: ${w.present}% present, ${w.absent}% absent`}
                >
                  <div className="att-track stacked">
                    {w.absent > 0 && (
                      <span className="att-fill absent" style={{ height: `${w.absent}%` }} />
                    )}
                    <span className="att-fill present" style={{ height: `${w.present}%` }} />
                  </div>
                  <span className="att-week-label">{w.week}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="panel" aria-label="Recent classes">
        <div className="panel-header">
          <div>
            <div className="mono-kicker">{data.recentTitle}</div>
            <h2>Latest attendance</h2>
          </div>
        </div>
        <div className="recent-att-list">
          {data.recent.map((r) => (
            <div key={r.id} className="recent-att-row">
              <div>
                <strong>{r.course}</strong>
                <span>{r.meta}</span>
              </div>
              <span className={`att-badge ${r.status.toLowerCase()}`}>{r.status}</span>
            </div>
          ))}
        </div>
        {onNavigate && (
          <div className="panel-footer-row">
            <span className="muted-sm">Planning to attend an upcoming event or conference?</span>
            <button
              type="button"
              className="text-link-btn"
              onClick={() => onNavigate('event-planner')}
            >
              <span>Check attendance impact (Can I Go?)</span>
              <ArrowRightIcon size={13} />
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

export function CoursesPage({ courses, onNavigate, onOpenCourse }) {
  return (
    <div className="page-stack">
      <header className="subpage-header row-between">
        <div>
          <div className="mono-kicker">FALL SEMESTER · 2025</div>
          <h1>My courses</h1>
          <p>Everything you're learning this semester.</p>
        </div>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => onNavigate('timetable')}
        >
          Timetable →
        </button>
      </header>

      <section className="courses-grid">
        {courses.map((course) => (
          <article key={course.id} className="panel course-card">
            <div className="course-card-top">
              <div className="course-badges">
                <span className={`course-code-pill accent-${course.accent}`}>
                  {course.code}
                </span>
                <span className="credits-pill">{course.credits} CREDITS</span>
              </div>
              <span className={`grade-pill ${getGradeAccent(course.grade)}`}>
                {course.grade}
              </span>
            </div>
            <h2>{course.title}</h2>
            <p className="course-instructor">{course.instructor}</p>
            <p className="course-desc-short">{course.scheduleSummary}</p>

            <div className="course-progress-block">
              <div className="course-progress-row">
                <span>Course progress</span>
                <strong>{course.progress}%</strong>
              </div>
              <div className="progress-track">
                <span style={{ width: `${course.progress}%` }} />
              </div>
            </div>

            <button
              type="button"
              className="course-detail-btn"
              onClick={() => onOpenCourse(course)}
            >
              <span>View course details</span>
              <ArrowRightIcon size={13} />
            </button>
          </article>
        ))}
      </section>
    </div>
  );
}

const scheduleClock = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'UTC',
});

export function ScheduleTimeRange({ startMinutes, endMinutes }) {
  const start = scheduleClock.format(startMinutes * 60000);
  const end = scheduleClock.format(endMinutes * 60000);
  return (
    <div className="schedule-time" title={start + ' to ' + end}>
      <strong><time dateTime={start}>{start}</time></strong>
      <span>–<time dateTime={end}>{end}</time></span>
    </div>
  );
}

export function TimetablePage({ onNavigate }) {
  return (
    <div className="page-stack">
      <header className="subpage-header row-between">
        <div>
          <div className="mono-kicker">FALL SEMESTER · 2025</div>
          <h1>Weekly timetable</h1>
          <p>Your lectures, seminars, and studio sessions for the week.</p>
        </div>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => onNavigate('courses')}
        >
          ← Back to courses
        </button>
      </header>

      <div className="timetable-days">
        {WEEKLY_TIMETABLE.map((day) => (
          <section key={day.day} className="panel day-card">
            <div className="day-card-head">
              <h2>{day.day}</h2>
              {day.isToday && <span className="today-pill">TODAY</span>}
            </div>
            <div className="schedule-list">
              {day.sessions.map((item) => (
                <div key={item.id} className="schedule-row">
                  <ScheduleTimeRange startMinutes={item.startMinutes} endMinutes={item.endMinutes} />
                  <span className={`accent-dot ${item.accent}`} aria-hidden="true" />
                  <div className="schedule-info">
                    <strong>{item.title}</strong>
                    <span>{item.meta}</span>
                  </div>
                  <div className="schedule-room-wrap">
                    <span className="schedule-room">{item.room}</span>
                    {day.isToday && getSessionStatus(item) && (
                      <span className="live-now">NOW</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

export function ResultsPage({ student, courses, assessments, onDownloadTranscript }) {
  const gpa = computeTermGpa(courses);

  return (
    <div className="page-stack">
      <header className="subpage-header">
        <div>
          <div className="mono-kicker">YOUR HARD WORK, REFLECTED</div>
          <h1>Academic results</h1>
          <p>Grades, feedback, and milestones from this semester.</p>
        </div>
      </header>

      <section className="results-summary-grid">
        <article className="panel stat-box">
          <div className="mono-kicker">SEMESTER GPA</div>
          <div className="big-stat">
            {gpa} <small>/ 4.0</small>
          </div>
          <p className="muted-sm">Up 0.18 from last semester</p>
        </article>
        <article className="panel stat-box">
          <div className="mono-kicker">CREDITS COMPLETED</div>
          <div className="big-stat">64 / 120</div>
          <p className="muted-sm">You're right on track for graduation.</p>
        </article>
      </section>

      <GpaProjector courses={courses} officialGpa={gpa} />

      <section className="panel">
        <div className="panel-header">
          <div>
            <div className="mono-kicker">LATEST ASSESSMENTS</div>
            <h2>Fall 2025 results</h2>
          </div>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => onDownloadTranscript(student, courses, assessments, gpa)}
          >
            <span>Download transcript</span>
            <ArrowUpRightIcon size={13} />
          </button>
        </div>

        <div className="results-table">
          {assessments.map((item) => (
            <div key={item.id} className="result-row">
              <div className="result-main">
                <div className="result-title-line">
                  <span
                    className={`accent-dot ${getSubjectAccent(item.course)}`}
                    aria-hidden="true"
                  />
                  <strong>{item.title}</strong>
                  {item.isNew && <span className="new-pill">NEW</span>}
                </div>
                <span
                  className={`subject-pill accent-${getSubjectAccent(item.course)}`}
                >
                  {item.course}
                </span>
                <p className="result-feedback">{item.feedback}</p>
              </div>
              <div className="result-meta">
                <span className="result-date">{item.date}</span>
                <span className="result-score">{item.score}</span>
                <span className={`grade-pill ${getGradeAccent(item.grade)}`}>
                  {item.grade}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function NotificationsPage({
  notifications,
  onMarkRead,
  onMarkAllRead,
  onNavigate,
}) {
  const [filter, setFilter] = useState('all');
  const unreadCount = notifications.filter((n) => n.unread).length;
  const visible =
    filter === 'unread' ? notifications.filter((n) => n.unread) : notifications;

  return (
    <div className="page-stack">
      <header className="subpage-header row-between">
        <div>
          <div className="mono-kicker">STAY IN THE LOOP</div>
          <h1>Notifications</h1>
          <p>Important updates from your courses and campus.</p>
        </div>
        <div className="notif-actions-bar">
          <div className="segmented">
            <button
              type="button"
              className={filter === 'all' ? 'active' : ''}
              onClick={() => setFilter('all')}
            >
              All ({notifications.length})
            </button>
            <button
              type="button"
              className={filter === 'unread' ? 'active' : ''}
              onClick={() => setFilter('unread')}
            >
              Unread ({unreadCount})
            </button>
          </div>
          {unreadCount > 0 && (
            <button
              type="button"
              className="btn-secondary"
              onClick={onMarkAllRead}
            >
              Mark all as read
            </button>
          )}
        </div>
      </header>

      <section className="notif-list-stack">
        {visible.length === 0 ? (
          <article className="panel notif-empty-card">
            <strong>You're all caught up</strong>
            <p>No unread notifications right now.</p>
          </article>
        ) : (
          visible.map((item) => (
            <article
              key={item.id}
              className={`panel notif-card ${item.unread ? 'unread' : ''}`}
            >
              <div className="notif-card-top">
                <div className="notif-time-row">
                  {item.unread && <span className="live-dot" aria-label="Unread" />}
                  <span className="mono-kicker">{item.timestamp}</span>
                </div>
                <div className="notif-card-actions">
                  {item.unread && (
                    <button
                      type="button"
                      className="link-btn-sm"
                      onClick={() => onMarkRead(item.id)}
                    >
                      Mark as read
                    </button>
                  )}
                  <button
                    type="button"
                    className="link-btn-sm"
                    onClick={() => {
                      onMarkRead(item.id);
                      onNavigate(item.targetPage || 'overview');
                    }}
                  >
                    Open →
                  </button>
                </div>
              </div>
              <h2>{item.title}</h2>
              <p>{item.body}</p>
            </article>
          ))
        )}
      </section>
    </div>
  );
}

export function SupportPage({ onOpenSupportModal }) {
  const [openFaq, setOpenFaq] = useState('faq-1');

  return (
    <div className="page-stack">
      <header className="subpage-header">
        <div>
          <div className="mono-kicker">WE’RE HERE FOR YOU</div>
          <h1>Help &amp; support</h1>
          <p>Find answers and reach the people who can help.</p>
        </div>
      </header>

      <section className="panel support-hero-card">
        <div>
          <h2>How can we help?</h2>
          <p>
            For academic questions, contact your faculty office. For portal access, the IT
            help desk is available Monday to Friday, 8:30 AM – 5:30 PM.
          </p>
        </div>
        <button
          type="button"
          className="btn-primary"
          onClick={onOpenSupportModal}
        >
          Email student support
        </button>
      </section>

      <section className="panel" aria-label="Frequently asked questions">
        <div className="panel-header">
          <div>
            <div className="mono-kicker">ANSWERS &amp; GUIDES</div>
            <h2>Frequently asked questions</h2>
          </div>
        </div>
        <div className="faq-list">
          {SUPPORT_FAQS.map((faq) => {
            const isOpen = openFaq === faq.id;
            return (
              <div key={faq.id} className="faq-item">
                <button
                  type="button"
                  className="faq-trigger"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? null : faq.id)}
                >
                  <span>{faq.q}</span>
                  <ChevronDownIcon size={14} />
                </button>
                {isOpen && <p className="faq-answer">{faq.a}</p>}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export function SettingsPage({ settings, onUpdateSettings, onResetSettings }) {
  const toggles = [
    {
      key: 'emailAlerts',
      title: 'Email notifications',
      desc: 'Receive course announcements and registrar reminders at your university email.',
    },
    {
      key: 'gradeAlerts',
      title: 'Grade & assessment alerts',
      desc: 'Notify me immediately when a new assignment score or grade is posted.',
    },
    {
      key: 'attendanceAlerts',
      title: 'Attendance threshold warnings',
      desc: 'Alert me if any course drops near the 85% university attendance requirement.',
    },
    {
      key: 'compactTimetable',
      title: 'Compact timetable density',
      desc: 'Show tighter spacing on Weekly timetable and Today’s schedule cards.',
    },
    {
      key: 'reducedMotion',
      title: 'Reduce interface motion',
      desc: 'Minimize transitions and decorative animations across the portal.',
    },
  ];

  return (
    <div className="page-stack">
      <header className="subpage-header row-between">
        <div>
          <div className="mono-kicker">MAKE IT YOURS</div>
          <h1>Settings</h1>
          <p>Manage your student portal preferences.</p>
        </div>
        <button
          type="button"
          className="btn-secondary"
          onClick={onResetSettings}
        >
          Reset defaults
        </button>
      </header>

      <section className="panel">
        <div className="panel-header">
          <div>
            <div className="mono-kicker">NOTIFICATIONS &amp; DISPLAY</div>
            <h2>Your preferences</h2>
          </div>
        </div>

        <div className="settings-list">
          {toggles.map((item) => (
            <div key={item.key} className="setting-row">
              <div>
                <strong>{item.title}</strong>
                <p>{item.desc}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={Boolean(settings[item.key])}
                aria-label={item.title}
                className={`switch-btn ${settings[item.key] ? 'on' : ''}`}
                onClick={() =>
                  onUpdateSettings({ [item.key]: !settings[item.key] })
                }
              >
                <span className="switch-knob" />
              </button>
            </div>
          ))}

          <div className="setting-row">
            <div>
              <strong>Weekly summary digest</strong>
              <p>Choose when your weekly activity &amp; attendance recap arrives.</p>
            </div>
            <select
              aria-label="Weekly summary digest"
              className="semester-select compact"
              value={settings.weeklyDigest}
              onChange={(e) =>
                onUpdateSettings({ weeklyDigest: e.target.value })
              }
            >
              <option value="Monday mornings">Monday mornings</option>
              <option value="Friday afternoons">Friday afternoons</option>
              <option value="Off">Off</option>
            </select>
          </div>
        </div>
      </section>
    </div>
  );
}
