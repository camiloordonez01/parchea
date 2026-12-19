import { describe, expect, it } from 'vitest';
import { normalizeCatalog } from '../../src/catalog/normalize';
import { catalogMetadata, catalogRows, parseCatalogCSV, rawExperience } from '../fixtures/catalog';

const normalize = (rows: unknown[]) => normalizeCatalog(rows, catalogMetadata);
describe('normalizeCatalog', () => {
  it('imports the sole CSV source: 22 unique IDs, 19 recurring (18 general, one intimate), three events', () => {
    const snapshot = normalize(catalogRows);
    expect(snapshot.diagnostics).toEqual([]);
    expect(snapshot).toMatchObject(catalogMetadata);
    expect(snapshot.experiences).toHaveLength(22);
    expect(new Set(snapshot.experiences.map(e => e.id)).size).toBe(22);
    expect(snapshot.experiences.filter(e => e.kind === 'recurring')).toHaveLength(19);
    expect(snapshot.experiences.filter(e => e.kind === 'recurring' && e.discoveryScope === 'general')).toHaveLength(18);
    expect(snapshot.experiences.filter(e => e.discoveryScope === 'intimidad')).toHaveLength(1);
    expect(snapshot.experiences.filter(e => e.discoveryScope === 'coqueteo')).toHaveLength(1);
    expect(snapshot.experiences.filter(e => e.kind === 'event')).toHaveLength(3);
  });
  it('parses CSV quoting, commas, lists and empty values', () => {
    const rows = parseCatalogCSV('id,title,companies,min_age\nX,"Café, con ""charla""",solo|amigos,\n');
    expect(rows[0]).toEqual({ id: 'X', title: 'Café, con "charla"', companies: 'solo|amigos', min_age: '' });
    const e = normalize([rawExperience(rows[0])]).experiences[0]!;
    expect(e.title).toBe('Café, con "charla"');
    expect(e.companies).toEqual(['solo', 'amigos']);
    expect(e.minAge).toBeNull();
  });
  it('preserves unknowns, known false and known zero distinctly', () => {
    const e = normalize([rawExperience({ group_min: '', min_age: '', price_min: '0', price_max: '', no_alcohol_in_activity: '', step_free_access: 'false', indoors: 'true', days: '', opens: '', status: '' })]).experiences[0]!;
    expect(e).toMatchObject({ groupMin: null, minAge: null, priceMin: 0, priceMax: null, noAlcohol: null, stepFree: false, indoors: true, status: null });
    expect(e.schedule).toMatchObject({ weekdays: null, opensMinute: null });
  });
  it('expands all/daily and retains orientative age bands', () => {
    const e = normalize([rawExperience({ audience_age_bands: '18_24|65_plus' })]).experiences[0]!;
    expect(e.companies).toEqual(['solo', 'pareja', 'amigos', 'familia']);
    expect(e.schedule).toMatchObject({ weekdays: [1, 2, 3, 4, 5, 6, 7] });
    expect(e.audienceAgeBands).toEqual(['18_24', '65_plus']);
  });
  it.each([
    ['title', ''], ['city', 'Pereira'], ['data_mode', 'real'], ['kind', 'other'], ['companies', 'unknown'],
    ['energy', 'wild'], ['status', 'pending'], ['no_alcohol_in_activity', 'yes'], ['discovery_scope', 'unknown'],
    ['group_min', '-1'], ['group_max', 'Infinity'], ['min_age', '1.5'], ['duration_minutes', '0'],
    ['duration_minutes', '-10'], ['price_max', '1'], ['days', '0|8'], ['opens', '25:00'], ['closes', '08:00'],
    ['price_min', 'NaN'], ['price_basis', 'unknown'], ['currency', 'USD'], ['event_start', '2027-01-16T20:00:00-05:00'],
  ])('diagnoses and excludes invalid %s=%s', (field, value) => {
    const result = normalize([rawExperience({ [field]: value })]);
    expect(result.experiences).toEqual([]);
    expect(result.diagnostics).toEqual(expect.arrayContaining([expect.objectContaining({ row: 2, id: 'CT01', field })]));
  });
  it('excludes every ambiguous occurrence of a duplicate ID', () => {
    const result = normalize([rawExperience(), rawExperience()]);
    expect(result.experiences).toHaveLength(0);
    expect(result.diagnostics.filter(d => d.code === 'duplicate-id')).toHaveLength(2);
  });
  it.each([
    { event_end: '2027-01-16T19:00:00-05:00' },
    { event_start: '2027-01-16T20:00:00' },
    { event_start: '2027-02-30T20:00:00-05:00' },
    { event_end: '2027-01-17T00:01:00-05:00' },
    { duration_minutes: '60' }, { opens: '10:00' },
  ])('rejects incoherent event data %j', patch => {
    const event = catalogRows.find(row => row.id === 'EV01')!;
    const result = normalize([{ ...event, ...patch }]);
    expect(result.experiences).toHaveLength(0);
    expect(result.diagnostics.length).toBeGreaterThan(0);
  });
  it('keeps incomplete essential schedules unknown rather than assuming open', () => {
    const event = catalogRows.find(row => row.id === 'EV01')!;
    const result = normalize([{ ...event, event_end: '' }]);
    expect(result.diagnostics).toEqual([]);
    expect(result.experiences[0]!.schedule).toMatchObject({ endsAt: null });
  });
  it('accepts equivalent explicit event offsets using the local Cartago date for midnight', () => {
    const event = catalogRows.find(row => row.id === 'EV01')!;
    const result = normalize([{ ...event, event_start: '2027-01-17T04:00:00Z', event_end: '2027-01-17T05:00:00Z', duration_minutes: '60' }]);
    expect(result.diagnostics).toEqual([]);
    expect(result.experiences).toHaveLength(1);
  });
  it('distinguishes an empty catalog from rejected input, without mutating rows', () => {
    const rows = [rawExperience()]; const before = structuredClone(rows);
    expect(normalize([])).toMatchObject({ experiences: [], diagnostics: [] });
    expect(normalize([null]).diagnostics).not.toHaveLength(0);
    expect(normalize(rows)).toEqual(normalize(rows));
    expect(rows).toEqual(before);
  });
});
