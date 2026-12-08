import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRightIcon,
  BellIcon,
  BookIcon,
  CalendarIcon,
  ChevronDownIcon,
  ClipboardCheckIcon,
  CloseIcon,
  FileTextIcon,
  HelpIcon,
  HomeIcon,
  LogOutIcon,
  SettingsIcon,
  SparkleBrandIcon,
  UserIcon,
} from './Icons';

export default function Sidebar({
  activePage,
  onNavigate,
  student,
  termInfo,
  unseenResultsCount,
  unreadNotificationsCount,
  pendingAssignmentsCount,
  overdueAssignmentsCount,
  onSignOut,
  mobileOpen,
  onCloseMobile,
}) {
  const [campusOpen, setCampusOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const campusRef = useRef(null);
  const accountRef = useRef(null);

  const initials = student.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  useEffect(() => {
    function handleOutside(e) {
      if (campusRef.current && !campusRef.current.contains(e.target)) {
        setCampusOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountMenuOpen(false);
      }
    }
    function handleEscape(e) {
      if (e.key === 'Escape') {
        setCampusOpen(false);
        setAccountMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const navSpace = [
    { id: 'overview', label: 'Overview', icon: HomeIcon },
    { id: 'profile', label: 'My profile', icon: UserIcon },
    { id: 'attendance', label: 'Attendance', icon: CalendarIcon },
    { id: 'courses', label: 'My courses', icon: BookIcon },
    {
      id: 'assignments',
      label: 'Assignments',
      icon: ClipboardCheckIcon,
      badge:
        overdueAssignmentsCount > 0
          ? overdueAssignmentsCount
          : pendingAssignmentsCount > 0
          ? pendingAssignmentsCount
          : null,
      alertBadge: overdueAssignmentsCount > 0,
    },
    { id: 'event-planner', label: 'Can I Go?', icon: CalendarIcon },
    {
      id: 'results',
      label: 'Results',
      icon: FileTextIcon,
      badge: unseenResultsCount > 0 ? unseenResultsCount : null,
    },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: BellIcon,
      dot: unreadNotificationsCount > 0,
    },
  ];

  function handleNavClick(pageId) {
    onNavigate(pageId);
    onCloseMobile();
  }

  return (
    <>
      {mobileOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <aside
        className={`sidebar ${mobileOpen ? 'open' : ''}`}
        aria-label="Primary Sidebar Navigation"
      >
        <div className="sidebar-top">
          <div className="sidebar-brand-row">
            <button
              type="button"
              className="brand-lockup-btn"
              onClick={() => handleNavClick('overview')}
            >
              <span className="brand-mark">
                <SparkleBrandIcon size={15} />
              </span>
              <span className="brand-wordmark">northstar.</span>
            </button>
            <button
              type="button"
              className="mobile-close-btn"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
            >
              <CloseIcon size={16} />
            </button>
          </div>

          <div className="campus-switch-wrap" ref={campusRef}>
            <button
              type="button"
              className="campus-card-btn"
              aria-expanded={campusOpen}
              onClick={() => setCampusOpen((o) => !o)}
            >
              <span className="campus-crest">N</span>
              <span className="campus-meta">
                <strong>{student.university}</strong>
                <span>{student.programLevel}</span>
              </span>
              <ChevronDownIcon size={14} />
            </button>

            {campusOpen && (
              <div className="campus-popover" role="dialog" aria-label="Program details">
                <div className="campus-popover-kicker">ENROLLED PROGRAM</div>
                <div className="campus-popover-title">{student.degree}</div>
                <div className="campus-popover-row">
                  <span>Campus</span>
                  <strong>{student.campus}</strong>
                </div>
                <div className="campus-popover-row">
                  <span>Standing</span>
                  <strong>{student.standing}</strong>
                </div>
                <div className="campus-popover-row">
                  <span>Advisor</span>
                  <strong>{student.advisor}</strong>
                </div>
                <button
                  type="button"
                  className="campus-popover-link"
                  onClick={() => {
                    setCampusOpen(false);
                    handleNavClick('profile');
                  }}
                >
                  View student profile →
                </button>
              </div>
            )}
          </div>

          <div className="nav-section">
            <div className="nav-kicker">YOUR SPACE</div>
            <nav className="nav-list">
              {navSpace.map((item) => {
                const Icon = item.icon;
                const isActive =
                  activePage === item.id ||
                  (item.id === 'courses' && activePage === 'timetable');
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`nav-item ${isActive ? 'active' : ''}`}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => handleNavClick(item.id)}
                  >
                    <Icon size={15} />
                    <span className="nav-label">{item.label}</span>
                    {item.badge && (
                      <span className={`nav-badge ${item.alertBadge ? 'alert' : ''}`}>
                        {item.badge}
                      </span>
                    )}
                    {item.dot && (
                      <span
                        className="nav-dot"
                        aria-label={`${unreadNotificationsCount} unread notifications`}
                      />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="nav-section">
            <div className="nav-kicker">CAMPUS TOOLS</div>
            <nav className="nav-list">
              <button
                type="button"
                className={`nav-item ${activePage === 'support' ? 'active' : ''}`}
                aria-current={activePage === 'support' ? 'page' : undefined}
                onClick={() => handleNavClick('support')}
              >
                <HelpIcon size={15} />
                <span className="nav-label">Help &amp; support</span>
                <ArrowUpRightIcon size={12} />
              </button>
            </nav>
          </div>
        </div>

        <div className="sidebar-bottom">
          <div className="term-card">
            <div className="term-kicker">
              <span className="live-dot" aria-hidden="true" />
              <span>{termInfo.status.toUpperCase()}</span>
            </div>
            <div className="term-title">{termInfo.semester}</div>
            <div className="term-dates">
              {termInfo.weekLabel} · {termInfo.dateRange}
            </div>
            <div className="term-progress-row">
              <span>Term progress</span>
              <strong>{termInfo.progressPercent}%</strong>
            </div>
            <div className="term-bar" aria-hidden="true">
              <span style={{ width: `${termInfo.progressPercent}%` }} />
            </div>
          </div>

          <button
            type="button"
            className={`nav-item ${activePage === 'settings' ? 'active' : ''}`}
            aria-current={activePage === 'settings' ? 'page' : undefined}
            onClick={() => handleNavClick('settings')}
          >
            <SettingsIcon size={15} />
            <span className="nav-label">Settings</span>
          </button>

          <div className="account-wrap" ref={accountRef}>
            <button
              type="button"
              className="account-card-btn"
              aria-expanded={accountMenuOpen}
              onClick={() => setAccountMenuOpen((o) => !o)}
            >
              <span className="avatar-circle small">{initials || 'MC'}</span>
              <span className="account-meta">
                <strong>{student.name}</strong>
                <span>Student account</span>
              </span>
              <span className="dots-glyph" aria-hidden="true">
                •••
              </span>
            </button>
            {accountMenuOpen && (
              <div className="account-popover" role="menu">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setAccountMenuOpen(false);
                    handleNavClick('profile');
                  }}
                >
                  My profile
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setAccountMenuOpen(false);
                    handleNavClick('settings');
                  }}
                >
                  Account settings
                </button>
              </div>
            )}
          </div>

          <button type="button" className="signout-side-btn" onClick={onSignOut}>
            <LogOutIcon size={15} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
