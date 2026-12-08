import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  BookIcon,
  CalendarIcon,
  CheckIcon,
  ChevronDownIcon,
  GradCapIcon,
} from './Icons';
import { ScheduleTimeRange } from './SubPages';
import {
  ATTENDANCE_DATA,
  computeAttendanceDelta,
  computeTermGpa,
  computeTotalCredits,
  getAssignmentMeta,
  getGradeAccent,
  getGradePoints,
  getLocalTodayIso,
  getSessionStatus,
  getSubjectAccent,
  WEEKLY_ACTIVITY,
} from '../data/portalData';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function OverviewPage({
  student,
  termInfo,
  courses,
  assignments,
  todaySessions,
  onNavigate,
  onOpenCourse,
  onToggleAssignment,
}) {
  const [activityRange, setActivityRange] = useState('thisWeek');
  const [activityMenuOpen, setActivityMenuOpen] = useState(false);
  const [courseMenuOpen, setCourseMenuOpen] = useState(false);
  const [greeting, setGreeting] = useState(getGreeting);

  const activityMenuRef = useRef(null);
  const courseMenuRef = useRef(null);

  useEffect(() => {
    const timer = window.setInterval(() => setGreeting(getGreeting()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    function handleOutside(e) {
      if (activityMenuRef.current && !activityMenuRef.current.contains(e.target)) {
        setActivityMenuOpen(false);
      }
      if (courseMenuRef.current && !courseMenuRef.current.contains(e.target)) {
        setCourseMenuOpen(false);
      }
    }
    function handleEscape(e) {
      if (e.key === 'Escape') {
        setActivityMenuOpen(false);
        setCourseMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const firstName = (student.name || 'Maya').trim().split(' ')[0];
  const gpa = computeTermGpa(courses);
  const termCredits = computeTotalCredits(courses);
  const attendanceDelta = computeAttendanceDelta();
  const activity = WEEKLY_ACTIVITY[activityRange];
  const deltaPct = (
    ((activity.totalHours - activity.previousHours) / activity.previousHours) *
    100
  ).toFixed(1);

  return (
    <div className="page-stack">
      <section className="hero-banner" aria-label="Welcome banner">
        <div className="hero-copy">
          <div className="hero-kicker">
            <span className="hero-star" aria-hidden="true">
              ✳
            </span>
            <span>{termInfo.heroDate}</span>
          </div>
          <h1 className="hero-title">
            {greeting}, <em>{firstName}.</em>
          </h1>
          <p className="hero-sub">
            You're finding your rhythm. Keep that momentum going.
          </p>
          <button
            type="button"
            className="hero-cta"
            onClick={() => onNavigate('results')}
          >
            <span>See your learning journey</span>
            <ArrowRightIcon size={14} />
          </button>
        </div>

        <div className="hero-art" aria-hidden="true">
          {termInfo.isActive && (
            <span className="hero-week-pill">
              {String(termInfo.weekNumber).padStart(2, '0')} /{' '}
              {String(termInfo.totalWeeks).padStart(2, '0')}
            </span>
          )}
          <div className="orbit-scene">
            <span className="orbit-ring r1" />
            <span className="orbit-ring r2" />
            <span className="planet-orb">
              <i className="crater c1" />
              <i className="crater c2" />
            </span>
            <span className="deco-star s1">✳</span>
            <span className="deco-star s2">✦</span>
            <span className="deco-star s3">✧</span>
          </div>
          <div className="hero-motto">
            A LITTLE PROGRESS
            <br />
            ADDS UP.
          </div>
        </div>
      </section>

      <section className="metrics-grid" aria-label="Term overview metrics">
        <article className="metric-card">
          <div className="metric-top">
            <span className="metric-label">Current GPA</span>
            <span className="metric-icon lavender">
              <GradCapIcon size={15} />
            </span>
          </div>
          <div className="metric-value">
            <strong>{gpa}</strong>
            <span>/ 4.0</span>
          </div>
          <div className="metric-bottom">
            <div className="metric-trend positive">
              <span>↗ +0.18</span>
              <small>vs. last term</small>
            </div>
            <div className="sparkline" aria-hidden="true">
              <span style={{ height: '38%' }} />
              <span style={{ height: '48%' }} />
              <span style={{ height: '44%' }} />
              <span style={{ height: '62%' }} />
              <span style={{ height: '72%' }} />
              <span className="peak" style={{ height: '88%' }} />
            </div>
          </div>
        </article>

        <article className="metric-card">
          <div className="metric-top">
            <span className="metric-label">Attendance</span>
            <span className="metric-icon mint">
              <CalendarIcon size={15} />
            </span>
          </div>
          <div className="metric-value">
            <strong>{ATTENDANCE_DATA.fall.overall}</strong>
          </div>
          <div className="metric-bottom">
            <div className={`metric-trend ${parseFloat(attendanceDelta) > 0 ? 'positive' : 'neutral'}`}>
              <span>{parseFloat(attendanceDelta) > 0 ? '↗' : parseFloat(attendanceDelta) < 0 ? '↘' : '→'} {attendanceDelta}</span>
              <small>vs. last term</small>
            </div>
            <div className="sparkline" aria-hidden="true">
              <span style={{ height: '45%' }} />
              <span style={{ height: '55%' }} />
              <span style={{ height: '68%' }} />
              <span style={{ height: '60%' }} />
              <span style={{ height: '80%' }} />
              <span className="peak" style={{ height: ATTENDANCE_DATA.fall.overall }} />
            </div>
          </div>
        </article>

        <article className="metric-card">
          <div className="metric-top">
            <span className="metric-label">Credits this term</span>
            <span className="metric-icon peach">
              <BookIcon size={15} />
            </span>
          </div>
          <div className="metric-value">
            <strong>{termCredits}</strong>
            <span>cr</span>
          </div>
          <div className="metric-bottom">
            <div className="metric-trend neutral">
              <span>Across {courses.length} courses</span>
              <small>Same as last term</small>
            </div>
            <div className="sparkline" aria-hidden="true">
              <span style={{ height: '64%' }} />
              <span style={{ height: '64%' }} />
              <span style={{ height: '64%' }} />
              <span style={{ height: '64%' }} />
              <span style={{ height: '64%' }} />
              <span className="peak" style={{ height: '64%' }} />
            </div>
          </div>
        </article>
      </section>

      <section className="panel gpa-guide-panel" aria-label="GPA calculation guide">
        <div className="gpa-guide-icon">
          <GradCapIcon size={16} />
        </div>
        <div className="gpa-guide-copy">
          <div className="mono-kicker">HOW YOUR GPA IS CALCULATED</div>
          <p>
            <strong>Credit-weighted average:</strong> (grade points × course credits) ÷ total
            credits. This term: A, A−, B+, A; each course is 4 credits. Grade points: A = 4.0,
            A− = 3.7, B+ = 3.3.
          </p>
        </div>
      </section>

      <section className="panel" aria-label="Course grade points used">
        <div className="panel-header compact">
          <span className="mono-kicker">COURSE GRADE POINTS USED</span>
          <span className="muted-sm">4 credits each</span>
        </div>
        <div className="grade-points-list">
          {courses.map((course) => {
            const pts = getGradePoints(course.grade).toFixed(1);
            return (
              <button
                key={course.id}
                type="button"
                className="grade-point-row"
                onClick={() => onOpenCourse(course)}
              >
                <span className="gp-course">
                  <span className={`accent-dot ${course.accent}`} aria-hidden="true" />
                  <span className="gp-code">{course.code}</span>
                  <span className="gp-title">{course.title}</span>
                </span>
                <span className="gp-right">
                  <span className={`grade-pill ${getGradeAccent(course.grade)}`}>
                    {course.grade}
                  </span>
                  <span className="gp-pts">{pts} pts</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <div className="overview-two-col">
        <section className="panel" aria-label="Today's schedule">
          <div className="panel-header">
            <div>
              <div className="mono-kicker">ON YOUR CALENDAR</div>
              <div className="panel-title-row">
                <h2>Today's schedule</h2>
                <span className="today-pill">TODAY</span>
              </div>
            </div>
            <button
              type="button"
              className="text-link-btn"
              onClick={() => onNavigate('timetable')}
            >
              <span>Full timetable</span>
              <ArrowRightIcon size={13} />
            </button>
          </div>

          <div className="schedule-list">
            {todaySessions.map((item) => (
              <div key={item.id} className="schedule-row">
                <ScheduleTimeRange startMinutes={item.startMinutes} endMinutes={item.endMinutes} />
                <span className={`accent-dot ${item.accent}`} aria-hidden="true" />
                <div className="schedule-info">
                  <strong>{item.title}</strong>
                  <span>{item.meta}</span>
                </div>
                <div className="schedule-room-wrap">
                  <span className="schedule-room">{item.room}</span>
                  {getSessionStatus(item) && <span className="live-now">NOW</span>}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="panel" aria-label="Weekly activity">
          <div className="panel-header">
            <div>
              <div className="mono-kicker">YOUR MOMENTUM</div>
              <h2>Weekly activity</h2>
            </div>

            <div className="dropdown-wrap" ref={activityMenuRef}>
              <button
                type="button"
                className="dropdown-trigger"
                aria-expanded={activityMenuOpen}
                onClick={() => setActivityMenuOpen((o) => !o)}
              >
                <span>{activity.label}</span>
                <ChevronDownIcon size={13} />
              </button>
              {activityMenuOpen && (
                <div className="popover-menu" role="menu">
                  <button
                    type="button"
                    role="menuitemradio"
                    aria-checked={activityRange === 'thisWeek'}
                    className={`popover-item ${activityRange === 'thisWeek' ? 'active' : ''}`}
                    onClick={() => {
                      setActivityRange('thisWeek');
                      setActivityMenuOpen(false);
                    }}
                  >
                    This week
                  </button>
                  <button
                    type="button"
                    role="menuitemradio"
                    aria-checked={activityRange === 'lastWeek'}
                    className={`popover-item ${activityRange === 'lastWeek' ? 'active' : ''}`}
                    onClick={() => {
                      setActivityRange('lastWeek');
                      setActivityMenuOpen(false);
                    }}
                  >
                    Last week
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="activity-summary">
            <div className="activity-big">
              <strong>{activity.totalHours}</strong>
              <span>hrs</span>
              <span className="delta-pill">↗ +{deltaPct}%</span>
            </div>
            <span className="muted-sm">of focused learning</span>
          </div>

          <div className="activity-chart">
            <div className="y-axis" aria-hidden="true">
              <span>8h</span>
              <span>4h</span>
              <span>0h</span>
            </div>
            <div className="bars-grid">
              {activity.bars.map((bar, idx) => {
                const heightPct = Math.min(100, (bar.hours / 8) * 100);
                const unitLabel = bar.hours === 1 ? '1 hour' : `${bar.hours} hours`;
                return (
                  <div
                    key={`${bar.day}-${idx}`}
                    className="bar-col"
                    aria-label={`${bar.day}: ${unitLabel}`}
                    title={`${bar.day}: ${unitLabel}`}
                  >
                    <div className="bar-track">
                      <span
                        className={`bar-fill ${bar.peak ? 'peak' : ''}`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span className="bar-day">{bar.day}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="panel-footer-row">
            <span className="legend-dot-row">
              <i className="dot-green" aria-hidden="true" />
              Learning hours
            </span>
            <span className="muted-sm">{activity.updatedLabel}</span>
          </div>
        </section>
      </div>

      <div className="overview-two-col">
        <section className="panel" aria-label="Your courses preview">
          <div className="panel-header">
            <div>
              <div className="mono-kicker">FALL SEMESTER · 2025</div>
              <h2>Your courses</h2>
            </div>

            <div className="dropdown-wrap" ref={courseMenuRef}>
              <button
                type="button"
                className="icon-dots-btn"
                aria-label="Course options"
                aria-expanded={courseMenuOpen}
                onClick={() => setCourseMenuOpen((o) => !o)}
              >
                •••
              </button>
              {courseMenuOpen && (
                <div className="popover-menu" role="menu">
                  <button
                    type="button"
                    role="menuitem"
                    className="popover-item"
                    onClick={() => {
                      setCourseMenuOpen(false);
                      onNavigate('courses');
                    }}
                  >
                    Open all courses
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="popover-item"
                    onClick={() => {
                      setCourseMenuOpen(false);
                      onNavigate('timetable');
                    }}
                  >
                    View timetable
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="mini-courses-grid">
            {courses.slice(0, 3).map((course) => (
              <button
                key={course.id}
                type="button"
                className="mini-course-card"
                onClick={() => onOpenCourse(course)}
              >
                <div className="mini-course-top">
                  <span className={`course-code-pill accent-${course.accent}`}>
                    {course.code}
                  </span>
                  <span className={`grade-pill ${getGradeAccent(course.grade)}`}>
                    {course.grade}
                  </span>
                </div>
                <strong>{course.title}</strong>
                <span className="mini-course-prof">{course.instructor}</span>
                <div className="mini-course-progress">
                  <div className="progress-track">
                    <span style={{ width: `${course.progress}%` }} />
                  </div>
                  <small>{course.progress}%</small>
                </div>
              </button>
            ))}
          </div>

          <div className="panel-footer-row">
            <button
              type="button"
              className="text-link-btn"
              onClick={() => onNavigate('courses')}
            >
              <span>View all {courses.length} courses</span>
              <ArrowRightIcon size={13} />
            </button>
          </div>
        </section>

        <section className="insight-card" aria-label="Weekly insight">
          <span className="insight-watermark" aria-hidden="true">
            03
          </span>
          <div className="mono-kicker">YOUR WEEKLY INSIGHT</div>
          <h3>You're showing up more consistently.</h3>
          <p>
            Three weeks in a row — that's a streak worth keeping. Staying above 85% keeps
            your academic standing strong.
          </p>
          <button
            type="button"
            className="text-link-btn"
            onClick={() => onNavigate('attendance')}
          >
            <span>See your attendance</span>
            <ArrowRightIcon size={13} />
          </button>
        </section>
      </div>

      <section className="panel" aria-label="Upcoming assignment deadlines">
        <div className="panel-header">
          <div>
            <div className="mono-kicker">ASSIGNMENT TRACKER</div>
            <div className="panel-title-row">
              <h2>Upcoming deadlines</h2>
              {(() => {
                const todayIso = getLocalTodayIso();
                const overdueCnt = assignments.filter(
                  (a) => !a.completed && getAssignmentMeta(a, todayIso).isOverdue
                ).length;
                return overdueCnt > 0 ? (
                  <span className="deadline-pill overdue">{overdueCnt} OVERDUE</span>
                ) : (
                  <span className="today-pill">ON TRACK</span>
                );
              })()}
            </div>
          </div>
          <button
            type="button"
            className="text-link-btn"
            onClick={() => onNavigate('assignments')}
          >
            <span>Open assignment tracker</span>
            <ArrowRightIcon size={13} />
          </button>
        </div>

        <div className="overview-assignments-list">
          {(() => {
            const todayIso = getLocalTodayIso();
            const previewItems = assignments
              .map((item) => ({ ...item, meta: getAssignmentMeta(item, todayIso) }))
              .sort((a, b) => {
                if (a.completed !== b.completed) return a.completed ? 1 : -1;
                return a.dueDate.localeCompare(b.dueDate);
              })
              .slice(0, 3);
            return previewItems.map((item) => (
              <div
                key={item.id}
                className={`assignment-card compact ${item.meta.isOverdue ? 'overdue' : ''} ${
                  item.completed ? 'completed' : ''
                }`}
              >
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={item.completed}
                  aria-label={
                    item.completed
                      ? `Mark "${item.title}" as incomplete`
                      : `Mark "${item.title}" as completed`
                  }
                  className={`check-toggle ${item.completed ? 'checked' : ''}`}
                  onClick={() => onToggleAssignment(item.id)}
                >
                  {item.completed && <CheckIcon size={12} />}
                </button>
                <div className="assignment-main">
                  <div className="assignment-title-row">
                    <strong className="assignment-title">{item.title}</strong>
                    <span className={`deadline-pill ${item.meta.statusKind}`}>
                      {item.meta.statusLabel}
                    </span>
                  </div>
                  <div className="assignment-sub-row">
                    <span className={`subject-pill accent-${getSubjectAccent(item.subject)}`}>
                      {item.subject}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="assignment-date">Due {item.meta.formattedDate}</span>
                  </div>
                </div>
              </div>
            ));
          })()}
        </div>
      </section>

      <div className="help-strip">
        <span>Need a hand?</span>
        <button
          type="button"
          className="text-link-btn"
          onClick={() => onNavigate('support')}
        >
          <span>Visit student support</span>
          <ArrowUpRightIcon size={13} />
        </button>
      </div>
    </div>
  );
}
