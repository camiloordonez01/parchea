import type { Experience, SearchPreferences, TemporalContext } from '../../src/domain/model';
import { normalizeCatalog } from '../../src/catalog/normalize';
import { catalogMetadata, catalogRows } from './catalog';

export const demoContext: TemporalContext = {
  referenceInstant: '2027-01-16T18:00:00-05:00', timeZone: 'America/Bogota', offsetMinutes: -300, mode: 'demo',
};
export const catalog = normalizeCatalog(catalogRows, catalogMetadata);
export const experience = (id = 'CT03', patch: Partial<Experience> = {}): Experience => {
  const found = catalog.experiences.find(e => e.id === id);
  if (!found) throw new Error(`Fixture desconocido: ${id}`);
  return { ...structuredClone(found), ...patch };
};
export const preferences = (patch: Partial<SearchPreferences> = {}): SearchPreferences => ({
  organizerAdultConfirmed: true, company: 'solo', groupSize: 1, age: 'no-indicado', intent: 'desconectarme', adultChoice: null,
  dateMode: 'today', selectedDate: '2027-01-16', slot: 'night', exactStartMinute: null,
  maxDurationMinutes: 180, budget: 'unlimited', requiredConditions: [], experienceKind: 'all',
  preferredEnergy: null, preferredInteraction: null, ...patch,
});
export const contextAt = (referenceInstant: string): TemporalContext => ({ ...demoContext, referenceInstant });
