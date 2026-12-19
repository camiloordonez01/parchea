import generatedCatalog from '../../src/catalog/generated/catalog.json' with { type: 'json' };
import { demoContext } from '../../src/app/demo-context';
import { createEventFixtures, temporalContextFixtures, temporalSearchFixtures } from './events';
import type { CatalogSnapshot, Experience, SearchPreferences, TemporalContext } from '../../src/domain/model';

const base = generatedCatalog as CatalogSnapshot;
/** Browser-safe closed registry: no CSV parser, filesystem or arbitrary input. */
const find = (id: string) => structuredClone(base.experiences.find(item => item.id === id)!);
const option = (id: string, patch: Partial<Experience> = {}): Experience => ({ ...find('CT03'), id, title: `Opción ${id}`, ...patch });
export const catalogFixtures = {
  ...createEventFixtures(base),
  base,
  empty: { ...base, experiences: [], diagnostics: [] },
  'no-usable-rows': { ...base, experiences: [], diagnostics: [{ row: 2, id: null, field: 'id', code: 'missing-value' }] },
  comparison: { ...base, experiences: ['A', 'B', 'C', 'D', 'E'].map((id, index) => option(id, { category: index < 2 ? 'paseo' : `categoría ${id}` })) },
  conditions: { ...base, experiences: [
    option('YES', { noAlcohol: true, stepFree: true, indoors: true }),
    option('NO', { noAlcohol: false, stepFree: false, indoors: false }),
    option('UNKNOWN', { noAlcohol: null, stepFree: null, indoors: null, priceMin: null, priceMax: null }),
  ] },
  prices: { ...base, experiences: [option('PARTIAL', { priceMin: 0, priceMax: 1000 }), option('UNKNOWN', { priceMin: null, priceMax: null }), option('FREE')] },
  'group-price': { ...base, experiences: [find('AC01')] },
  'fractional-group': { ...base, experiences: [option('FRACTION', { priceBasis: 'group', priceMin: 120001, priceMax: 120001 })] },
  'minimum-age': { ...base, experiences: [find('CT16')] },
  'older-audience': { ...base, experiences: [option('PARTY', { minAge: 18, audienceAgeBands: ['18_24'] })] },
  event: { ...base, experiences: [option('EVENT', { kind: 'event', schedule: { kind: 'event', startsAt: '2027-01-16T19:00:00-05:00', endsAt: '2027-01-16T20:00:00-05:00' } })] },
} satisfies Record<string, CatalogSnapshot>;
const search: SearchPreferences = {
  organizerAdultConfirmed: true, company: 'solo', groupSize: 1, age: 'no-indicado', intent: 'desconectarme', adultChoice: null,
  dateMode: 'today', selectedDate: '2027-01-16', slot: 'night', exactStartMinute: 1140,
  maxDurationMinutes: 60, budget: 'unlimited', requiredConditions: [], experienceKind: 'all', preferredEnergy: null, preferredInteraction: null,
};
const couple: SearchPreferences = { ...search, company: 'pareja', groupSize: 2, age: { menor: 25, mayor: 34 }, intent: 'intimidad', adultChoice: { branch: 'intimidad', everyoneAdultConfirmed: true }, maxDurationMinutes: 120 };
const family: SearchPreferences = { ...search, company: 'familia', groupSize: 4, age: { menor: 0, mayor: 55 }, dateMode: 'tomorrow', selectedDate: '2027-01-17', slot: 'morning', exactStartMinute: 600, budget: 'free', intent: 'descubrir' };
export const searchFixtures = {
  ...temporalSearchFixtures,
  standard: search, variety: { ...search, intent: 'variety' }, free: { ...search, budget: 'free' },
  'adult-intimacy': { ...search, company: 'pareja', groupSize: 2, age: { menor: 25, mayor: 34 }, intent: 'intimidad', adultChoice: { branch: 'intimidad', everyoneAdultConfirmed: true }, exactStartMinute: null, maxDurationMinutes: 120 },
  'adult-flirt': { ...search, company: 'solo', groupSize: 1, age: '25_34', intent: 'conocer_personas', adultChoice: { branch: 'coqueteo', everyoneAdultConfirmed: true }, exactStartMinute: null, maxDurationMinutes: 120 },
  romantic: { ...search, intent: 'romantico', adultChoice: null },
  cap: { ...search, budget: { cap: 20000 } },
  'fraction-low': { ...search, company: 'amigos', groupSize: 3, age: { menor: 25, mayor: 34 }, budget: { cap: 40000 } },
  'fraction-high': { ...search, company: 'amigos', groupSize: 3, age: { menor: 25, mayor: 34 }, budget: { cap: 70000 } },
  'group-low': { ...couple, budget: { cap: 40000 } }, 'group-high': { ...couple, budget: { cap: 70000 } },
  'family-young': family, 'family-six': { ...family, age: { menor: 6, mayor: 55 } },
  older: { ...search, age: '50_64' }, invalid: { ...family, age: { menor: 55, mayor: 0 } },
  noAlcohol: { ...search, requiredConditions: ['noAlcohol'] }, stepFree: { ...search, requiredConditions: ['stepFree'] }, indoors: { ...search, requiredConditions: ['indoors'] },
} satisfies Record<string, SearchPreferences>;
export const contextFixtures = {
  ...temporalContextFixtures,
  demo: demoContext,
  seconds: { ...demoContext, referenceInstant: '2027-01-16T18:00:37-05:00' },
  'next-day': { ...demoContext, referenceInstant: '2027-01-17T09:00:00-05:00' },
} satisfies Record<string, TemporalContext>;
