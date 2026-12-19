import type { CatalogSnapshot, Experience, SearchPreferences, TemporalContext } from '../../src/domain/model';
import { demoContext } from '../../src/app/demo-context';

// Browser-safe copies: temporal variants never alter the source CSV or base snapshot.
export function eventExperience(base: CatalogSnapshot, id: 'CT03' | 'EV01' | 'EV02' | 'EV03', patch: Partial<Experience> = {}): Experience {
  const found = base.experiences.find(item => item.id === id);
  if (!found) throw new Error(`Falta la experiencia de prueba ${id}`);
  return { ...structuredClone(found), ...patch };
}
export function createEventFixtures(base: CatalogSnapshot) {
  const e = (id: 'CT03' | 'EV01' | 'EV02' | 'EV03', patch: Partial<Experience> = {}) => eventExperience(base, id, patch);
  const snapshot = (...experiences: Experience[]): CatalogSnapshot => ({ ...base, experiences, diagnostics: [] });
  const concert = e('EV01');
  const midnight = e('EV01', { id: 'MIDNIGHT', durationMinutes: 60, schedule: { kind: 'event', startsAt: '2027-01-16T23:00:00-05:00', endsAt: '2027-01-17T00:00:00-05:00' } });
  return {
    temporal: snapshot(e('CT03'), concert, e('EV02'), e('EV03')), concert: snapshot(concert), familyEvent: snapshot(e('EV02')), adultEvent: snapshot(e('EV03')),
    cancelledEvent: snapshot(e('EV01', { status: 'cancelled' })), startedEvent: snapshot(e('EV01', { schedule: { kind: 'event', startsAt: '2027-01-16T17:30:00-05:00', endsAt: '2027-01-16T19:00:00-05:00' } })), expiredEvent: snapshot(e('EV01', { schedule: { kind: 'event', startsAt: '2027-01-16T15:00:00-05:00', endsAt: '2027-01-16T16:30:00-05:00' } })), otherDateEvent: snapshot(e('EV01', { schedule: { kind: 'event', startsAt: '2027-01-17T20:00:00-05:00', endsAt: '2027-01-17T21:30:00-05:00' } })),
    midnightEvent: snapshot(midnight), crossingEvent: snapshot({ ...midnight, durationMinutes: 61, schedule: { kind: 'event', startsAt: '2027-01-16T23:00:00-05:00', endsAt: '2027-01-17T00:01:00-05:00' } }), incompleteEvent: snapshot(e('EV01', { schedule: { kind: 'event', startsAt: null, endsAt: null } })), incompleteActivity: snapshot(e('CT03', { schedule: { kind: 'recurring', weekdays: [6], opensMinute: null, closesMinute: 1200 } })), activitiesOnly: snapshot(e('CT03')), eventsOnly: snapshot(concert, e('EV02'), e('EV03')), mixedKinds: snapshot(...['CT03', 'CT04', 'CT05'].map(id => ({ ...e('CT03'), id, title: `Actividad ${id}` })), concert, e('EV03')),
  };
}
export const temporalSearch: SearchPreferences = {
  organizerAdultConfirmed: true, company: 'solo', groupSize: 1, age: 'no-indicado', intent: 'variety', adultChoice: null,
  dateMode: 'today', selectedDate: '2027-01-16', slot: 'night', exactStartMinute: null,
  maxDurationMinutes: 120, budget: { cap: 40000 }, requiredConditions: [], experienceKind: 'all', preferredEnergy: null, preferredInteraction: null,
};
export const temporalSearchFixtures = {
  temporal: temporalSearch,
  exact19: { ...temporalSearch, exactStartMinute: 1140 },
  exact1930: { ...temporalSearch, exactStartMinute: 1170 },
  exact20: { ...temporalSearch, exactStartMinute: 1200 },
  now: { ...temporalSearch, dateMode: 'now', slot: null, exactStartMinute: 1080 },
  familyEvent: { ...temporalSearch, company: 'familia', groupSize: 4, age: { menor: 6, mayor: 55 }, intent: 'descubrir', dateMode: 'tomorrow', selectedDate: '2027-01-17', slot: 'morning', budget: { cap: 20000 } },
  adultEvent: { ...temporalSearch, age: '25_34', intent: 'conocer_personas', adultChoice: { branch: 'coqueteo', everyoneAdultConfirmed: true }, exactStartMinute: 1260 },
} satisfies Record<string, SearchPreferences>;
export const temporalContextFixtures = {
  eventStart: { ...demoContext, referenceInstant: '2027-01-16T20:00:00-05:00' },
  eventStarted: { ...demoContext, referenceInstant: '2027-01-16T20:00:01-05:00' },
  late: { ...demoContext, referenceInstant: '2027-01-16T23:00:00-05:00' },
} satisfies Record<string, TemporalContext>;
