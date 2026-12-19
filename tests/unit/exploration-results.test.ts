import { describe, expect, it } from 'vitest';
import { createSession, criteriaKey, explorationReducer } from '../../src/app/exploration-reducer';
import { recommend } from '../../src/domain/recommend';
import { catalogFixtures, contextFixtures, searchFixtures } from '../fixtures/scenarios';

const catalog = catalogFixtures.comparison, preferences = searchFixtures.standard, context = contextFixtures.demo;
const reduce = explorationReducer(context);
const key = criteriaKey(catalog, preferences, context);
const outcome = recommend(catalog, preferences, context);
const summary = reduce({ ...createSession(), draft: preferences }, { type: 'review' });
const show = () => reduce(summary, { type: 'results', outcome, criteriaKey: key });

describe('result batches and detail continuity', () => {
  it('commits validated preferences and results together without a review screen', () => {
    const state = reduce({ ...createSession(), phase: 'preferences', draft: preferences }, { type: 'search', preferences, outcome, criteriaKey: key });
    expect(state.phase).toBe('results');
    expect(state.preferences).toBe(preferences);
    expect(state.outcome).toBe(outcome);
    expect(state.criteriaKey).toBe(key);
    expect(state.currentResults).toEqual(outcome.status === 'results' ? outcome.recommendations : []);
    expect(state.seenIds).toEqual([]);
  });
  it('canonicalizes sets/object order and distinguishes every search dependency', () => {
    const reordered = Object.fromEntries(Object.entries(preferences).reverse()) as typeof preferences;
    expect(criteriaKey(catalog, reordered, context)).toBe(key);
    expect(criteriaKey(catalog, { ...preferences, requiredConditions: ['stepFree', 'noAlcohol'] }, context, ['b', 'a', 'a']))
      .toBe(criteriaKey(catalog, { ...preferences, requiredConditions: ['noAlcohol', 'stepFree'] }, context, ['a', 'b']));
    for (const changed of [
      criteriaKey({ ...catalog, version: 'new' }, preferences, context),
      criteriaKey(catalog, preferences, { ...context, referenceInstant: '2027-01-16T18:01:00-05:00' }),
      criteriaKey(catalog, { ...preferences, preferredEnergy: 'high' }, context),
      criteriaKey(catalog, preferences, context, ['paseo']),
    ]) expect(changed).not.toBe(key);
  });
  it('calculation and committing a pending batch do not mark it seen; only displayed members do', () => {
    const state = show();
    expect(state.seenIds).toEqual([]);
    expect(reduce(state, { type: 'displayed', criteriaKey: 'stale', ids: ['A'] })).toBe(state);
    const displayed = reduce(state, { type: 'displayed', criteriaKey: key, ids: ['A', 'A', 'outside-current-batch'] });
    expect(displayed.seenIds).toEqual(['A']);
    expect(reduce(displayed, { type: 'displayed', criteriaKey: key, ids: ['A'] })).toBe(displayed);
    expect(reduce(displayed, { type: 'results', criteriaKey: 'new', outcome }).seenIds).toEqual([]);
    expect(reduce(displayed, { type: 'results', criteriaKey: key, outcome }).seenIds).toEqual(['A']);
  });
  it('only opens a member of the current batch and restores identical references on return', () => {
    const results = show();
    expect(reduce(results, { type: 'detail', experienceId: 'missing' })).toBe(results);
    const detail = reduce(results, { type: 'detail', experienceId: 'A' });
    expect(detail.phase).toBe('detail');
    expect(detail.activeExperienceId).toBe('A');
    expect(reduce(detail, { type: 'displayed', criteriaKey: key, ids: ['A'] })).toBe(detail);
    const back = reduce(detail, { type: 'back-results' });
    expect(back.phase).toBe('results');
    expect(back.activeExperienceId).toBeNull();
    for (const field of ['preferences', 'draft', 'currentResults', 'outcome', 'criteriaKey', 'seenIds'] as const) expect(back[field]).toBe(results[field]);
    const changed = reduce(detail, { type: 'change', patch: { budget: 'free' } });
    expect(changed.phase).toBe('preferences');
    expect(changed.activeExperienceId).toBeNull();
    expect(changed.currentResults).toEqual([]);
    expect(changed.seenIds).toEqual([]);
  });
  it('keeps invalid input distinct and exposes its errors without creating results or views', () => {
    const invalid = reduce(summary, { type: 'results', criteriaKey: key, outcome: { status: 'invalid-input', errors: [{ field: 'budget', code: 'invalid-budget' }] } });
    expect(invalid.phase).toBe('results');
    expect(invalid.errors[0]?.field).toBe('budget');
    expect(invalid.currentResults).toEqual([]);
    expect(invalid.seenIds).toEqual([]);
    expect(reduce(invalid, { type: 'detail', experienceId: 'A' })).toBe(invalid);
    expect(reduce(invalid, { type: 'edit' }).draft).toBe(summary.draft);
  });
});
