import { describe, expect, it } from 'vitest';
import { createSession, explorationReducer } from '../../src/app/exploration-reducer';
import { demoContext, preferences } from '../fixtures/temporal-context';

const reduce = explorationReducer(demoContext);
describe('exploration entry · HU1', () => {
  it('blocks entry until explicit confirmation, then reaches summary only with valid answers', () => {
    let state = reduce(createSession(), { type: 'continue' });
    expect(state.phase).toBe('entry');
    state = reduce(state, { type: 'change', patch: { organizerAdultConfirmed: true } });
    state = reduce(state, { type: 'continue' });
    expect(state.phase).toBe('preferences');
    state = reduce(state, { type: 'review' });
    expect(state.phase).toBe('preferences');
    expect(state.preferences).toBeNull();
    state = reduce(state, { type: 'change', patch: preferences() });
    state = reduce(state, { type: 'review' });
    expect(state.phase).toBe('summary');
    expect(state.preferences).toEqual(preferences());
  });
  it('preserves compatible answers and never invents ages when switching composition', () => {
    let state = { ...createSession(), phase: 'preferences' as const, draft: preferences() };
    const collective = reduce(state, { type: 'change', patch: { company: 'familia' } });
    expect(collective.draft).toMatchObject({ budget: 'unlimited', intent: 'desconectarme' });
    expect(collective.draft.age).toBeUndefined();
    expect(collective.draft.groupSize).toBeUndefined();
    const solo = reduce(collective, { type: 'change', patch: { company: 'solo' } });
    expect(solo.draft.age).toBeUndefined();
    expect(solo.draft.groupSize).toBe(1);
  });
  it('revokes incompatible adult authorization but keeps compatible collective answers', () => {
    const initial = { ...createSession(), draft: preferences({ company: 'pareja', age: { menor: 20, mayor: 30 }, intent: 'intimidad', adultChoice: { branch: 'intimidad', everyoneAdultConfirmed: true } }) };
    const state = reduce(initial, { type: 'change', patch: { company: 'amigos' } });
    expect(state.draft.adultChoice).toBeNull();
    expect(state.draft.intent).toBeUndefined();
    expect(state.draft.age).toEqual({ menor: 20, mayor: 30 });
    expect(state.draft.budget).toBe('unlimited');
  });
  it('keeps invalid time for explicit correction and clears stale results when editing', () => {
    const initial = { ...createSession(), draft: preferences({ exactStartMinute: 1100 }), phase: 'summary' as const, preferences: preferences() };
    const state = reduce(initial, { type: 'change', patch: { slot: 'morning' } });
    expect(state.draft.exactStartMinute).toBe(1100);
    expect(state.preferences).toBeNull();
    expect(reduce(state, { type: 'review' }).errors).toContainEqual({ field: 'exactStartMinute', code: 'invalid-time' });
  });
});
