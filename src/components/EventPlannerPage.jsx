import React, { useState } from 'react';
import { ArrowUpRightIcon, CalendarIcon } from './Icons';
import {
  addDaysIso,
  ATTENDANCE_DATA,
  getLocalTodayIso,
  getSubjectAccent,
  MINIMUM_ATTENDANCE_PERCENT,
  WEEKLY_TIMETABLE,
} from '../data/portalData';
import { getAttendanceProjection, getAttendanceRecovery, getEventConflicts } from '../data/eventPlanner';
import '../styles/event-planner.css';

const [attended, total] = ATTENDANCE_DATA.fall.attended.split('/').map(Number);
const emptyDraft = { name: '', startDate: '', endDate: '' };
const dateFormat = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});
const timeFormat = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'UTC',
});

function formatDate(date) {
  return dateFormat.format(new Date(date + 'T00:00:00Z'));
}

function formatClassTime(minutes) {
  return timeFormat.format(minutes * 60000);
}

function AttendanceProjection({ projection, classCount, eventName, recovery, suggestedSession, onAttend }) {
  const { officialPercent, projectedPercent, meetsRequirement, canMeetRequirement, classesStillNeeded } =
    projection;
  const threshold = MINIMUM_ATTENDANCE_PERCENT;
  const projectedText = projectedPercent.toFixed(
    !meetsRequirement && Math.round(projectedPercent * 10) === threshold * 10 ? 2 : 1
  );
  let recommendation = 'There are no scheduled classes during this event.';
  if (classCount > 0 && meetsRequirement) {
    recommendation = 'Your current plan meets the attendance requirement.';
  } else if (classCount > 0 && !canMeetRequirement) {
    recommendation = 'Even attending every class during this event leaves you below the requirement.';
  } else if (classCount > 0) {
    recommendation = classesStillNeeded === 1
      ? 'Attend 1 more of these classes to meet the requirement.'
      : 'Attend ' + classesStillNeeded + ' more of these classes to meet the requirement.';
  }

  return (
    <section
      className="event-projection"
      data-status={meetsRequirement ? 'safe' : 'risk'}
      aria-label={'Attendance forecast for ' + eventName}
      aria-live="polite"
    >
      <div className="event-projection-header">
        <div>
          <p className="event-projection-label">Projected attendance</p>
          <strong className="event-current-number">{projectedText}%</strong>
        </div>
        <span className="event-projection-status">
          {meetsRequirement ? 'Meets requirement' : 'Below requirement'}
        </span>
      </div>

      <div className="event-meter">
        <div className="event-meter-labels">
          <span>Recorded {officialPercent.toFixed(1)}%</span>
          <span>Required {threshold}%</span>
        </div>
        <div
          className="event-meter-track"
          style={{ '--attendance-threshold': threshold + '%' }}
          aria-hidden="true"
        >
          <span
            className="event-meter-marker event-meter-marker--threshold"
            style={{ left: threshold + '%' }}
          />
          <span
            className="event-meter-marker event-meter-marker--official"
            style={{ left: officialPercent + '%' }}
          />
          <span
            className="event-meter-marker event-meter-marker--projected"
            style={{ left: projectedPercent + '%' }}
          />
        </div>
        <div className="event-meter-legend">
          <span>Recorded</span>
          <span>Requirement</span>
          <span>Projected</span>
        </div>
      </div>

      <p className="event-recommendation">{recommendation}</p>
      <p className="event-projection-note">
        This estimate uses your {attended} of {total} recorded classes and your choices below.
      </p>
      {recovery && (
        <div className="event-recovery">
          <strong>{recovery.collegeDays} college {recovery.collegeDays === 1 ? 'day' : 'days'} to recover</strong>
          <p>
            Attend your next {recovery.classes} scheduled {recovery.classes === 1 ? 'class' : 'classes'} after
            the event to reach {threshold}% by {formatDate(recovery.date)}.
          </p>
        </div>
      )}
      {suggestedSession && (
        <div className="event-suggestion">
          <div>
            <strong>{suggestedSession.title}</strong>
            <span>
              {formatDate(suggestedSession.date)} · {formatClassTime(suggestedSession.startMinutes)}–{formatClassTime(suggestedSession.endMinutes)}
            </span>
          </div>
          <button type="button" className="event-suggestion-button" onClick={onAttend}>
            Attend this class
          </button>
        </div>
      )}
    </section>
  );
}

export default function EventPlannerPage({ assignments, plan, onChangePlan, onNavigate }) {
  const [draft, setDraft] = useState(() => plan ?? emptyDraft);
  const [error, setError] = useState('');
  const today = getLocalTodayIso();
  let conflicts = null;
  if (plan) {
    try {
      conflicts = getEventConflicts({ ...plan, timetable: WEEKLY_TIMETABLE, assignments });
    } catch {
      conflicts = null;
    }
  }
  const attending = new Set(plan?.attending);
  const classesAttending = conflicts?.classes.filter((session) => attending.has(session.id)).length ?? 0;
  const projection = conflicts
    ? getAttendanceProjection({
        attended,
        total,
        classCount: conflicts.classes.length,
        classesAttending,
        minimumPercent: MINIMUM_ATTENDANCE_PERCENT,
      })
    : null;
  const suggestedSession = projection?.canMeetRequirement && projection.classesStillNeeded === 1
    ? conflicts.classes.find((session) => !attending.has(session.id))
    : null;
  const recovery = projection && !projection.meetsRequirement
    ? getAttendanceRecovery({
        endDate: plan.endDate,
        timetable: WEEKLY_TIMETABLE,
        attended: attended + classesAttending,
        total: total + conflicts.classes.length,
        minimumPercent: MINIMUM_ATTENDANCE_PERCENT,
      })
    : null;

  function updateDraft(field, value) {
    setDraft((current) => ({ ...current, [field]: value }));
    setError('');
  }

  function handleSubmit(event) {
    event.preventDefault();
    const name = draft.name.trim();
    if (!name) {
      setError('Enter an event name.');
      return;
    }
    if (draft.startDate && draft.startDate < today) {
      setError('Choose a start date of today or later.');
      return;
    }
    try {
      getEventConflicts({ ...draft, timetable: WEEKLY_TIMETABLE, assignments });
    } catch (validationError) {
      setError(validationError.message);
      return;
    }
    const sameDates = plan?.startDate === draft.startDate && plan?.endDate === draft.endDate;
    onChangePlan({
      name,
      startDate: draft.startDate,
      endDate: draft.endDate,
      attending: sameDates ? plan.attending : [],
    });
    setError('');
  }

  function handleExample() {
    const weekday = new Date(today + 'T00:00:00Z').getUTCDay();
    const startDate = addDaysIso(today, (8 - weekday) % 7);
    const endDate = addDaysIso(startDate, 2);
    const { classes } = getEventConflicts({ startDate, endDate, timetable: WEEKLY_TIMETABLE, assignments });
    const { minimumClassesToAttend } = getAttendanceProjection({
      attended,
      total,
      classCount: classes.length,
      minimumPercent: MINIMUM_ATTENDANCE_PERCENT,
    });
    const plannedCount = Math.min(classes.length, Math.max(0, minimumClassesToAttend - 1));
    const example = {
      name: 'Hackathon',
      startDate,
      endDate,
      attending: classes.slice(0, plannedCount).map((session) => session.id),
    };
    setDraft(example);
    setError('');
    onChangePlan(example);
  }

  function toggleAttending(sessionId) {
    onChangePlan((current) => {
      const choices = new Set(current.attending);
      if (choices.has(sessionId)) choices.delete(sessionId);
      else choices.add(sessionId);
      return { ...current, attending: [...choices] };
    });
  }

  return (
    <div className="page-stack event-planner">
      <header className="event-planner-hero">
        <div>
          <h1>Can I Go?</h1>
          <p>Check which classes and deadlines overlap with an event before you commit.</p>
        </div>
        <span className="event-planner-hero-icon" aria-hidden="true">
          <CalendarIcon size={32} />
        </span>
      </header>

      <form className="panel event-form" onSubmit={handleSubmit} noValidate aria-label="Event details">
        <div className="event-form-fields">
          <div className="field-group">
            <label htmlFor="event-name">Event name</label>
            <input
              id="event-name"
              placeholder="e.g., Hackathon"
              value={draft.name}
              maxLength={70}
              required
              onChange={(event) => updateDraft('name', event.target.value)}
            />
          </div>
          <div className="field-group">
            <label htmlFor="event-start">Start date</label>
            <input
              id="event-start"
              type="date"
              min={today}
              value={draft.startDate}
              required
              onChange={(event) => updateDraft('startDate', event.target.value)}
            />
          </div>
          <div className="field-group">
            <label htmlFor="event-end">End date</label>
            <input
              id="event-end"
              type="date"
              min={draft.startDate || today}
              value={draft.endDate}
              required
              onChange={(event) => updateDraft('endDate', event.target.value)}
            />
          </div>
        </div>
        <div className="event-form-actions">
          <button type="button" className="btn-outline" onClick={handleExample}>
            Try a 3-day event
          </button>
          <button type="submit" className="btn-primary">Check conflicts</button>
        </div>
        {error && <p className="field-error" role="alert">{error}</p>}
      </form>

      {conflicts && projection && (
        <div className="event-results">
          <AttendanceProjection
            projection={projection}
            classCount={conflicts.classes.length}
            eventName={plan.name}
            recovery={recovery}
            suggestedSession={suggestedSession}
            onAttend={() => toggleAttending(suggestedSession.id)}
          />
          <div className="event-conflicts-grid">
            <section className="panel event-conflicts" aria-labelledby="event-class-heading">
              <div className="panel-header compact">
                <div>
                  <h2 id="event-class-heading">Classes during {plan.name}</h2>
                  <p className="muted-sm">
                    {classesAttending} of {conflicts.classes.length} selected to attend
                  </p>
                </div>
              </div>
              {conflicts.classes.length === 0 ? (
                <p className="event-empty">No scheduled classes during this event.</p>
              ) : (
                <ul className="event-conflict-list">
                  {conflicts.classes.map((session) => (
                    <li className="event-conflict-row" key={session.id}>
                      <div className="event-conflict-item">
                        <span
                          className={`accent-dot ${session.accent || getSubjectAccent(session.meta)}`}
                          aria-hidden="true"
                        />
                        <div>
                          <strong>{session.title}</strong>
                          <p className="event-conflict-meta">
                            {formatDate(session.date)} · {formatClassTime(session.startMinutes)}–{formatClassTime(session.endMinutes)}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="event-class-toggle"
                        aria-label={'Attend ' + session.title + ' on ' + formatDate(session.date)}
                        aria-pressed={attending.has(session.id)}
                        onClick={() => toggleAttending(session.id)}
                      >
                        {attending.has(session.id) ? 'Attending' : 'Attend'}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="panel event-conflicts" aria-labelledby="event-deadline-heading">
              <div className="panel-header compact">
                <div>
                  <h2 id="event-deadline-heading">Deadlines during the event</h2>
                  <p className="muted-sm">{conflicts.assignments.length} open</p>
                </div>
                <button type="button" className="btn-outline" onClick={() => onNavigate('assignments')}>
                  Assignments <ArrowUpRightIcon size={13} />
                </button>
              </div>
              {conflicts.assignments.length === 0 ? (
                <p className="event-empty">No open assignments are due on these dates.</p>
              ) : (
                <ul className="event-conflict-list">
                  {conflicts.assignments.map((assignment) => (
                    <li className="event-conflict-row" key={assignment.id}>
                      <div>
                        <strong>{assignment.title}</strong>
                        <p className="event-conflict-meta">
                          <span
                            className={`subject-pill accent-${getSubjectAccent(assignment.subject)}`}
                          >
                            {assignment.subject}
                          </span>
                        </p>
                      </div>
                      <span className="event-conflict-meta">Due {formatDate(assignment.dueDate)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
