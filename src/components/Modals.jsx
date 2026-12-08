import React, { useEffect, useState } from 'react';
import { CloseIcon } from './Icons';

function ModalShell({ title, kicker, onClose, children }) {
  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card" role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head">
          <div>
            {kicker && <div className="mono-kicker">{kicker}</div>}
            <h2>{title}</h2>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            aria-label="Close dialog"
            onClick={onClose}
          >
            <CloseIcon size={16} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

export function CourseDetailModal({ course, onClose, onNavigate }) {
  if (!course) return null;
  return (
    <ModalShell
      title={course.title}
      kicker={`${course.code} · ${course.credits} CREDITS`}
      onClose={onClose}
    >
      <p className="modal-desc">{course.description}</p>

      <div className="modal-meta-grid">
        <div>
          <span className="mono-kicker">INSTRUCTOR</span>
          <strong>{course.instructor}</strong>
          <small>{course.instructorEmail}</small>
        </div>
        <div>
          <span className="mono-kicker">SCHEDULE &amp; LOCATION</span>
          <strong>{course.location}</strong>
          <small>{course.scheduleSummary}</small>
        </div>
        <div>
          <span className="mono-kicker">OFFICE HOURS</span>
          <strong>{course.officeHours}</strong>
        </div>
        <div>
          <span className="mono-kicker">CURRENT STANDING</span>
          <strong>
            Grade {course.grade} · {course.latestScore}
          </strong>
          <small>Course progress: {course.progress}%</small>
        </div>
      </div>

      <div className="modal-topics">
        <div className="mono-kicker">KEY SYLLABUS MODULES</div>
        <ul>
          {course.topics.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>

      <div className="modal-actions">
        <button
          type="button"
          className="btn-secondary"
          onClick={() => {
            onClose();
            onNavigate('timetable');
          }}
        >
          View in timetable
        </button>
        <button
          type="button"
          className="btn-primary"
          onClick={() => {
            onClose();
            onNavigate('results');
          }}
        >
          View assessments
        </button>
      </div>
    </ModalShell>
  );
}

export function EditProfileModal({ open, student, onClose, onSave }) {
  const [form, setForm] = useState(student);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setForm(student);
      setError('');
    }
  }, [open, student]);

  if (!open) return null;

  function handleSubmit(e) {
    e.preventDefault();
    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());
    if (!form.name.trim() || !validEmail) {
      setError('Please enter a valid full name and university email.');
      return;
    }
    onSave({
      ...student,
      name: form.name.trim(),
      email: form.email.trim(),
      degree: form.degree.trim() || student.degree,
      academicYear: form.academicYear.trim() || student.academicYear,
      faculty: form.faculty.trim() || student.faculty,
      expectedGraduation: form.expectedGraduation.trim() || student.expectedGraduation,
    });
    onClose();
  }

  return (
    <ModalShell title="Edit student profile" kicker="MY PROFILE" onClose={onClose}>
      <form className="modal-form" onSubmit={handleSubmit} noValidate>
        <div className="form-two-col">
          <div className="field-group">
            <label htmlFor="edit-name">Full name</label>
            <input
              id="edit-name"
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="field-group">
            <label htmlFor="edit-email">University email</label>
            <input
              id="edit-email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="field-group">
            <label htmlFor="edit-degree">Degree programme</label>
            <input
              id="edit-degree"
              type="text"
              value={form.degree}
              onChange={(e) => setForm({ ...form, degree: e.target.value })}
            />
          </div>
          <div className="field-group">
            <label htmlFor="edit-year">Academic year</label>
            <input
              id="edit-year"
              type="text"
              value={form.academicYear}
              onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
            />
          </div>
          <div className="field-group">
            <label htmlFor="edit-faculty">Faculty</label>
            <input
              id="edit-faculty"
              type="text"
              value={form.faculty}
              onChange={(e) => setForm({ ...form, faculty: e.target.value })}
            />
          </div>
          <div className="field-group">
            <label htmlFor="edit-grad">Expected graduation</label>
            <input
              id="edit-grad"
              type="text"
              value={form.expectedGraduation}
              onChange={(e) =>
                setForm({ ...form, expectedGraduation: e.target.value })
              }
            />
          </div>
        </div>
        {error && (
          <div className="inline-notice error" role="alert">
            {error}
          </div>
        )}
        <div className="modal-actions">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary">
            Save changes
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

export function SupportTicketModal({ open, student, onClose, onSubmitted }) {
  const [topic, setTopic] = useState('Academic advising & courses');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setSubject('');
      setMessage('');
      setError('');
    }
  }, [open]);

  if (!open) return null;

  function handleSubmit(e) {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) {
      setError('Please enter both a subject and a brief description.');
      return;
    }
    const ticketId = `NS-${Math.floor(10000 + Math.random() * 89999)}`;
    onSubmitted(ticketId, subject.trim());
    onClose();
  }

  return (
    <ModalShell
      title="Contact student support"
      kicker="SUPPORT REQUEST"
      onClose={onClose}
    >
      <form className="modal-form" onSubmit={handleSubmit}>
        <div className="field-group">
          <label htmlFor="support-from">From</label>
          <input
            id="support-from"
            type="text"
            readOnly
            value={`${student.name} (${student.studentId}) · ${student.email}`}
          />
        </div>
        <div className="field-group">
          <label htmlFor="support-topic">Department</label>
          <select
            id="support-topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          >
            <option>Academic advising &amp; courses</option>
            <option>Registrar &amp; transcripts</option>
            <option>IT help desk &amp; portal access</option>
            <option>Attendance &amp; excused absences</option>
          </select>
        </div>
        <div className="field-group">
          <label htmlFor="support-subject">Subject</label>
          <input
            id="support-subject"
            type="text"
            placeholder="e.g., Requesting room detail clarification"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
        </div>
        <div className="field-group">
          <label htmlFor="support-message">Message</label>
          <textarea
            id="support-message"
            rows={4}
            placeholder="Describe how our support team can help..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </div>
        {error && (
          <div className="inline-notice error" role="alert">
            {error}
          </div>
        )}
        <div className="modal-actions split">
          <a
            className="text-link-btn"
            href={`mailto:support@northstar.edu?subject=${encodeURIComponent(
              subject || 'Student Support Inquiry'
            )}`}
          >
            Open mail client ↗
          </a>
          <div className="modal-actions-right">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Send support email
            </button>
          </div>
        </div>
      </form>
    </ModalShell>
  );
}

export function PrivacyModal({ open, onClose }) {
  if (!open) return null;
  return (
    <ModalShell
      title="Privacy & terms"
      kicker="NORTHSTAR UNIVERSITY · GOVERNANCE"
      onClose={onClose}
    >
      <div className="modal-topics">
        <p className="modal-desc">
          Northstar Student Portal stores your academic records, timetable, and portal
          preferences solely to support your enrollment at Northstar University.
        </p>
        <ul>
          <li>
            <strong>Student records (FERPA):</strong> Grades, transcripts, and attendance
            data are restricted to you and authorized academic advisors.
          </li>
          <li>
            <strong>Local preferences:</strong> Notification toggles and profile edits in
            this session are persisted locally in your browser.
          </li>
          <li>
            <strong>Support &amp; security:</strong> Contact{' '}
            <code>privacy@northstar.edu</code> for data access or correction requests.
          </li>
        </ul>
      </div>
      <div className="modal-actions">
        <button type="button" className="btn-primary" onClick={onClose}>
          Close
        </button>
      </div>
    </ModalShell>
  );
}

export function ToastBanner({ toast, onDismiss }) {
  if (!toast) return null;
  return (
    <div className="toast-banner" role="status" aria-live="polite">
      <span>{toast}</span>
      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={onDismiss}
      >
        ×
      </button>
    </div>
  );
}
