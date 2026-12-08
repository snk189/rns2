const DAY_MS = 24 * 60 * 60 * 1000;
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function parseDate(value, label) {
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const time = Date.parse(value + 'T00:00:00Z');
    if (Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value) {
      return time;
    }
  }
  throw new RangeError('Choose a valid ' + label + ' date.');
}

export function getEventConflicts({ startDate, endDate, timetable, assignments }) {
  const start = parseDate(startDate, 'start');
  const end = parseDate(endDate, 'end');
  if (end < start) throw new RangeError('The end date must be on or after the start date.');
  if (end - start >= 90 * DAY_MS) throw new RangeError('Choose an event of 90 days or fewer.');

  const sessionsByDay = new Map(timetable.map(({ day, sessions }) => [
    day, [...sessions].sort((a, b) => a.startMinutes - b.startMinutes),
  ]));
  const classes = [];
  for (let time = start; time <= end; time += DAY_MS) {
    const date = new Date(time);
    const isoDate = date.toISOString().slice(0, 10);
    const sessions = sessionsByDay.get(WEEKDAYS[date.getUTCDay()]) ?? [];
    for (const session of sessions) {
      classes.push({ ...session, id: isoDate + ':' + session.id, date: isoDate });
    }
  }
  const deadlines = assignments
    .filter(({ completed, dueDate }) => !completed && dueDate >= startDate && dueDate <= endDate)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  return { classes, assignments: deadlines };
}

function percent(count, total) {
  return total ? (count * 100) / total : 0;
}

export function getAttendanceProjection({
  attended, total, classCount, classesAttending = 0, minimumPercent = 85,
}) {
  const counts = [attended, total, classCount, classesAttending];
  if (!counts.every(n => Number.isSafeInteger(n) && n >= 0) ||
      attended > total || classesAttending > classCount) {
    throw new RangeError('Attendance counts must be valid whole numbers.');
  }
  if (!Number.isFinite(minimumPercent) || minimumPercent < 0 || minimumPercent > 100) {
    throw new RangeError('The attendance requirement must be between 0% and 100%.');
  }

  const projectedTotal = total + classCount;
  const requiredAttendance = Math.ceil(projectedTotal * minimumPercent / 100);
  const minimumClassesToAttend = Math.max(0, requiredAttendance - attended);
  const classesStillNeeded = Math.max(0, minimumClassesToAttend - classesAttending);
  return {
    officialPercent: percent(attended, total),
    projectedPercent: percent(attended + classesAttending, projectedTotal),
    minimumClassesToAttend,
    classesStillNeeded,
    meetsRequirement: projectedTotal > 0 && classesStillNeeded === 0,
    canMeetRequirement: projectedTotal > 0 && minimumClassesToAttend <= classCount,
  };
}

export function getAttendanceRecovery({ endDate, timetable, attended, total, minimumPercent }) {
  const shortfall = minimumPercent * total - attended * 100;
  if (shortfall <= 0 || minimumPercent === 100) return null;

  const classesPerDay = new Map(timetable.map(({ day, sessions }) => [day, sessions.length]));
  if (![...classesPerDay.values()].some(Boolean)) return null;

  const classes = Math.ceil(shortfall / (100 - minimumPercent));
  let remaining = classes;
  let collegeDays = 0;
  let time = parseDate(endDate, 'end');

  while (remaining > 0) {
    time += DAY_MS;
    const day = WEEKDAYS[new Date(time).getUTCDay()];
    const count = classesPerDay.get(day) ?? 0;
    if (count > 0) collegeDays += 1;
    remaining -= count;
  }

  return { classes, collegeDays, date: new Date(time).toISOString().slice(0, 10) };
}
