import type { Availability, Experience, SearchPreferences, TemporalContext } from './model';
import { parseInstant } from './temporal';

const minuteMs = 60000;
const dayMs = 86400000;
const slots = { morning: [360, 720], afternoon: [720, 1080], night: [1080, 1440] } as const;

/** All civil-time arithmetic uses the explicit Cartago offset, never the host timezone. */
export function calculateAvailability(experience: Experience, preferences: SearchPreferences, context: TemporalContext): Availability {
  const unavailable = (code: string, fields: string[]): Availability => ({ available: false, reasons: [{ code, fields }] });
  const reference = parseInstant(context.referenceInstant);
  if (reference === null || context.timeZone !== 'America/Bogota' || context.offsetMinutes !== -300) {
    return unavailable('invalid-context', ['referenceInstant', 'timeZone', 'offsetMinutes']);
  }
  const offset = context.offsetMinutes * minuteMs;
  const localDate = (instant: number) => new Date(instant + offset).toISOString().slice(0, 10);
  const iso = (instant: number) => new Date(instant + offset).toISOString().replace(/\.000Z$/, '-05:00').replace(/Z$/, '-05:00');
  const today = localDate(reference);
  const todayStart = Date.parse(`${today}T00:00:00-05:00`);
  if (preferences.dateMode === 'any') {
    let firstFailure: Availability | null = null;
    for (let day = 0; day <= 7; day++) {
      const outcome = calculateAvailability(experience, { ...preferences, dateMode: 'pick', selectedDate: localDate(todayStart + day * dayMs), slot: null, exactStartMinute: null }, context);
      if (outcome.available) return outcome;
      firstFailure ??= outcome;
    }
    return firstFailure!;
  }
  const isNow = preferences.dateMode === 'now';
  const date = isNow ? today : preferences.selectedDate;
  const dayStart = Date.parse(`${date}T00:00:00-05:00`);
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(dayStart) || localDate(dayStart) !== date
    || dayStart < todayStart || dayStart > todayStart + 7 * dayMs
    || (preferences.dateMode === 'today' && date !== today)
    || (preferences.dateMode === 'tomorrow' && dayStart !== todayStart + dayMs)) {
    return unavailable('date-out-of-window', ['selectedDate', 'dateMode']);
  }
  const duration = experience.durationMinutes;
  if (duration === null || !Number.isFinite(duration) || duration <= 0 || (preferences.maxDurationMinutes !== null && duration > preferences.maxDurationMinutes)) {
    return unavailable('duration-unavailable', ['durationMinutes', 'maxDurationMinutes']);
  }
  if (experience.status !== 'active') return unavailable('inactive', ['status']);
  const midnight = dayStart + dayMs;
  let windowStart = reference, windowEnd = preferences.maxDurationMinutes === null ? midnight : Math.min(midnight, reference + preferences.maxDurationMinutes * minuteMs);
  let exact: number | null = isNow ? reference : null;
  if (!isNow) {
    if (preferences.slot !== null && !(preferences.slot in slots)) return unavailable('missing-slot', ['slot']);
    const [from, until] = preferences.slot === null ? [0, 1440] : slots[preferences.slot];
    windowStart = dayStart + from * minuteMs; windowEnd = dayStart + until * minuteMs;
    if (preferences.exactStartMinute !== null) {
      const minute = preferences.exactStartMinute;
      if (!Number.isInteger(minute) || minute < from || minute >= until) return unavailable('time-outside-slot', ['exactStartMinute', 'slot']);
      exact = dayStart + minute * minuteMs;
    }
  }
  let start: number, end: number;
  const schedule = experience.schedule;
  if (experience.kind !== schedule.kind) return unavailable('incoherent-schedule', ['kind', 'schedule']);
  if (schedule.kind === 'recurring') {
    const { weekdays, opensMinute: opens, closesMinute: closes } = schedule;
    if (weekdays === null || weekdays.length === 0 || weekdays.some(d => !Number.isInteger(d) || d < 1 || d > 7)
      || opens === null || closes === null || !Number.isInteger(opens) || !Number.isInteger(closes)
      || opens < 0 || opens >= closes || closes > 1440) {
      return unavailable('unknown-schedule', ['schedule']);
    }
    const weekday = new Date(dayStart + offset).getUTCDay() || 7;
    if (!weekdays.includes(weekday)) return unavailable('closed-day', ['schedule.weekdays', 'selectedDate']);
    const open = dayStart + opens * minuteMs, close = dayStart + closes * minuteMs;
    start = exact ?? Math.max(open, windowStart, reference);
    end = start + duration * minuteMs;
    if (start < open || end > close) return unavailable('outside-opening', ['schedule', 'exactStartMinute', 'durationMinutes']);
  } else {
    if (schedule.startsAt === null || schedule.endsAt === null) return unavailable('unknown-schedule', ['schedule']);
    const eventStart = parseInstant(schedule.startsAt), eventEnd = parseInstant(schedule.endsAt);
    if (eventStart === null || eventEnd === null) return unavailable('incoherent-event', ['schedule']);
    start = eventStart; end = eventEnd;
    if (end <= start || localDate(start) !== date
      || end - start !== duration * minuteMs) return unavailable('incoherent-event', ['schedule', 'durationMinutes', 'selectedDate']);
    if (exact !== null && start !== exact) return unavailable('event-start-mismatch', ['exactStartMinute', 'dateMode', 'schedule.startsAt']);
  }
  if (start < reference || start < windowStart || start >= windowEnd || end > windowEnd || end > midnight) {
    return unavailable('interval-does-not-fit', ['selectedDate', 'slot', 'exactStartMinute', 'maxDurationMinutes', 'schedule']);
  }
  return { available: true, proposedStart: iso(start), proposedEnd: iso(end) };
}
