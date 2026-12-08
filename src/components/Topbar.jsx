import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BellIcon,
  LogOutIcon,
  MenuIcon,
  SearchIcon,
} from './Icons';
import {
  getAssignmentMeta,
  getLocalTodayIso,
  getSubjectAccent,
  PAGE_BREADCRUMBS,
  WEEKLY_TIMETABLE,
} from '../data/portalData';

export default function Topbar({
  activePage,
  student,
  courses,
  assessments,
  assignments,
  notifications,
  onNavigate,
  onOpenCourse,
  onMarkNotificationRead,
  onMarkAllRead,
  onSignOut,
  onOpenMobileNav,
}) {
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const searchRef = useRef(null);
  const inputRef = useRef(null);
  const notifRef = useRef(null);

  const crumb = PAGE_BREADCRUMBS[activePage] || PAGE_BREADCRUMBS.overview;
  const unreadCount = notifications.filter((n) => n.unread).length;

  const initials = student.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  useEffect(() => {
    function handleKeyDown(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
        setMobileSearchOpen(true);
        setTimeout(() => inputRef.current?.focus(), 20);
        return;
      }
      if (e.key === 'Escape' || e.code === 'Escape') {
        setSearchOpen(false);
        setNotifOpen(false);
        setMobileSearchOpen(false);
        if (document.activeElement === inputRef.current) {
          inputRef.current?.blur();
        }
      }
    }
    function handleOutside(e) {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown, true);
    document.addEventListener('mousedown', handleOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
      document.removeEventListener('mousedown', handleOutside);
    };
  }, []);

  const searchItems = useMemo(() => {
    const pages = [
      { id: 'pg-overview', kind: 'Page', title: 'Overview · Student dashboard', page: 'overview' },
      { id: 'pg-profile', kind: 'Page', title: 'My profile', page: 'profile' },
      { id: 'pg-attendance', kind: 'Page', title: 'Attendance', page: 'attendance' },
      { id: 'pg-courses', kind: 'Page', title: 'My courses', page: 'courses' },
      { id: 'pg-assignments', kind: 'Page', title: 'Assignments & deadlines', page: 'assignments' },
      { id: 'pg-event-planner', kind: 'Page', title: 'Can I Go? · Event planner', page: 'event-planner' },
      { id: 'pg-timetable', kind: 'Page', title: 'Weekly timetable', page: 'timetable' },
      { id: 'pg-results', kind: 'Page', title: 'Academic results & transcript', page: 'results' },
      { id: 'pg-notifications', kind: 'Page', title: 'Notifications', page: 'notifications' },
      { id: 'pg-support', kind: 'Page', title: 'Help & support', page: 'support' },
      { id: 'pg-settings', kind: 'Page', title: 'Settings & preferences', page: 'settings' },
    ];
    const todayIso = getLocalTodayIso();
    const courseItems = courses.map((c) => ({
      id: `course-${c.id}`,
      kind: 'Course',
      kindKey: 'course',
      accent: c.accent || getSubjectAccent(c.code),
      title: `${c.code} · ${c.title}`,
      subtitle: `${c.instructor} · ${c.location}`,
      course: c,
    }));
    const assessmentItems = assessments.map((a) => ({
      id: `res-${a.id}`,
      kind: 'Result',
      kindKey: 'result',
      accent: getSubjectAccent(a.course),
      title: `${a.title} (${a.grade})`,
      subtitle: `${a.course} · ${a.score} · ${a.date}`,
      page: 'results',
    }));
    const sessionItems = WEEKLY_TIMETABLE.flatMap((day) =>
      day.sessions.map((s) => ({
        id: `sched-${s.id}`,
        kind: 'Schedule',
        kindKey: 'schedule',
        accent: s.accent || getSubjectAccent(s.meta),
        title: `${day.day} ${s.time} ${s.period} · ${s.title}`,
        subtitle: `${s.meta} · ${s.room}`,
        page: 'timetable',
      }))
    );
    const assignmentItems = (assignments || []).map((a) => {
      const meta = getAssignmentMeta(a, todayIso);
      return {
        id: `asgn-${a.id}`,
        kind: meta.isOverdue ? 'Overdue' : 'Assignment',
        kindKey: meta.isOverdue ? 'assignment-overdue' : 'assignment',
        accent: getSubjectAccent(a.subject),
        statusLabel: meta.statusLabel,
        title: a.title,
        subtitle: `${a.subject} · Due ${a.dueDate} · ${meta.statusLabel}`,
        page: 'assignments',
      };
    });
    const all = [
      ...courseItems,
      ...pages.map((p) => ({ ...p, kindKey: 'page' })),
      ...assignmentItems,
      ...assessmentItems,
      ...sessionItems,
    ];
    const q = query.trim().toLowerCase();
    if (!q) return all.slice(0, 8);
    return all.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        (item.subtitle && item.subtitle.toLowerCase().includes(q)) ||
        item.kind.toLowerCase().includes(q)
    );
  }, [query, courses, assessments, assignments]);

  function selectResult(item) {
    setSearchOpen(false);
    setMobileSearchOpen(false);
    setQuery('');
    if (item.course) {
      onOpenCourse(item.course);
    } else if (item.page) {
      onNavigate(item.page);
    }
  }

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => {
            setSearchOpen(false);
            setNotifOpen(false);
            setMobileSearchOpen(false);
            onOpenMobileNav();
          }}
          aria-label="Open navigation menu"
        >
          <MenuIcon size={18} />
        </button>
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <button
            type="button"
            className="breadcrumb-root"
            onClick={() => onNavigate('overview')}
          >
            {crumb.section}
          </button>
          <span className="breadcrumb-sep" aria-hidden="true">
            /
          </span>
          <strong className="breadcrumb-current">{crumb.title}</strong>
        </nav>
      </div>

      <div className="topbar-right">
        <div
          className={`search-box ${mobileSearchOpen ? 'mobile-expanded' : ''}`}
          ref={searchRef}
        >
          <button
            type="button"
            className="search-icon-btn"
            aria-label="Focus portal search"
            onClick={() => {
              setMobileSearchOpen((o) => !o);
              setSearchOpen(true);
              setTimeout(() => inputRef.current?.focus(), 20);
            }}
          >
            <SearchIcon size={14} />
          </button>
          <input
            ref={inputRef}
            type="text"
            role="searchbox"
            autoComplete="off"
            aria-label="Search portal"
            placeholder="Search anything..."
            value={query}
            onFocus={() => setSearchOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setSearchOpen(true);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape' || e.code === 'Escape') {
                e.preventDefault();
                setSearchOpen(false);
                setMobileSearchOpen(false);
                inputRef.current?.blur();
                return;
              }
              if (e.key === 'Enter' && searchItems.length > 0) {
                e.preventDefault();
                selectResult(searchItems[0]);
              }
            }}
            onKeyUp={(e) => {
              if (e.key === 'Escape' || e.code === 'Escape') {
                setSearchOpen(false);
                setMobileSearchOpen(false);
                inputRef.current?.blur();
              }
            }}
          />
          <kbd className="kbd-badge">⌘ K</kbd>

          {searchOpen && (
            <div className="search-dropdown" role="listbox" aria-label="Search results">
              <div className="search-dropdown-header">
                <span>
                  {query.trim()
                    ? `Results for "${query.trim()}"`
                    : 'Quick jump · Courses & pages'}
                </span>
                <div className="search-dropdown-meta">
                  <span>{searchItems.length} matches</span>
                  <button
                    type="button"
                    className="link-btn-sm"
                    aria-label="Close search results"
                    onClick={() => {
                      setSearchOpen(false);
                      setMobileSearchOpen(false);
                    }}
                  >
                    Close
                  </button>
                </div>
              </div>
              {searchItems.length === 0 ? (
                <div className="search-empty">
                  No courses, pages, or results matched "{query.trim()}".
                </div>
              ) : (
                searchItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="option"
                    className="search-result-row"
                    onClick={() => selectResult(item)}
                  >
                    <span className={`search-kind kind-${item.kindKey || 'page'}`}>
                      {item.kind}
                    </span>
                    {item.accent && (
                      <span
                        className={`accent-dot ${item.accent}`}
                        aria-hidden="true"
                      />
                    )}
                    <span className="search-result-text">
                      <strong>{item.title}</strong>
                      {item.subtitle && <small>{item.subtitle}</small>}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        <div className="notif-wrap" ref={notifRef}>
          <button
            type="button"
            className="icon-pill-btn"
            aria-label="Show notifications"
            aria-expanded={notifOpen}
            onClick={() => setNotifOpen((o) => !o)}
          >
            <BellIcon size={16} />
            {unreadCount > 0 && <span className="bell-dot" aria-hidden="true" />}
          </button>

          {notifOpen && (
            <div className="notif-popover" role="dialog" aria-label="Notifications">
              <div className="notif-pop-header">
                <strong>Notifications</strong>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    className="link-btn-sm"
                    onClick={onMarkAllRead}
                  >
                    Mark all read
                  </button>
                )}
              </div>

              {unreadCount === 0 && notifications.length === 0 ? (
                <div className="notif-empty">
                  <strong>You're all caught up</strong>
                  <span>New updates will show up here.</span>
                </div>
              ) : (
                <div className="notif-pop-list">
                  {notifications.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`notif-pop-item ${item.unread ? 'unread' : ''}`}
                      onClick={() => {
                        onMarkNotificationRead(item.id);
                        setNotifOpen(false);
                        onNavigate(item.targetPage || 'notifications');
                      }}
                    >
                      <div className="notif-pop-meta">
                        <span>{item.timestamp}</span>
                        {item.unread && <span className="unread-pill">NEW</span>}
                      </div>
                      <strong>{item.title}</strong>
                      <p>{item.body}</p>
                    </button>
                  ))}
                </div>
              )}

              <button
                type="button"
                className="notif-pop-footer"
                onClick={() => {
                  setNotifOpen(false);
                  onNavigate('notifications');
                }}
              >
                View all updates →
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          className="avatar-pill-btn"
          aria-label="Open my profile"
          onClick={() => onNavigate('profile')}
        >
          {initials || 'MC'}
        </button>

        <button
          type="button"
          className="icon-pill-btn"
          aria-label="Sign out"
          title="Sign out"
          onClick={onSignOut}
        >
          <LogOutIcon size={16} />
        </button>
      </div>
    </header>
  );
}
