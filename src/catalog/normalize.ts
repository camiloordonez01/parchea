import type { AgeBand, CatalogMetadata, CatalogSnapshot, Company, Diagnostic, DiscoveryScope, Energy, Experience, Interaction, Intent } from '../domain/model';
import { parseInstant } from '../domain/temporal.ts';

const companies: Company[] = ['solo', 'pareja', 'amigos', 'familia'];
const intents: Intent[] = ['desconectarme', 'comer', 'divertirme', 'descubrir', 'aprender', 'compartir', 'romantico', 'intimidad', 'conocer_personas'];
const bands: AgeBand[] = ['18_24', '25_34', '35_49', '50_64', '65_plus'];

/** Semantic validation is shared by preparation and tests; this module performs no IO. */
export function normalizeCatalog(rows: readonly unknown[], metadata: CatalogMetadata): CatalogSnapshot {
  const diagnostics: Diagnostic[] = [];
  const ids = new Map<string, number>();
  const record = (value: unknown): Record<string, unknown> => value !== null && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
  const text = (value: unknown): string | null => typeof value === 'string' && value.trim() !== '' ? value.trim() : null;
  for (const row of rows) {
    const id = text(record(row).id);
    if (id !== null) ids.set(id, (ids.get(id) ?? 0) + 1);
  }
  const experiences: Experience[] = [];
  rows.forEach((input, index) => {
    const raw = record(input); const id = text(raw.id); const before = diagnostics.length;
    const fail = (field: string, code = 'invalid-value') => { diagnostics.push({ row: index + 2, id, field, code }); };
    const value = (field: string): string | null => {
      const v = raw[field];
      if (v === undefined || v === null || v === '') return null;
      if (typeof v !== 'string') { fail(field); return null; }
      return text(v);
    };
    const required = (field: string): string => { const v = value(field); if (v === null) fail(field, 'missing-value'); return v ?? ''; };
    const one = <T extends string>(field: string, allowed: readonly T[], requiredValue = false): T | null => {
      const v = value(field);
      if (v === null) { if (requiredValue) fail(field, 'missing-value'); return null; }
      if (!allowed.includes(v as T)) { fail(field); return null; }
      return v as T;
    };
    const list = <T extends string>(field: string, allowed: readonly T[]): T[] | null => {
      const v = value(field); if (v === null) return null;
      const parts = v.split('|').map(s => s.trim());
      if (parts.some(p => !allowed.includes(p as T))) { fail(field); return null; }
      return [...new Set(parts)] as T[];
    };
    const number = (field: string, integer = false, positive = false): number | null => {
      const v = value(field); if (v === null) return null;
      const n = Number(v);
      if (!/^\d+(?:\.\d+)?$/.test(v) || !Number.isFinite(n) || n < 0 || (integer && !Number.isInteger(n)) || (positive && n === 0)) { fail(field); return null; }
      return n;
    };
    const boolean = (field: string): boolean | null => {
      const v = value(field); if (v === null) return null;
      if (v !== 'true' && v !== 'false') { fail(field); return null; }
      return v === 'true';
    };
    const minute = (field: string, closing = false): number | null => {
      const v = value(field); if (v === null) return null;
      if (closing && v === '24:00') return 1440;
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(v)) { fail(field); return null; }
      return Number(v.slice(0, 2)) * 60 + Number(v.slice(3));
    };
    const instant = (field: string): string | null => {
      const v = value(field); if (v === null) return null;
      if (parseInstant(v) === null) { fail(field); return null; }
      return v;
    };
    required('id');
    if (id !== null && (ids.get(id) ?? 0) > 1) fail('id', 'duplicate-id');
    const title = required('title'), description = required('description'), category = required('category');
    const city = one('city', ['Cartago'], true) ?? '';
    const dataMode = one('data_mode', ['illustrative'], true) ?? 'illustrative';
    const locationLabel = required('location_label');
    const admittedCompanies = value('companies') === 'all' ? [...companies] : list('companies', companies);
    const groupMin = number('group_min', true, true), groupMax = number('group_max', true, true), minAge = number('min_age', true);
    if (groupMin !== null && groupMax !== null && groupMin > groupMax) fail('group_max', 'inverted-range');
    const primaryIntent = one('primary_intent', intents), secondaryIntents = list('secondary_intents', intents);
    const energy = one<Energy>('energy', ['low', 'medium', 'high']);
    const interaction = one<Interaction>('interaction', ['independent', 'group', 'activity']);
    const durationMinutes = number('duration_minutes', true, true);
    const priceMin = number('price_min'), priceMax = number('price_max');
    if (priceMin !== null && priceMax !== null && priceMin > priceMax) fail('price_max', 'inverted-range');
    const currency = one('currency', ['COP']), priceBasis = one('price_basis', ['person', 'group']);
    const noAlcohol = boolean('no_alcohol_in_activity'), stepFree = boolean('step_free_access'), indoors = boolean('indoors');
    const kind = one('kind', ['recurring', 'event'], true) ?? 'recurring';
    const days = value('days');
    let weekdays: number[] | null = null;
    if (days === 'daily') weekdays = [1, 2, 3, 4, 5, 6, 7];
    else if (days !== null) {
      if (!/^[1-7](\|[1-7])*$/.test(days)) fail('days');
      else weekdays = [...new Set(days.split('|').map(Number))];
    }
    const opensMinute = minute('opens'), closesMinute = minute('closes', true);
    const startsAt = instant('event_start'), endsAt = instant('event_end');
    if (opensMinute !== null && closesMinute !== null && opensMinute >= closesMinute) fail('closes', 'inverted-interval');
    if (kind === 'recurring') {
      if (startsAt !== null) fail('event_start', 'contradictory-schedule');
      if (endsAt !== null) fail('event_end', 'contradictory-schedule');
    } else {
      for (const field of ['days', 'opens', 'closes']) if (value(field) !== null) fail(field, 'contradictory-schedule');
      if (startsAt !== null && endsAt !== null) {
        const start = Date.parse(startsAt), end = Date.parse(endsAt);
        const localDate = new Date(start - 300 * 60000).toISOString().slice(0, 10);
        const midnight = Date.parse(`${localDate}T00:00:00-05:00`) + 86400000;
        if (end <= start || end > midnight) fail('event_end', 'incoherent-interval');
        if (durationMinutes !== null && end - start !== durationMinutes * 60000) fail('duration_minutes', 'contradictory-duration');
      }
    }
    const audienceAgeBands = list('audience_age_bands', bands);
    const discoveryScope = one<DiscoveryScope>('discovery_scope', ['general', 'intimidad', 'coqueteo'], true) ?? 'general';
    const status = one('status', ['active', 'cancelled']);
    if (diagnostics.length === before) experiences.push({
      id: id!, title, description, category, city, locationLabel, dataMode, companies: admittedCompanies,
      groupMin, groupMax, minAge, primaryIntent, secondaryIntents, energy, interaction, durationMinutes,
      priceMin, priceMax, currency, priceBasis, noAlcohol, stepFree, indoors, kind,
      schedule: kind === 'recurring' ? { kind, weekdays, opensMinute, closesMinute } : { kind, startsAt, endsAt },
      audienceAgeBands, discoveryScope, status,
    });
  });
  return { ...metadata, experiences, diagnostics };
}
