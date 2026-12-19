import { describe, expect, it } from 'vitest';
import { createSession, explorationReducer } from '../../src/app/exploration-reducer';
import { evaluateEligibility } from '../../src/domain/eligibility';
import { validatePreferences } from '../../src/domain/validate-preferences';
import { catalogFixtures, contextFixtures, searchFixtures } from '../fixtures/scenarios';
import { demoContext, preferences } from '../fixtures/temporal-context';
import type { PreferenceDraft, Recommendation, SearchPreferences } from '../../src/domain/model';

const recommendation: Recommendation = { experienceId: 'AC01', proposedStart: '', proposedEnd: '', reasons: [], unknownFields: [], illustrative: true, pricePerPersonMin: null, pricePerPerson: null, groupTotalMin: null, groupTotal: null };

describe('HU5 · autorización adulta y cierre', () => {
  it('requires an independent branch and all-adult confirmation', () => {
    const base = { ...preferences({ company: 'pareja', age: { menor: 25, mayor: 34 }, adultChoice: null }), intent: 'adult' } as PreferenceDraft;
    expect(validatePreferences(base, demoContext)).toMatchObject({ valid: false, errors: expect.arrayContaining([{ field: 'adultChoice', code: 'adult-choice-required' }]) });
    expect(validatePreferences({ ...base, adultChoice: { branch: 'intimidad', everyoneAdultConfirmed: false } }, demoContext)).toMatchObject({ valid: false });
    expect(validatePreferences({ ...base, adultChoice: { branch: 'intimidad', everyoneAdultConfirmed: true } }, demoContext)).toMatchObject({ valid: true, preferences: { intent: 'intimidad' } });
    expect(validatePreferences({ ...base, adultChoice: { branch: 'coqueteo', everyoneAdultConfirmed: true } }, demoContext)).toMatchObject({ valid: true, preferences: { intent: 'conocer_personas' } });
  });

  it('does not infer either adult scope from romance or interaction', () => {
    const romantic: SearchPreferences = { ...searchFixtures.standard, intent: 'romantico', adultChoice: null };
    expect(evaluateEligibility(catalogFixtures.base.experiences.find(item => item.id === 'AC01')!, romantic, contextFixtures.demo).eligible).toBe(false);
    expect(evaluateEligibility(catalogFixtures.base.experiences.find(item => item.id === 'EV03')!, romantic, contextFixtures.demo).eligible).toBe(false);
    const flirt = { ...searchFixtures['adult-flirt'], preferredInteraction: 'activity' as const };
    expect(evaluateEligibility(catalogFixtures.base.experiences.find(item => item.id === 'EV03')!, flirt, contextFixtures.demo).eligible).toBe(true);
  });

  it('allows intimacy only for an adult couple of two and flirt only on its branch', () => {
    const ac01 = catalogFixtures.base.experiences.find(item => item.id === 'AC01')!;
    const ev03 = catalogFixtures.base.experiences.find(item => item.id === 'EV03')!;
    expect(evaluateEligibility(ac01, searchFixtures['adult-intimacy'], contextFixtures.demo).eligible).toBe(true);
    expect(evaluateEligibility(ac01, { ...searchFixtures['adult-intimacy'], company: 'amigos', groupSize: 3, age: { menor: 25, mayor: 34 } }, contextFixtures.demo).eligible).toBe(false);
    expect(evaluateEligibility(ev03, searchFixtures['adult-flirt'], contextFixtures.demo).eligible).toBe(true);
    expect(evaluateEligibility(ev03, { ...searchFixtures['adult-flirt'], adultChoice: { branch: 'intimidad', everyoneAdultConfirmed: true }, intent: 'intimidad', company: 'pareja', groupSize: 2, age: { menor: 25, mayor: 34 } }, contextFixtures.demo).eligible).toBe(false);
  });

  it('revokes the adult branch, results and feedback when an edit introduces an incompatible company or age', () => {
    const reduce = explorationReducer(demoContext);
    const initial = { ...createSession(), phase: 'results' as const, draft: { ...searchFixtures['adult-intimacy'] }, preferences: searchFixtures['adult-intimacy'], criteriaKey: 'adult', currentResults: [recommendation], feedback: [{ reason: 'ambience' as const, criteriaKey: 'adult' }] };
    const changedCompany = reduce(initial, { type: 'change', patch: { company: 'amigos' } });
    expect(changedCompany.draft).toMatchObject({ adultChoice: null });
    expect(changedCompany.draft.intent).toBeUndefined();
    expect(changedCompany.currentResults).toEqual([]);
    expect(changedCompany.feedback).toEqual([]);
    const changedAge = reduce(initial, { type: 'change', patch: { age: { menor: 17, mayor: 34 } } });
    expect(changedAge.draft.adultChoice).toBeNull();
    expect(changedAge.draft.intent).toBeUndefined();
  });

  it('records only a current result as chosen, supports return, and resets the choice', () => {
    const reduce = explorationReducer(demoContext);
    const state = { ...createSession(), phase: 'results' as const, currentResults: [recommendation] };
    expect(reduce(state, { type: 'choose', experienceId: 'AC01' })).toBe(state);
    const detail = reduce(state, { type: 'detail', experienceId: 'AC01' });
    const chosen = reduce(detail, { type: 'choose', experienceId: 'AC01' });
    expect(chosen).toMatchObject({ phase: 'chosen', selectedExperienceId: 'AC01', activeExperienceId: 'AC01' });
    expect(reduce(chosen, { type: 'back-results' })).toMatchObject({ phase: 'results', selectedExperienceId: null });
    expect(reduce(chosen, { type: 'new-search' })).toMatchObject({ phase: 'entry', selectedExperienceId: null, feedback: [], currentResults: [] });
  });
});
