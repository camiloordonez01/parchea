import type { AgeBand, Experience, SearchPreferences } from './model';

function audienceMatches(e: Experience, p: SearchPreferences): boolean {
  const age = p.age;
  const band: AgeBand | null = typeof age === 'number' ? age < 18 ? null : age < 25 ? '18_24' : age < 35 ? '25_34' : age < 50 ? '35_49' : age < 65 ? '50_64' : '65_plus'
    : typeof age === 'string' && age !== 'no-indicado' ? age : null;
  return band !== null && (e.audienceAgeBands?.includes(band) ?? false);
}

export function affinityCode(e: Experience, p: SearchPreferences): string | null {
  if (p.intent !== 'variety' && e.primaryIntent === p.intent) return 'primary-intent';
  if (p.intent !== 'variety' && e.secondaryIntents?.some(i => i === p.intent)) return 'secondary-intent';
  if (p.preferredEnergy !== null && e.energy === p.preferredEnergy) return 'energy';
  if (p.preferredInteraction !== null && e.interaction === p.preferredInteraction) return 'interaction';
  if (audienceMatches(e, p)) return 'audience';
  return null;
}
export function scoreExperience(e: Experience, p: SearchPreferences): number {
  return (p.intent !== 'variety' && e.primaryIntent === p.intent ? 100 : p.intent !== 'variety' && e.secondaryIntents?.some(i => i === p.intent) ? 60 : 0)
    + (p.preferredEnergy !== null && e.energy === p.preferredEnergy ? 20 : 0)
    + (p.preferredInteraction !== null && e.interaction === p.preferredInteraction ? 10 : 0)
    + (audienceMatches(e, p) ? 5 : 0);
}
/** Only callers that have already applied eligibility may supply candidates. */
export function rankEligible(candidates: readonly Experience[], preferences: SearchPreferences): Experience[] {
  const ordered = [...candidates].sort((a, b) => scoreExperience(b, preferences) - scoreExperience(a, preferences) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  if (preferences.intent !== 'variety') return ordered;
  const selected: Experience[] = [], categories = new Set<string>();
  for (const item of ordered) if (!categories.has(item.category) && selected.length < 3) { selected.push(item); categories.add(item.category); }
  return [...selected, ...ordered.filter(e => !selected.includes(e))];
}
