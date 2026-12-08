import React, { useMemo, useRef, useState } from 'react';
import { CheckIcon, TrashIcon } from './Icons';
import {
  getAssignmentMeta,
  getLocalTodayIso,
  getSubjectAccent,
  validateAssignmentInput,
} from '../data/portalData';

export default function AssignmentsPage({
  courses,
  assignments,
  onAddAssignment,
  onToggleAssignment,
  onDeleteAssignment,
}) {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [errors, setErrors] = useState({});
  const [filter, setFilter] = useState('all');
  const dueInputRef = useRef(null);

  const todayIso = getLocalTodayIso();

  const enriched = useMemo(() => {
    return assignments
      .map((item) => ({
        ...item,
        meta: getAssignmentMeta(item, todayIso),
      }))
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return a.dueDate.localeCompare(b.dueDate);
      });
  }, [assignments, todayIso]);

  const counts = useMemo(() => {
    let overdue = 0;
    let upcoming = 0;
    let completed = 0;
    for (const item of enriched) {
      if (item.completed) {
        completed += 1;
      } else if (item.meta.isOverdue) {
        overdue += 1;
      } else {
        upcoming += 1;
      }
    }
    return {
      all: enriched.length,
      pending: overdue + upcoming,
      overdue,
      upcoming,
      completed,
    };
  }, [enriched]);

  const visibleItems = useMemo(() => {
    if (filter === 'overdue') {
      return enriched.filter((item) => !item.completed && item.meta.isOverdue);
    }
    if (filter === 'upcoming') {
      return enriched.filter((item) => !item.completed && !item.meta.isOverdue);
    }
    if (filter === 'completed') {
      return enriched.filter((item) => item.completed);
    }
    return enriched;
  }, [enriched, filter]);

  const completionPct = counts.all
    ? Math.round((counts.completed / counts.all) * 100)
    : 0;

  function handleSubmit(e) {
    e.preventDefault();
    const dueBadInput = Boolean(dueInputRef.current?.validity?.badInput);
    const check = validateAssignmentInput({
      title,
      subject,
      dueDate,
      dueBadInput,
      existingAssignments: assignments,
    });
    if (!check.valid) {
      setErrors(check.errors);
      return;
    }
    onAddAssignment(check.cleaned);
    setTitle('');
    setSubject('');
    setDueDate('');
    setErrors({});
  }

  return (
    <div className="page-stack">
      <header className="subpage-header">
        <div>
          <div className="mono-kicker">STAY ON SCHEDULE</div>
          <h1>Assignments</h1>
          <p>
            Track upcoming deadlines, spot overdue coursework early, and check off completed
            tasks.
          </p>
        </div>
      </header>

      <section className="metrics-grid" aria-label="Assignment summary">
        <article className="panel stat-box">
          <div className="mono-kicker">PENDING TASKS</div>
          <div className="big-stat">{counts.pending}</div>
          <p className="muted-sm">Active assignments remaining</p>
        </article>
        <article
          className={`panel stat-box ${counts.overdue > 0 ? 'stat-box-alert' : ''}`}
        >
          <div className="mono-kicker">OVERDUE</div>
          <div className={`big-stat ${counts.overdue > 0 ? 'text-alert' : ''}`}>
            {String(counts.overdue).padStart(2, '0')}
          </div>
          <p className="muted-sm">
            {counts.overdue > 0
              ? 'Past due date — prioritize these first'
              : 'No overdue assignments right now'}
          </p>
        </article>
        <article className="panel stat-box">
          <div className="mono-kicker">COMPLETED</div>
          <div className="big-stat">
            {counts.completed} <small>({completionPct}%)</small>
          </div>
          <p className="muted-sm">Of {counts.all} total tracked assignments</p>
        </article>
      </section>

      <section className="panel" aria-label="Add assignment">
        <div className="panel-header compact">
          <div>
            <div className="mono-kicker">NEW DEADLINE</div>
            <h2>Add an assignment</h2>
          </div>
        </div>

        <form className="assignment-form" onSubmit={handleSubmit} noValidate>
          <div className="assignment-form-grid">
            <div className="field-group">
              <label htmlFor="asgn-title">Assignment title</label>
              <input
                id="asgn-title"
                type="text"
                placeholder="e.g., Dijkstra pathfinding implementation"
                value={title}
                aria-invalid={Boolean(errors.title)}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (errors.title || errors.form) {
                    setErrors((prev) => ({ ...prev, title: '', form: '' }));
                  }
                }}
              />
              {errors.title && (
                <span className="field-error" role="alert">
                  {errors.title}
                </span>
              )}
            </div>

            <div className="field-group">
              <label htmlFor="asgn-subject">Subject</label>
              <input
                id="asgn-subject"
                type="text"
                list="northstar-subject-list"
                placeholder="e.g., CS 210 · Data Structures & Algorithms"
                value={subject}
                aria-invalid={Boolean(errors.subject)}
                onChange={(e) => {
                  setSubject(e.target.value);
                  if (errors.subject || errors.form) {
                    setErrors((prev) => ({ ...prev, subject: '', form: '' }));
                  }
                }}
              />
              <datalist id="northstar-subject-list">
                {courses.map((c) => (
                  <option key={c.id} value={`${c.code} · ${c.title}`} />
                ))}
              </datalist>
              {errors.subject && (
                <span className="field-error" role="alert">
                  {errors.subject}
                </span>
              )}
            </div>

            <div className="field-group">
              <label htmlFor="asgn-due">Due date</label>
              <input
                ref={dueInputRef}
                id="asgn-due"
                type="date"
                min="2025-01-01"
                max="2028-12-31"
                value={dueDate}
                aria-invalid={Boolean(errors.dueDate)}
                onChange={(e) => {
                  setDueDate(e.target.value);
                  if (errors.dueDate || errors.form) {
                    setErrors((prev) => ({ ...prev, dueDate: '', form: '' }));
                  }
                }}
              />
              {errors.dueDate && (
                <span className="field-error" role="alert">
                  {errors.dueDate}
                </span>
              )}
            </div>
          </div>

          {errors.form && (
            <div className="inline-notice error" role="alert">
              {errors.form}
            </div>
          )}

          <div className="assignment-form-footer">
            <div className="subject-chips" aria-label="Quick subject presets">
              <span className="muted-sm">Quick subject:</span>
              {courses.map((c) => {
                const full = `${c.code} · ${c.title}`;
                return (
                  <button
                    key={c.id}
                    type="button"
                    className={`subject-chip chip-${c.accent} ${subject === full ? 'active' : ''}`}
                    onClick={() => {
                      setSubject(full);
                      if (errors.subject || errors.form) {
                        setErrors((prev) => ({ ...prev, subject: '', form: '' }));
                      }
                    }}
                  >
                    <span className={`accent-dot ${c.accent}`} aria-hidden="true" />
                    {c.code}
                  </button>
                );
              })}
            </div>
            <button type="submit" className="btn-primary">
              Add assignment
            </button>
          </div>
        </form>
      </section>

      <section className="panel" aria-label="Assignment deadlines list">
        <div className="panel-header">
          <div>
            <div className="mono-kicker">DEADLINE TRACKER</div>
            <h2>Your assignments</h2>
          </div>

          <div className="segmented" role="tablist" aria-label="Filter assignments">
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'all'}
              className={filter === 'all' ? 'active' : ''}
              onClick={() => setFilter('all')}
            >
              All ({counts.all})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'overdue'}
              className={filter === 'overdue' ? 'active' : ''}
              onClick={() => setFilter('overdue')}
            >
              Overdue ({counts.overdue})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'upcoming'}
              className={filter === 'upcoming' ? 'active' : ''}
              onClick={() => setFilter('upcoming')}
            >
              Upcoming ({counts.upcoming})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'completed'}
              className={filter === 'completed' ? 'active' : ''}
              onClick={() => setFilter('completed')}
            >
              Completed ({counts.completed})
            </button>
          </div>
        </div>

        <div className="assignment-list">
          {visibleItems.length === 0 ? (
            <div className="assignment-empty">
              <strong>No assignments in this view</strong>
              <p className="muted-sm">
                Add a new deadline above or switch filter tabs to view other tasks.
              </p>
            </div>
          ) : (
            visibleItems.map((item) => {
              const { meta } = item;
              return (
                <article
                  key={item.id}
                  className={`assignment-card ${meta.isOverdue ? 'overdue' : ''} ${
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
                      <span className={`deadline-pill ${meta.statusKind}`}>
                        {meta.statusLabel}
                      </span>
                    </div>
                    <div className="assignment-sub-row">
                      <span className={`subject-pill accent-${getSubjectAccent(item.subject)}`}>
                        {item.subject}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="assignment-date">Due {meta.formattedDate}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="icon-remove-btn"
                    aria-label={`Remove ${item.title}`}
                    title="Remove assignment"
                    onClick={() => onDeleteAssignment(item.id)}
                  >
                    <TrashIcon size={14} />
                  </button>
                </article>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
