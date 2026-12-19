import { describe, expect, it } from 'vitest';
import { calculateAvailability } from '../../src/domain/availability';
import { contextAt, demoContext, experience, preferences } from '../fixtures/temporal-context';
import type { Experience, SearchPreferences } from '../../src/domain/model';

const available = (p: Partial<SearchPreferences> = {}, e: Experience = experience(), context = demoContext) => calculateAvailability(e, preferences(p), context);
describe('optional temporal preferences', () => {
  const flexible = { dateMode: 'any', selectedDate: null, slot: null, exactStartMinute: null, maxDurationMinutes: null } as const;
  it('finds the earliest opening on another day without choosing a date for the user', () => {
    const e = experience('CT03', { schedule: { kind: 'recurring', weekdays: [7], opensMinute: 600, closesMinute: 720 } });
    expect(available(flexible, e)).toMatchObject({ available: true, proposedStart: '2027-01-17T10:00:00-05:00' });
  });
  it('does not impose an implicit duration cap when it is omitted', () => {
    const e = experience('CT03', { durationMinutes: 240, schedule: { kind: 'recurring', weekdays: [6], opensMinute: 0, closesMinute: 1440 } });
    expect(available(flexible, e)).toMatchObject({ available: true, proposedEnd: '2027-01-16T22:00:00-05:00' });
    expect(available({ ...flexible, maxDurationMinutes: 60 }, e).available).toBe(false);
    expect(available(flexible, { ...e, durationMinutes: null }).available).toBe(false);
  });
  it('includes future events inside the search window and rejects events beyond it', () => {
    const e = experience('CT03', { kind: 'event', schedule: { kind: 'event', startsAt: '2027-01-18T12:00:00-05:00', endsAt: '2027-01-18T13:00:00-05:00' } });
    expect(available(flexible, e)).toMatchObject({ available: true, proposedStart: '2027-01-18T12:00:00-05:00' });
    expect(available(flexible, { ...e, schedule: { kind: 'event', startsAt: '2027-01-24T12:00:00-05:00', endsAt: '2027-01-24T13:00:00-05:00' } }).available).toBe(false);
  });
});
describe('calculateAvailability: recurring', () => {
  it.each([[1140, true], [1170, false], [1200, false]])('CT03 at minute %i: available=%s; never shifts an exact start', (exactStartMinute, expected) => {
    expect(available({ exactStartMinute }).available).toBe(expected);
  });
  it('proposes the first feasible start, preserving reference seconds', () => {
    const result = available({}, experience(), contextAt('2027-01-16T18:00:37-05:00'));
    expect(result).toEqual({ available: true, proposedStart: '2027-01-16T18:00:37-05:00', proposedEnd: '2027-01-16T19:00:37-05:00' });
    expect(available({}, experience(), contextAt('2027-01-16T19:00:01-05:00')).available).toBe(false);
  });
  it.each([['morning', 360, true], ['morning', 660, true], ['morning', 720, false], ['afternoon', 720, true], ['afternoon', 1020, true], ['afternoon', 1080, false], ['night', 1080, true]] as const)('uses half-open %s slot at %i', (slot, exactStartMinute, expected) => {
    expect(available({ dateMode: 'tomorrow', selectedDate: '2027-01-17', slot, exactStartMinute }).available).toBe(expected);
  });
  it('waits until opening only when no exact time is selected', () => {
    const e = experience('CT03', { schedule: { kind: 'recurring', weekdays: [7], opensMinute: 600, closesMinute: 720 } });
    expect(available({ dateMode: 'tomorrow', selectedDate: '2027-01-17', slot: 'morning' }, e)).toMatchObject({ proposedStart: '2027-01-17T10:00:00-05:00' });
    expect(available({ dateMode: 'tomorrow', selectedDate: '2027-01-17', slot: 'morning', exactStartMinute: 540 }, e).available).toBe(false);
  });
  it.each(['2027-01-15', '2027-01-24', '2027-02-30'])('rejects date %s', selectedDate => {
    expect(available({ dateMode: 'pick', selectedDate }).available).toBe(false);
  });
  it('includes day +7 and rejects a mismatched today/tomorrow date', () => {
    expect(available({ dateMode: 'pick', selectedDate: '2027-01-23' }).available).toBe(true);
    expect(available({ dateMode: 'today', selectedDate: '2027-01-17' }).available).toBe(false);
    expect(available({ dateMode: 'tomorrow', selectedDate: '2027-01-16' }).available).toBe(false);
  });
  it('derives date and weekday in Cartago even when UTC is on the next day', () => {
    const e = experience('CT03', { schedule: { kind: 'recurring', weekdays: [6], opensMinute: 0, closesMinute: 1440 } });
    const result = available({ dateMode: 'now', slot: null }, e, contextAt('2027-01-16T23:00:00-05:00'));
    expect(result).toMatchObject({ available: true, proposedEnd: '2027-01-17T00:00:00-05:00' });
    expect(available({ dateMode: 'now', slot: null }, e, contextAt('2027-01-16T23:00:01-05:00')).available).toBe(false);
  });
  it('Now uses exactly the injected instant, without requiring a slot or rewinding', () => {
    expect(available({ dateMode: 'now', slot: null }, experience(), contextAt('2027-01-16T19:00:00-05:00')).available).toBe(true);
    expect(available({ dateMode: 'now', slot: null }, experience(), contextAt('2027-01-16T19:00:01-05:00')).available).toBe(false);
  });
  it.each([
    { durationMinutes: null }, { durationMinutes: 181 },
    { schedule: { kind: 'recurring' as const, weekdays: null, opensMinute: 360, closesMinute: 1200 } },
    { schedule: { kind: 'recurring' as const, weekdays: [7], opensMinute: 360, closesMinute: 1200 } },
    { schedule: { kind: 'recurring' as const, weekdays: [6], opensMinute: null, closesMinute: 1200 } },
    { schedule: { kind: 'recurring' as const, weekdays: [6], opensMinute: 1200, closesMinute: 360 } },
    { schedule: { kind: 'recurring' as const, weekdays: [6], opensMinute: 360, closesMinute: null } },
  ])('cannot confirm incomplete/incompatible schedule %j', patch => {
    expect(available({}, experience('CT03', patch)).available).toBe(false);
  });
});

describe('calculateAvailability: dated events', () => {
  it.each(['2027-01-16T18:00:00', '2027-01-16', '2027-02-30T18:00:00-05:00', 'invalid'])('rejects a missing-offset or invalid reference %s', referenceInstant => {
    expect(available({}, experience(), contextAt(referenceInstant)).available).toBe(false);
  });
  it('uses the same local Cartago date for equivalent explicit offsets', () => {
    const e = experience('EV01', { schedule: { kind: 'event', startsAt: '2027-01-17T01:00:00Z', endsAt: '2027-01-17T02:30:00Z' } });
    expect(available({}, e, contextAt('2027-01-16T23:00:00Z'))).toEqual(available({}, experience('EV01')));
  });
  it.each([[null, true], [1140, false], [1200, true], [1260, false]])('EV01 exact minute %s: %s', (exactStartMinute, expected) => {
    expect(available({ exactStartMinute }, experience('EV01')).available).toBe(expected);
  });
  it('uses fixed event interval rather than recurring hours', () => {
    expect(available({}, experience('EV01'))).toEqual({ available: true, proposedStart: '2027-01-16T20:00:00-05:00', proposedEnd: '2027-01-16T21:30:00-05:00' });
    expect(available({ maxDurationMinutes: 60 }, experience('EV01')).available).toBe(false);
  });
  it('Now matches the event instant exactly, including seconds', () => {
    expect(available({ dateMode: 'now', slot: null }, experience('EV01'), contextAt('2027-01-16T20:00:00-05:00')).available).toBe(true);
    expect(available({ dateMode: 'now', slot: null }, experience('EV01'), contextAt('2027-01-16T20:00:01-05:00')).available).toBe(false);
    expect(available({ dateMode: 'now', slot: null }, experience('EV01')).available).toBe(false);
  });
  it.each([{ status: 'cancelled' as const }, { status: null }, { schedule: { kind: 'event' as const, startsAt: null, endsAt: null } }])('rejects unconfirmed event %j', patch => {
    expect(available({}, experience('EV01', patch)).available).toBe(false);
  });
  it('rejects started, expired and other-date events', () => {
    expect(available({}, experience('EV01'), contextAt('2027-01-16T20:00:01-05:00')).available).toBe(false);
    expect(available({}, experience('EV01'), contextAt('2027-01-16T22:00:00-05:00')).available).toBe(false);
    expect(available({}, experience('EV02')).available).toBe(false);
  });
  it('permits ending exactly at midnight but never crossing it', () => {
    const e = experience('EV01', { durationMinutes: 60, schedule: { kind: 'event', startsAt: '2027-01-16T23:00:00-05:00', endsAt: '2027-01-17T00:00:00-05:00' } });
    expect(available({}, e).available).toBe(true);
    expect(available({}, { ...e, schedule: { kind: 'event', startsAt: '2027-01-16T23:00:00-05:00', endsAt: '2027-01-17T00:00:01-05:00' } }).available).toBe(false);
  });
  it('fits wholly inside the slot', () => {
    const e = experience('EV01', { durationMinutes: 90, schedule: { kind: 'event', startsAt: '2027-01-17T17:00:00-05:00', endsAt: '2027-01-17T18:30:00-05:00' } });
    expect(available({ dateMode: 'tomorrow', selectedDate: '2027-01-17', slot: 'afternoon' }, e).available).toBe(false);
  });
  it('is deterministic and independent of the process timezone', () => {
    const original = process.env.TZ;
    try {
      process.env.TZ = 'Asia/Tokyo'; const first = available({}, experience('EV01'));
      process.env.TZ = 'America/Los_Angeles'; expect(available({}, experience('EV01'))).toEqual(first);
    } finally { if (original === undefined) delete process.env.TZ; else process.env.TZ = original; }
  });
});
