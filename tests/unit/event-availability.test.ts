import { describe, expect, it } from 'vitest';
import { calculateAvailability } from '../../src/domain/availability';
import { recommend } from '../../src/domain/recommend';
import { validatePreferences } from '../../src/domain/validate-preferences';
import { createSession, explorationReducer } from '../../src/app/exploration-reducer';
import { demoContext } from '../../src/app/demo-context';
import { catalogFixtures as catalogs, contextFixtures as contexts, searchFixtures as searches } from '../fixtures/scenarios';
import { eventExperience, temporalSearch } from '../fixtures/events';
import type { PreferenceDraft, SearchPreferences } from '../../src/domain/model';

describe('HU3: límites temporales del contrato sobre el catálogo y sus variantes', () => {
  it.each([[1140, true], [1170, false]] as const)('CT03 a minuto %i: elegible=%s, sin mover el inicio', (exactStartMinute, available) => {
    const result = calculateAvailability(eventExperience(catalogs.base, 'CT03'), { ...temporalSearch, exactStartMinute, maxDurationMinutes: 60 }, demoContext);
    expect(result.available).toBe(available);
    if (result.available) expect(result.proposedStart).toBe('2027-01-16T19:00:00-05:00');
  });
  it.each([
    [searches.temporal, demoContext, true], [searches.exact19, demoContext, false],
    [searches.now, demoContext, false], [searches.exact20, contexts.eventStart, true],
    [searches.exact20, contexts.eventStarted, false], [searches.now, contexts.eventStart, true],
    [searches.now, contexts.eventStarted, false],
  ] as const)('EV01 respeta inicio fijo y referencia: %j / %j', (preferences, context, available) => {
    const result = calculateAvailability(eventExperience(catalogs.base, 'EV01'), preferences, context);
    expect(result.available).toBe(available);
    if (result.available) expect(result).toEqual({ available: true, proposedStart: '2027-01-16T20:00:00-05:00', proposedEnd: '2027-01-16T21:30:00-05:00' });
  });
  it('EV02 familiar exige su fecha/franja, EV03 exige su consentimiento específico', () => {
    expect(recommend(catalogs.familyEvent, searches.familyEvent, demoContext).status).toBe('results');
    for (const patch of [{ dateMode: 'today', selectedDate: '2027-01-16' }, { slot: 'afternoon' }] satisfies Partial<SearchPreferences>[]) {
      expect(recommend(catalogs.familyEvent, { ...searches.familyEvent, ...patch }, demoContext).status).toBe('no-matches');
    }
    expect(recommend(catalogs.adultEvent, searches.adultEvent, demoContext).status).toBe('results');
    expect(recommend(catalogs.adultEvent, temporalSearch, demoContext).status).toBe('no-matches');
  });
  it.each(['cancelledEvent', 'startedEvent', 'expiredEvent', 'otherDateEvent', 'crossingEvent', 'incompleteEvent', 'incompleteActivity'] as const)('%s nunca reaparece tras ordenar, filtrar o pedir otro lote', fixture => {
    for (const patch of [{}, { preferredEnergy: 'high' }, { experienceKind: 'event' }] satisfies Partial<SearchPreferences>[]) {
      const preferences = { ...temporalSearch, ...patch };
      expect(recommend(catalogs[fixture], preferences, demoContext).status).toBe('no-matches');
      expect(recommend(catalogs[fixture], preferences, demoContext, [], ['EV01']).status).toBe('no-matches');
    }
  });
  it('incluye hoy+7 y bloquea hoy+8 sin autocorregir la fecha', () => {
    for (const [selectedDate, valid] of [['2027-01-23', true], ['2027-01-24', false]] as const) {
      const preferences: SearchPreferences = { ...temporalSearch, dateMode: 'pick', selectedDate };
      expect(validatePreferences(preferences, demoContext).valid).toBe(valid);
    expect(calculateAvailability(eventExperience(catalogs.base, 'CT03'), preferences, demoContext).available).toBe(valid);
    }
  });
  it('acepta final exactamente a medianoche, rechaza cruzarlo', () => {
    expect(calculateAvailability(catalogs.midnightEvent.experiences[0]!, temporalSearch, demoContext).available).toBe(true);
    expect(calculateAvailability(catalogs.crossingEvent.experiences[0]!, temporalSearch, demoContext).available).toBe(false);
    const preferences = { ...temporalSearch, dateMode: 'now', slot: null } as const;
    const recurrent = eventExperience(catalogs.base, 'CT03', { schedule: { kind: 'recurring', weekdays: [6], opensMinute: 0, closesMinute: 1440 } });
    expect(calculateAvailability(recurrent, preferences, contexts.late).available).toBe(true);
    expect(calculateAvailability({ ...recurrent, durationMinutes: 61 }, preferences, contexts.late).available).toBe(false);
  });
  it.each(['incompleteEvent', 'incompleteActivity'] as const)('diagnóstico conservador para %s', fixture => {
    expect(calculateAvailability(catalogs[fixture].experiences[0]!, temporalSearch, demoContext)).toEqual({ available: false, reasons: [{ code: 'unknown-schedule', fields: ['schedule'] }] });
  });
  it('Ahora conserva segundos aun con hora/franja incompatibles en el borrador', () => {
    const context = { ...demoContext, referenceInstant: '2027-01-16T18:00:37-05:00' };
    const validation = validatePreferences({ ...searches.now, exactStartMinute: 1, slot: 'morning' }, context);
    expect(validation.valid).toBe(true);
    if (validation.valid) {
      expect(validation.preferences.slot).toBeNull();
      expect(calculateAvailability(eventExperience(catalogs.base, 'CT03'), validation.preferences, context)).toMatchObject({ available: true, proposedStart: context.referenceInstant, proposedEnd: '2027-01-16T19:00:37-05:00' });
    }
  });
  it('hora exacta del minuto ya iniciado produce un error corregible', () => {
    const context = { ...demoContext, referenceInstant: '2027-01-16T20:00:01-05:00' };
    expect(validatePreferences(searches.exact20, context)).toMatchObject({ valid: false, errors: [{ field: 'exactStartMinute', code: 'invalid-time' }] });
  });
});

describe('HU3: dependencias al editar fecha, franja, Ahora y tipo', () => {
  const reduce = explorationReducer(demoContext);
  const initial = () => reduce({ ...createSession(), draft: searches.exact19 }, { type: 'review' });
  it.each([{ slot: 'morning' }, { dateMode: 'pick', selectedDate: '2027-01-24' }] satisfies PreferenceDraft[])('conserva respuestas y hora exacta; muestra solo errores temporales al editar %j', patch => {
    const state = reduce(initial(), { type: 'change', patch });
    expect(state.draft).toMatchObject({ ...searches.exact19, ...patch });
    expect(state.errors.length).toBeGreaterThan(0);
    expect(state.errors.every(error => ['exactStartMinute', 'selectedDate'].includes(error.field))).toBe(true);
    expect(state.preferences).toBeNull();
  });
  it('resolver Hoy/Mañana y Ahora en el reducer; al salir de Ahora no arrastra su minuto', () => {
    let state = reduce(initial(), { type: 'change', patch: { dateMode: 'now' } });
    expect(state.draft).toMatchObject({ selectedDate: '2027-01-16', slot: null, exactStartMinute: null });
    state = reduce(state, { type: 'change', patch: { dateMode: 'tomorrow' } });
    expect(state.draft).toMatchObject({ selectedDate: '2027-01-17', slot: null, exactStartMinute: null });
    expect(state.errors).toEqual([]);
    state = reduce(state, { type: 'change', patch: { slot: 'night' } });
    expect(state.errors).toEqual([]);
  });
  it('tipo conserva todas las respuestas compatibles y revalida errores pendientes', () => {
    const state = reduce(initial(), { type: 'change', patch: { experienceKind: 'event' } });
    expect(state.draft).toEqual({ ...searches.exact19, experienceKind: 'event' });
    expect(state.errors).toEqual([]);
    const invalid = reduce(state, { type: 'change', patch: { slot: 'morning' } });
    expect(reduce(invalid, { type: 'change', patch: { experienceKind: 'all' } }).errors).toContainEqual({ field: 'exactStartMinute', code: 'invalid-time' });
  });
});
