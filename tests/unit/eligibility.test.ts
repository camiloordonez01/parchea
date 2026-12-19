import { describe, expect, it } from 'vitest';
import { evaluateEligibility } from '../../src/domain/eligibility';
import type { Experience, SearchPreferences } from '../../src/domain/model';
import { demoContext, experience, preferences } from '../fixtures/temporal-context';

const evaluate = (e: Partial<Experience> = {}, p: Partial<SearchPreferences> = {}) => evaluateEligibility(experience('CT03', e), preferences(p), demoContext);
describe('evaluateEligibility: conjunctive filters and costs', () => {
  it('does not invent a group age or reject general options when ages are omitted', () => {
    expect(evaluate({ minAge: 6 }, { company: 'familia', groupSize: 3, age: null })).toMatchObject({ eligible: true, unknownFields: expect.arrayContaining(['participantAges']) });
    expect(evaluate({ minAge: 18 }, { company: 'familia', groupSize: 3, age: null }).eligible).toBe(false);
    expect(evaluate({ minAge: 18 }, { company: 'solo', age: null }).eligible).toBe(true);
    expect(evaluate({ minAge: 21 }, { company: 'solo', age: null }).eligible).toBe(false);
    expect(evaluate({ minAge: 21 }, { company: 'solo', age: 25 }).eligible).toBe(true);
  });
  it('still needs separate collective consent for adult discovery when ages are omitted', () => {
    const option: Partial<Experience> = { minAge: 18, discoveryScope: 'coqueteo' };
    expect(evaluate(option, { company: 'amigos', groupSize: 3, age: null, intent: 'conocer_personas', adultChoice: null }).eligible).toBe(false);
    expect(evaluate(option, { company: 'amigos', groupSize: 3, age: null, intent: 'conocer_personas', adultChoice: { branch: 'coqueteo', everyoneAdultConfirmed: true } }).eligible).toBe(true);
  });
  it('returns a feasible interval and known zero cost for free activities', () => {
    expect(evaluate({}, { budget: 'free' })).toMatchObject({ eligible: true, proposedStart: '2027-01-16T18:00:00-05:00', proposedEnd: '2027-01-16T19:00:00-05:00', pricePerPerson: 0, groupTotal: 0 });
  });
  it.each([
    { companies: ['pareja'] }, { companies: null }, { groupMin: 2 }, { groupMax: 0 }, { groupMin: null }, { groupMax: null },
    { minAge: null }, { minAge: 19 }, { city: 'Pereira' }, { status: 'cancelled' }, { status: null }, { durationMinutes: null },
  ] satisfies Partial<Experience>[])('excludes incompatible or unknown essentials %j', patch => expect(evaluate(patch).eligible).toBe(false));
  it('does not use orientative audience as an age veto', () => {
    expect(evaluate({ audienceAgeBands: ['65_plus'] }).eligible).toBe(true);
  });
  it.each([['no-indicado', 18, true], ['no-indicado', 19, false], ['18_24', 21, false], ['25_34', 25, true], ['65_plus', 65, true], ['65_plus', 66, false]] as const)('uses known individual lower bound %s against %i', (age, minAge, expected) => {
    expect(evaluate({ minAge }, { age }).eligible).toBe(expected);
  });
  it.each([[12, 70, 18, false], [18, 18, 18, true], [18, 70, 21, false], [21, 70, 21, true]])('uses collective youngest %i, oldest %i against %i', (menor, mayor, minAge, expected) => {
    expect(evaluate({ minAge }, { company: 'familia', groupSize: 3, age: { menor, mayor } }).eligible).toBe(expected);
  });
  it('respects company size independently from age', () => {
    expect(evaluate({}, { company: 'pareja', groupSize: 2, age: { menor: 18, mayor: 30 } }).eligible).toBe(true);
    expect(evaluate({}, { company: 'pareja', groupSize: 3, age: { menor: 18, mayor: 30 } }).eligible).toBe(false);
    expect(evaluate({}, { groupSize: 2 }).eligible).toBe(false);
    expect(evaluate({}, { company: 'amigos', groupSize: 13, age: { menor: 18, mayor: 30 } }).eligible).toBe(false);
  });
  it.each([[0, 0, true], [0, 1, false], [null, null, false], [0, null, false], [null, 0, true]])('free uses max, not min: min=%s/max=%s', (priceMin, priceMax, expected) => {
    expect(evaluate({ priceMin, priceMax }, { budget: 'free' }).eligible).toBe(expected);
  });
  it.each([[20000, true], [20000.01, false], [null, false]])('compares known per-person max %s to cap', (priceMax, expected) => {
    expect(evaluate({ priceMax }, { budget: { cap: 20000 } }).eligible).toBe(expected);
  });
  it('admits unknown maximum only without cap and labels unknown costs', () => {
    expect(evaluate({ priceMax: null })).toMatchObject({ eligible: true, pricePerPerson: null, groupTotal: null, unknownFields: expect.arrayContaining(['priceMax']) });
  });
  it.each([{ currency: null }, { priceBasis: null }] satisfies Partial<Experience>[])('does not claim calculable costs with missing billing facts %j', patch => {
    expect(evaluate(patch).eligible).toBe(false);
  });
  it('compares group maximum to cap × people before any division or rounding', () => {
    const p = { company: 'amigos' as const, groupSize: 3, age: { menor: 18, mayor: 40 }, budget: { cap: 20000 as const } };
    expect(evaluate({ priceBasis: 'group', priceMax: 60000.01 }, p).eligible).toBe(false);
    expect(evaluate({ priceBasis: 'group', priceMax: 59999 }, p)).toMatchObject({ eligible: true, pricePerPerson: 59999 / 3, groupTotal: 59999 });
    expect(evaluate({ priceBasis: 'person', priceMax: 20000 }, p)).toMatchObject({ eligible: true, pricePerPerson: 20000, groupTotal: 60000 });
  });
  it('AC01 costs at most 60,000 per person / 120,000 total for an authorized couple', () => {
    const p = preferences({ company: 'pareja', groupSize: 2, age: { menor: 18, mayor: 40 }, intent: 'intimidad', adultChoice: { branch: 'intimidad', everyoneAdultConfirmed: true }, budget: { cap: 40000 } });
    expect(evaluateEligibility(experience('AC01'), p, demoContext).eligible).toBe(false);
    expect(evaluateEligibility(experience('AC01'), { ...p, budget: { cap: 70000 } }, demoContext)).toMatchObject({ eligible: true, pricePerPerson: 60000, groupTotal: 120000 });
  });
  it.each(['noAlcohol', 'stepFree', 'indoors'] as const)('requires explicitly true %s only when selected', condition => {
    for (const value of [true, false, null]) {
      expect(evaluate({ [condition]: value }, { requiredConditions: [condition] }).eligible).toBe(value === true);
      expect(evaluate({ [condition]: value }).eligible).toBe(true);
    }
  });
  it('applies duration, availability and kind before any affinity', () => {
    expect(evaluate({ durationMinutes: 120 }, { maxDurationMinutes: 60 }).eligible).toBe(false);
    expect(evaluate({}, { exactStartMinute: 1170 }).eligible).toBe(false);
    expect(evaluate({}, { experienceKind: 'event' }).eligible).toBe(false);
    expect(evaluate({}, { experienceKind: 'recurring' }).eligible).toBe(true);
  });
  it('returns every relevant failure with fields', () => {
    const result = evaluate({ minAge: 21, priceMax: 50000, noAlcohol: null, status: 'cancelled' }, { budget: { cap: 20000 }, requiredConditions: ['noAlcohol'] });
    expect(result.eligible).toBe(false);
    if (!result.eligible) {
      expect(result.reasons.map(r => r.code)).toEqual(expect.arrayContaining(['minimum-age', 'budget', 'required-condition', 'inactive']));
      expect(result.reasons.every(r => r.fields.length > 0)).toBe(true);
    }
  });
});

describe('evaluateEligibility: adult scopes and refinements', () => {
  const couple: Partial<SearchPreferences> = { company: 'pareja', groupSize: 2, age: { menor: 18, mayor: 40 }, intent: 'intimidad', adultChoice: { branch: 'intimidad', everyoneAdultConfirmed: true } };
  it('general scope remains available during an adult search', () => expect(evaluate({}, couple).eligible).toBe(true));
  it.each([
    { adultChoice: null }, { adultChoice: { branch: 'intimidad', everyoneAdultConfirmed: false } },
    { adultChoice: { branch: 'coqueteo', everyoneAdultConfirmed: true } }, { intent: 'romantico' },
    { intent: 'compartir' }, { organizerAdultConfirmed: false }, { age: { menor: 17, mayor: 40 } },
    { company: 'amigos' }, { groupSize: 3 },
  ] satisfies Partial<SearchPreferences>[])('denies intimacy without current compatible choice %j', patch => {
    expect(evaluate({ discoveryScope: 'intimidad' }, { ...couple, ...patch }).eligible).toBe(false);
  });
  it('entry confirmation, adulthood, romance and preferred interaction never authorize adult scope alone', () => {
    for (const intent of ['romantico', 'compartir', 'desconectarme'] as const) {
      expect(evaluate({ discoveryScope: 'intimidad' }, { ...couple, intent, adultChoice: null, preferredInteraction: 'activity' }).eligible).toBe(false);
      expect(evaluate({ discoveryScope: 'coqueteo' }, { intent, preferredInteraction: 'activity' }).eligible).toBe(false);
    }
  });
  it('flirting requires its own choice, admits solo and never inherits intimacy', () => {
    const e = experience('EV03');
    expect(evaluateEligibility(e, preferences({ intent: 'conocer_personas', adultChoice: { branch: 'coqueteo', everyoneAdultConfirmed: true } }), demoContext).eligible).toBe(true);
    expect(evaluateEligibility(e, preferences({ intent: 'conocer_personas', adultChoice: { branch: 'intimidad', everyoneAdultConfirmed: true } }), demoContext).eligible).toBe(false);
    expect(evaluateEligibility(e, preferences({ intent: 'conocer_personas', adultChoice: null }), demoContext).eligible).toBe(false);
    expect(evaluateEligibility(e, preferences({ intent: 'romantico', adultChoice: { branch: 'coqueteo', everyoneAdultConfirmed: true } }), demoContext).eligible).toBe(false);
  });
  it('denies all results without the adult organizer declaration', () => expect(evaluate({}, { organizerAdultConfirmed: false }).eligible).toBe(false));
  it('affinity refinements and explicit category exclusions never recover excluded candidates', () => {
    const rejected = experience('CT03', { priceMax: 70000, minAge: 30 });
    const p = preferences({ budget: { cap: 20000 } });
    for (const tweak of [{}, { preferredEnergy: 'high' }, { preferredInteraction: 'activity' }, { intent: 'romantico' }] satisfies Partial<SearchPreferences>[]) {
      expect(evaluateEligibility(rejected, { ...p, ...tweak }, demoContext).eligible).toBe(false);
    }
    expect(evaluateEligibility(experience(), preferences(), demoContext, ['paseo']).eligible).toBe(false);
  });
  it('does not mutate inputs or rely on randomness', () => {
    const e = experience(), p = preferences(); const before = structuredClone({ e, p, context: demoContext });
    expect(evaluateEligibility(e, p, demoContext)).toEqual(evaluateEligibility(e, p, demoContext));
    expect({ e, p, context: demoContext }).toEqual(before);
  });
});
