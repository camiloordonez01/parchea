import { calculateAvailability } from './availability';
import type { CollectiveAge, EvaluateEligibility, FieldReason, SoloAge } from './model';

const minimumByBand: Record<SoloAge, number> = {
  '18_24': 18, '25_34': 25, '35_49': 35, '50_64': 50, '65_plus': 65, 'no-indicado': 18,
};

/** Hard filters are conjunctive; affinity is deliberately absent from this operation. */
export const evaluateEligibility: EvaluateEligibility = (experience, preferences, context, rejectedCategories = []) => {
  const reasons: FieldReason[] = [];
  const exclude = (code: string, ...fields: string[]) => { reasons.push({ code, fields }); };
  const { groupSize, company, age } = preferences;
  if (!preferences.organizerAdultConfirmed) exclude('organizer-not-confirmed', 'organizerAdultConfirmed');
  if (experience.city !== 'Cartago' || experience.dataMode !== 'illustrative') exclude('unsupported-catalog', 'city', 'dataMode');
  if (experience.status !== 'active') exclude('inactive', 'status');
  if (preferences.experienceKind !== 'all' && preferences.experienceKind !== experience.kind) exclude('experience-kind', 'experienceKind', 'kind');
  if (experience.companies === null || !experience.companies.includes(company)) exclude('company', 'company', 'companies');
  if (!Number.isInteger(groupSize) || groupSize < 1 || groupSize > 12
    || (company === 'solo' && groupSize !== 1) || (company === 'pareja' && groupSize !== 2)
    || ((company === 'amigos' || company === 'familia') && groupSize < 2)
    || experience.groupMin === null || experience.groupMax === null
    || groupSize < experience.groupMin || groupSize > experience.groupMax) exclude('group-size', 'groupSize', 'groupMin', 'groupMax');
  let minimumKnownAge: number | null = null;
  if (company === 'solo' && typeof age === 'number' && Number.isInteger(age)) minimumKnownAge = age;
  if (age === null && (company === 'solo' || preferences.adultChoice?.everyoneAdultConfirmed)) minimumKnownAge = 18;
  if (company === 'solo' && typeof age === 'string') minimumKnownAge = minimumByBand[age] ?? null;
  if (company !== 'solo' && typeof age === 'object' && age !== null) {
    const collective: CollectiveAge = age;
    if (Number.isInteger(collective.menor) && Number.isInteger(collective.mayor)
      && collective.menor >= 0 && collective.mayor >= 18 && collective.menor <= collective.mayor) minimumKnownAge = collective.menor;
  }
  if (experience.minAge === null || (minimumKnownAge !== null && minimumKnownAge < experience.minAge)
    || (minimumKnownAge === null && experience.minAge >= 18)) exclude('minimum-age', 'age', 'minAge');
  if (experience.discoveryScope !== 'general') {
    const choice = preferences.adultChoice;
    const branch = experience.discoveryScope;
    const intended = branch === 'intimidad' ? preferences.intent === 'intimidad' : preferences.intent === 'conocer_personas';
    if (choice === null || choice.branch !== branch || !choice.everyoneAdultConfirmed || !intended
      || !preferences.organizerAdultConfirmed || minimumKnownAge === null || minimumKnownAge < 18
      || (branch === 'intimidad' && (company !== 'pareja' || groupSize !== 2))) {
      exclude('adult-authorization', 'adultChoice', 'intent', 'company', 'groupSize', 'age', 'organizerAdultConfirmed');
    }
  }
  if (rejectedCategories.includes(experience.category)) exclude('rejected-category', 'category');
  for (const condition of preferences.requiredConditions) {
    if (experience[condition] !== true) exclude('required-condition', 'requiredConditions', condition);
  }
  const max = experience.priceMax;
  const calculable = experience.currency === 'COP' && (experience.priceBasis === 'person' || experience.priceBasis === 'group');
  if (!calculable) exclude('unknown-billing', 'currency', 'priceBasis');
  if (preferences.budget === 'free') {
    if (max !== 0) exclude('budget', 'budget', 'priceMax');
  } else if (preferences.budget !== 'unlimited') {
    const totalCap = experience.priceBasis === 'group' ? preferences.budget.cap * groupSize : preferences.budget.cap;
    if (max === null || max > totalCap) exclude('budget', 'budget', 'priceMax', 'priceBasis', 'groupSize');
  }
  const availability = calculateAvailability(experience, preferences, context);
  if (!availability.available) reasons.push(...availability.reasons);
  if (reasons.length || !availability.available) {
    const unique = reasons.filter((reason, index) => reasons.findIndex(r => r.code === reason.code && r.fields.join() === reason.fields.join()) === index);
    return { eligible: false, reasons: unique };
  }
  const pricePerPerson = max === null ? null : experience.priceBasis === 'group' ? max / groupSize : max;
  const groupTotal = max === null ? null : experience.priceBasis === 'group' ? max : max * groupSize;
  const unknownFields = Object.entries(experience).filter(([, value]) => value === null).map(([field]) => field);
  if (age === null) unknownFields.push('participantAges');
  return {
    eligible: true, proposedStart: availability.proposedStart, proposedEnd: availability.proposedEnd,
    pricePerPerson, groupTotal, unknownFields,
  };
};
