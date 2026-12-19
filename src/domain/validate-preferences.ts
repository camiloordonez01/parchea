import type { FieldError, PreferenceDraft, SearchPreferences, TemporalContext, ValidatePreferences } from './model';
import { parseInstant } from './temporal';

export const ageMinimum = { '18_24': 18, '25_34': 25, '35_49': 35, '50_64': 50, '65_plus': 65, 'no-indicado': 18 } as const;
export const slotBounds = { morning: [360, 720], afternoon: [720, 1080], night: [1080, 1440] } as const;
export const conditions = ['noAlcohol', 'stepFree', 'indoors'] as const;
const intents = ['desconectarme', 'comer', 'divertirme', 'descubrir', 'aprender', 'compartir', 'romantico', 'intimidad', 'conocer_personas', 'variety'];
const includes = (values: readonly unknown[], value: unknown) => values.includes(value);

export function demoDates(context: TemporalContext) {
  const instant = parseInstant(context.referenceInstant);
  if (instant === null || context.timeZone !== 'America/Bogota' || context.offsetMinutes !== -300) return null;
  const local = new Date(instant + context.offsetMinutes * 60000);
  const day = (offset: number) => new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() + offset)).toISOString().slice(0, 10);
  return { today: day(0), tomorrow: day(1), last: day(7), minute: local.getUTCHours() * 60 + local.getUTCMinutes() };
}

/** A draft is either normalized in full or rejected; no partially executable search. */
export const validatePreferences: ValidatePreferences = (draft, context) => {
  const errors: FieldError[] = [];
  const fail = (field: string, code: string) => { errors.push({ field, code }); };
  const dates = demoDates(context);
  if (!dates) fail('context', 'invalid-context');
  if (draft.organizerAdultConfirmed !== true) fail('organizerAdultConfirmed', 'adult-entry-required');
  if (!includes(['solo', 'pareja', 'amigos', 'familia'], draft.company)) fail('company', 'required-company');
  const groupSize = draft.company === 'solo' ? 1 : draft.company === 'pareja' ? 2 : draft.groupSize;
  if (!Number.isInteger(groupSize) || groupSize! < 1 || groupSize! > 12 || (draft.company !== 'solo' && groupSize! < 2)) fail('groupSize', 'invalid-group-size');
  const age = draft.age ?? null;
  let minAge: number | null = null;
  if (age !== null && draft.company === 'solo') {
    if (typeof age === 'number' && Number.isInteger(age) && age >= 18 && age <= 120) minAge = age;
    else if (typeof age === 'string' && Object.hasOwn(ageMinimum, age)) minAge = ageMinimum[age];
    else fail('age', 'required-solo-age');
  } else if (age !== null) {
    if (!age || typeof age !== 'object' || !Number.isInteger(age.menor) || !Number.isInteger(age.mayor)
      || age.menor! < 0 || age.menor! > age.mayor! || age.mayor! < 18 || age.mayor! > 120) fail('age', 'invalid-collective-age');
    else minAge = age.menor!;
  }
  let intent: PreferenceDraft['intent'] = draft.intent ?? 'variety';
  let preferredEnergy = draft.preferredEnergy ?? null;
  if (intent === 'unsure') {
    const rescue = { rest: 'desconectarme', activate: 'divertirme', new: 'descubrir', variety: 'variety' } as const;
    intent = draft.rescue && Object.hasOwn(rescue, draft.rescue) ? rescue[draft.rescue] : 'variety';
    if (draft.rescue === 'activate') preferredEnergy = 'high';
  }
  let adultChoice = draft.adultChoice ?? null;
  if (intent === 'adult' || intent === 'intimidad' || intent === 'conocer_personas') {
    if (!adultChoice || !includes(['intimidad', 'coqueteo'], adultChoice.branch) || adultChoice.everyoneAdultConfirmed !== true
      || (minAge !== null && minAge < 18) || (adultChoice.branch === 'intimidad' && (draft.company !== 'pareja' || groupSize !== 2))
      || (intent === 'intimidad' && adultChoice.branch !== 'intimidad') || (intent === 'conocer_personas' && adultChoice.branch !== 'coqueteo')) {
      fail('adultChoice', 'adult-choice-required');
    } else intent = adultChoice.branch === 'intimidad' ? 'intimidad' : 'conocer_personas';
  } else adultChoice = null;
  if (!includes(intents, intent)) fail('intent', 'required-intent');
  const dateMode = draft.dateMode ?? 'any';
  if (!includes(['any', 'today', 'tomorrow', 'pick', 'now'], dateMode)) fail('dateMode', 'required-date-mode');
  const flexible = dateMode === 'any';
  const now = dateMode === 'now';
  const selectedDate = flexible ? null : now && dates ? dates.today : draft.selectedDate;
  const dateMs = typeof selectedDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(selectedDate) ? Date.parse(`${selectedDate}T00:00:00Z`) : NaN;
  if (!flexible && (!dates || !Number.isFinite(dateMs) || new Date(dateMs).toISOString().slice(0, 10) !== selectedDate
    || selectedDate! < dates.today || selectedDate! > dates.last || (draft.dateMode === 'today' && selectedDate !== dates.today)
    || (dateMode === 'tomorrow' && selectedDate !== dates.tomorrow))) fail('selectedDate', 'date-out-of-window');
  const slot = now || flexible ? null : draft.slot ?? null;
  if (slot !== null && !includes(Object.keys(slotBounds), slot)) fail('slot', 'required-slot');
  const exactStartMinute = flexible ? null : now && dates ? dates.minute : draft.exactStartMinute ?? null;
  if (!now && exactStartMinute !== null) {
    const bounds = slot ? slotBounds[slot] : [0, 1440];
    if (!Number.isInteger(exactStartMinute) || exactStartMinute < bounds[0]! || exactStartMinute >= bounds[1]!
      || (dates && selectedDate === dates.today && Date.parse(`${selectedDate}T00:00:00-05:00`) + exactStartMinute * 60000 < parseInstant(context.referenceInstant)!)) fail('exactStartMinute', 'invalid-time');
  }
  if (draft.maxDurationMinutes != null && !includes([60, 120, 180], draft.maxDurationMinutes)) fail('maxDurationMinutes', 'required-duration');
  const budget = draft.budget ?? 'unlimited';
  if (budget !== 'free' && budget !== 'unlimited' && (!budget || typeof budget !== 'object' || !includes([20000, 40000, 70000], budget.cap))) fail('budget', 'invalid-budget');
  const requiredConditions = draft.requiredConditions ?? [];
  if (!Array.isArray(requiredConditions) || !requiredConditions.every(c => includes(conditions, c))) fail('requiredConditions', 'invalid-conditions');
  const experienceKind = draft.experienceKind ?? 'all';
  if (!includes(['all', 'recurring', 'event'], experienceKind)) fail('experienceKind', 'invalid-kind');
  if (!includes([null, 'low', 'medium', 'high'], preferredEnergy)) fail('preferredEnergy', 'invalid-energy');
  const preferredInteraction = draft.preferredInteraction ?? null;
  if (!includes([null, 'independent', 'activity'], preferredInteraction)) fail('preferredInteraction', 'invalid-interaction');
  if (errors.length) return { valid: false, errors };
  return { valid: true, preferences: {
    organizerAdultConfirmed: true, company: draft.company!, groupSize: groupSize!, age: age as SearchPreferences['age'],
    intent: intent as SearchPreferences['intent'], adultChoice, dateMode, selectedDate: selectedDate ?? null, slot,
    exactStartMinute, maxDurationMinutes: draft.maxDurationMinutes ?? null, budget,
    requiredConditions: conditions.filter(c => requiredConditions.includes(c)), experienceKind, preferredEnergy, preferredInteraction,
  } };
};

export function hasAdultAccess(draft: PreferenceDraft): boolean {
  const min = typeof draft.age === 'number' ? draft.age : typeof draft.age === 'string' ? ageMinimum[draft.age] : draft.age?.menor;
  return (min == null ? draft.adultChoice?.everyoneAdultConfirmed === true : min >= 18)
    && (draft.adultChoice?.branch !== 'intimidad' || (draft.company === 'pareja' && draft.groupSize === 2));
}
