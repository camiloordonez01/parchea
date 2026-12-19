import { describe, expect, it } from 'vitest';
import { recommend } from '../../src/domain/recommend';
import { evaluateEligibility } from '../../src/domain/eligibility';
import { catalog, demoContext, experience, preferences } from '../fixtures/temporal-context';
import type { Condition, Experience } from '../../src/domain/model';

const snapshot = (items: Experience[]) => ({ ...catalog, experiences: items });
const run = (items: Experience[], patch = {}) => recommend(snapshot(items), preferences(patch), demoContext);
describe('recommend · HU1', () => {
  it('validates before catalog and distinguishes empty/diagnostic/no matches', () => {
    expect(recommend(snapshot([]), {}, demoContext).status).toBe('invalid-input');
    expect(run([])).toMatchObject({ status: 'empty-catalog', diagnostics: [] });
    expect(recommend({ ...snapshot([]), diagnostics: [{ row: 2, id: null, field: 'id', code: 'missing-value' }] }, preferences(), demoContext)).toMatchObject({ status: 'empty-catalog', diagnostics: [{ code: 'missing-value' }] });
    expect(run([experience('CT03', { status: 'cancelled' })])).toMatchObject({ status: 'no-matches', reasons: expect.any(Array) });
  });
  it.each([1, 2, 5])('returns up to three distinct eligible recommendations from %i', count => {
    const items = Array.from({ length: count }, (_, i) => experience('CT03', { id: `E${i}` }));
    const outcome = run(items);
    expect(outcome.status).toBe('results');
    if (outcome.status !== 'results') return;
    expect(outcome.recommendations).toHaveLength(Math.min(3, count));
    expect(new Set(outcome.recommendations.map(r => r.experienceId)).size).toBe(outcome.recommendations.length);
    expect(outcome.hasMore).toBe(count > 3);
    for (const recommendation of outcome.recommendations) {
      expect(evaluateEligibility(items.find(e => e.id === recommendation.experienceId)!, preferences(), demoContext)).toMatchObject({ eligible: true, proposedStart: recommendation.proposedStart, proposedEnd: recommendation.proposedEnd });
      expect(recommendation.illustrative).toBe(true);
    }
    expect(run([...items].reverse())).toEqual(outcome);
  });
  it('excludes unknown constrained facts, preserves unknowns with unlimited budget and uses neutral reasons', () => {
    const item = experience('CT03', { priceMax: null, primaryIntent: null, secondaryIntents: null });
    const result = run([item]);
    expect(result).toMatchObject({ status: 'results', recommendations: [{ pricePerPerson: null, unknownFields: expect.arrayContaining(['priceMax']), reasons: [{ code: 'compatible', facts: { text: 'Otra opción compatible con tus condiciones' } }, expect.anything()] }] });
    expect(run([item], { budget: 'free' }).status).toBe('no-matches');
  });
  it('compares undivided group cost, supports free and applies each selected condition', () => {
    const group = experience('CT03', { companies: ['amigos'], priceBasis: 'group', priceMin: 10000, priceMax: 59999, groupMax: 12 });
    const patch = { company: 'amigos', groupSize: 3, age: { menor: 20, mayor: 30 }, budget: { cap: 20000 } };
    expect(run([group], patch)).toMatchObject({ status: 'results', recommendations: [{ pricePerPerson: 59999 / 3, groupTotal: 59999, pricePerPersonMin: 10000 / 3 }] });
    expect(run([{ ...group, priceMax: 60001 }], patch).status).toBe('no-matches');
    expect(run([experience()], { budget: 'free' }).status).toBe('results');
    for (const field of ['noAlcohol', 'stepFree', 'indoors'] as Condition[]) {
      for (const value of [true, false, null]) expect(run([experience('CT03', { [field]: value })], { requiredConditions: [field] }).status).toBe(value === true ? 'results' : 'no-matches');
    }
  });
  it('applies explicit exclusions and seen IDs after eligibility', () => {
    const item = experience();
    expect(recommend(snapshot([item]), preferences(), demoContext, [], [item.id]).status).toBe('exhausted');
    expect(recommend(snapshot([item]), preferences(), demoContext, [item.category]).status).toBe('no-matches');
  });
});
