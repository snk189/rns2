import React, { useState } from 'react';
import { computeTermGpa, GRADE_POINTS } from '../data/portalData';
import '../styles/gpa-projector.css';

const gradeOptions = Object.keys(GRADE_POINTS).filter((grade) => !grade.includes('-'));

export default function GpaProjector({ courses, officialGpa }) {
  const [choices, setChoices] = useState({});
  const projectedCourses = courses.map((course) => ({
    ...course,
    grade: choices[course.id] ?? course.grade.replace('-', '−'),
  }));
  const projectedGpa = computeTermGpa(projectedCourses);
  const delta = Number(projectedGpa) - Number(officialGpa);
  const hasChanges = projectedCourses.some(
    (course, index) => course.grade !== courses[index].grade.replace('-', '−')
  );

  return (
    <section className="panel gpa-projector" aria-labelledby="gpa-projector-title">
      <div className="panel-header compact">
        <div>
          <h2 id="gpa-projector-title">GPA projector</h2>
          <p className="gpa-projector-intro">Try different grades to see how your semester GPA could change.</p>
        </div>
        <button type="button" className="btn-secondary" onClick={() => setChoices({})} disabled={!hasChanges}>
          Reset grades
        </button>
      </div>

      <div className="gpa-projector-summary">
        <div>
          <span className="mono-kicker">Official GPA</span>
          <strong>{officialGpa}</strong>
        </div>
        <div className="gpa-projector-preview" aria-live="polite">
          <span className="mono-kicker">Projected GPA</span>
          <strong><output>{projectedGpa}</output> <small>/ 4.0</small></strong>
          {delta !== 0 && <span className="gpa-projector-delta">{delta > 0 ? '+' : ''}{delta.toFixed(2)}</span>}
        </div>
      </div>

      <div className="gpa-projector-courses">
        {projectedCourses.map((course, index) => (
          <div key={course.id} className="field-group">
            <label htmlFor={'projected-grade-' + course.id}>
              <strong>{course.code}</strong> · {course.title}
            </label>
            <select
              id={'projected-grade-' + course.id}
              value={course.grade}
              onChange={(event) => {
                const grade = event.target.value;
                setChoices((previous) => ({ ...previous, [course.id]: grade }));
              }}
            >
              {gradeOptions.map((grade) => <option key={grade} value={grade}>{grade}</option>)}
            </select>
            <span className="muted-sm">{course.credits} credits · Official {courses[index].grade}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
