import type { Eligibility, Experience, Reason, Recommend, Recommendation } from './model';
import { validatePreferences } from './validate-preferences';
import { evaluateEligibility } from './eligibility';
import { affinityCode, rankEligible } from './ranking';

export const recommend: Recommend = (snapshot, draft, context, rejectedCategories = [], seenIds = []) => {
  const validation = validatePreferences(draft, context);
  if (!validation.valid) return { status: 'invalid-input', errors: validation.errors };
  if (snapshot.experiences.length === 0) return { status: 'empty-catalog', diagnostics: snapshot.diagnostics };
  const preferences = validation.preferences;
  const evaluated = snapshot.experiences.map(experience => ({ experience, result: evaluateEligibility(experience, preferences, context, rejectedCategories) }));
  const eligible = evaluated.filter((item): item is { experience: Experience; result: Extract<Eligibility, { eligible: true }> } => item.result.eligible);
  if (!eligible.length) {
    const reasons = evaluated.flatMap(item => item.result.eligible ? [] : item.result.reasons);
    return { status: 'no-matches', reasons: reasons.filter((reason, i) => reasons.findIndex(r => r.code === reason.code && r.fields.join() === reason.fields.join()) === i), proposals: [] };
  }
  // Vistos pertenecen a la combinación normalizada que entrega el reducer; usar un
  // conjunto evita repetir una opción aunque el navegador reporte el mismo ID más de una vez.
  const seen = new Set(seenIds);
  const unseen = eligible.filter(item => !seen.has(item.experience.id));
  if (!unseen.length) return { status: 'exhausted', proposals: [{ fields: [], code: 'review-previous-options' }] };
  const ordered = rankEligible(unseen.map(item => item.experience), preferences);
  const recommendations: Recommendation[] = ordered.slice(0, 3).map(experience => {
    const result = unseen.find(item => item.experience.id === experience.id)!.result;
    const affinity = affinityCode(experience, preferences);
    const facts: Reason['facts'] = affinity === 'primary-intent' || affinity === 'secondary-intent' ? { intent: preferences.intent }
      : affinity === 'energy' ? { energy: preferences.preferredEnergy } : affinity === 'interaction' ? { interaction: preferences.preferredInteraction }
      : affinity === 'audience' ? { ageBand: String(preferences.age) } : { text: 'Otra opción compatible con tus condiciones' };
    const usablePrice = experience.currency === 'COP' && (experience.priceBasis === 'person' || experience.priceBasis === 'group');
    const minimum = usablePrice ? experience.priceMin : null;
    return {
      experienceId: experience.id, proposedStart: result.proposedStart, proposedEnd: result.proposedEnd,
      pricePerPerson: result.pricePerPerson, groupTotal: result.groupTotal,
      pricePerPersonMin: minimum === null ? null : experience.priceBasis === 'group' ? minimum / preferences.groupSize : minimum,
      groupTotalMin: minimum === null ? null : experience.priceBasis === 'group' ? minimum : minimum * preferences.groupSize,
      unknownFields: [...result.unknownFields], illustrative: true,
      reasons: [{ code: affinity ?? 'compatible', facts }, { code: 'duration-fits', facts: { durationMinutes: experience.durationMinutes, maxDurationMinutes: preferences.maxDurationMinutes } }],
    };
  });
  return { status: 'results', recommendations, hasMore: unseen.length > recommendations.length };
};
