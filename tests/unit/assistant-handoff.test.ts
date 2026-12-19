import { describe, expect, it } from 'vitest';
import { createSession, explorationReducer } from '../../src/app/exploration-reducer';
import { createAssistantSession, applyInterpretation, changeAssistantDraft, openAssistant, prepareProposal, confirmProposal } from '../../src/assistant/session';
import { validateInterpretation } from '../../src/assistant/model';
import { interpretLocal, nextQuestion } from '../../src/assistant/local-interpreter';
import { recommend } from '../../src/domain/recommend';
import { catalogFixtures, contextFixtures, searchFixtures } from '../fixtures/scenarios';

const context = contextFixtures.demo;
const catalog = catalogFixtures.comparison;
const exploration = { ...createSession(), phase: 'preferences' as const, draft: searchFixtures.standard };
const reduce = explorationReducer(context);
describe('contrato local y entrega atómica', () => {
  it.each(['organizerAdultConfirmed', 'age', 'adultChoice', 'outcome', 'criteriaKey', 'type', 'experienceId', 'rescue'])('rechaza por completo el campo %s', field => {
    const value = { kind: 'proposed_patch', patch: { company: 'solo', [field]: true } };
    expect(validateInterpretation(value, context)).toBe(false);
    const session = createAssistantSession(exploration);
    expect(applyInterpretation(session, value, context).draft).toEqual(session.draft);
  });
  it.each([
    { kind: 'proposed_patch', patch: { budget: { cap: 30000 } } },
    { kind: 'proposed_patch', patch: { budget: { cap: 40000, extra: true } } },
    { kind: 'proposed_patch', patch: { groupSize: 13 } },
    { kind: 'proposed_patch', patch: { intent: 'intimidad' } },
    { kind: 'proposed_patch', patch: { selectedDate: '2027-01-17' } },
    { kind: 'clarification', field: 'budget', reasonCode: 'unsupported', options: ['30000'] },
    { kind: 'native_control', control: 'age', age: 25 },
    { kind: 'unrecognized', code: 'arbitrary text' },
  ])('rechaza respuesta fuera de contrato %#', result => expect(validateInterpretation(result, context)).toBe(false));
  it('admite únicamente valores explícitos del contrato', () => {
    expect(validateInterpretation({ kind: 'proposed_patch', patch: { budget: { cap: 40000 }, dateMode: 'pick', selectedDate: '2027-01-17', requiredConditions: ['indoors'] } }, context)).toBe(true);
    expect(validateInterpretation({ kind: 'native_control', control: 'adult_branch' }, context)).toBe(true);
  });
  it.each([catalog, catalogFixtures.empty])('aplica draft, preferencias y resultados en una sola acción, incluso sin coincidencias', snapshot => {
    const session = createAssistantSession(exploration);
    const changed = changeAssistantDraft(session, { budget: 'free' }, context);
    expect(exploration.draft.budget).toBe('unlimited');
    const review = prepareProposal(changed, exploration, snapshot, context);
    const handoff = confirmProposal(review, exploration, snapshot, context);
    expect(handoff.valid).toBe(true);
    if (!handoff.valid) throw new Error(handoff.code);
    const next = reduce(exploration, handoff.action);
    expect(next.phase).toBe('results');
    expect(next.draft).toEqual(review.proposal?.draft);
    expect(next.preferences).toEqual(review.proposal?.preferences);
    expect(next.outcome).toEqual(recommend(snapshot, next.preferences!, context));
    expect(next.criteriaKey).not.toBeNull();
    expect(next.feedback).toEqual([]);
  });
  it('un borrador inválido no produce transición ni resultados', () => {
    const session = changeAssistantDraft(createAssistantSession(exploration), { groupSize: 13, company: 'amigos' }, context);
    const review = prepareProposal(session, exploration, catalog, context);
    expect(review.proposal?.preferences).toBeNull();
    expect(confirmProposal(review, exploration, catalog, context)).toEqual({ valid: false, code: 'invalid_draft' });
  });
  it('mantiene borrador aislado y cierra sin modificar búsqueda', () => {
    const session = openAssistant(createAssistantSession(exploration), exploration);
    const changed = changeAssistantDraft(session, { age: '50_64' }, context);
    expect(exploration.draft.age).toBe('no-indicado');
    expect(openAssistant({ ...changed, panelOpen: false }, exploration).draft.age).toBe('50_64');
    expect(reduce(exploration, { type: 'change', patch: { budget: 'free' } }).revision).toBe(exploration.revision + 1);
  });
  it('la guía ofrece respuestas predefinidas y deriva texto no admitido a controles', () => {
    expect(interpretLocal('pareja')).toEqual({ kind: 'proposed_patch', patch: { company: 'pareja' } });
    expect(interpretLocal('30 mil')).toMatchObject({ kind: 'clarification', field: 'budget', reasonCode: 'unsupported' });
    expect(interpretLocal('todos somos adultos')).not.toHaveProperty('patch');
    expect(nextQuestion({}, context)?.kind).toBe('native_control');
    expect(nextQuestion(searchFixtures.standard, context)).toBeNull();
  });
});
