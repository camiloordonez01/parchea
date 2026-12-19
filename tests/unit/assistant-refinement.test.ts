import { describe, expect, it } from 'vitest';
import { createSession, explorationReducer } from '../../src/app/exploration-reducer';
import { applyInterpretation, changeAssistantDraft, confirmProposal, createAssistantSession, openAssistant, prepareProposal } from '../../src/assistant/session';
import { interpretLocal } from '../../src/assistant/local-interpreter';
import { catalogFixtures, contextFixtures, searchFixtures } from '../fixtures/scenarios';

const context = contextFixtures.demo;
const catalog = catalogFixtures.comparison;
const reduce = explorationReducer(context);
function results() {
  const base = { ...createSession(), draft: structuredClone(searchFixtures.standard) };
  const handoff = confirmProposal(prepareProposal(createAssistantSession(base), base, catalog, context), base, catalog, context);
  if (!handoff.valid) throw new Error('Invalid fixture');
  return reduce(base, handoff.action);
}
describe('refinamiento conversacional contextual', () => {
  it('abre desde preferencias activas y cancelar conserva toda la exploración', () => {
    const exploration = results();
    const snapshot = structuredClone(exploration);
    const opened = openAssistant(createAssistantSession(exploration), exploration);
    expect(opened.draft).toEqual(exploration.draft);
    expect(opened.draft).not.toBe(exploration.draft);
    const review = prepareProposal(changeAssistantDraft(opened, { budget: 'free' }, context), exploration, catalog, context);
    const closed = { ...review, panelOpen: false, activeRequestId: null };
    expect(exploration).toEqual(snapshot);
    expect(openAssistant(closed, exploration).proposal).toEqual(review.proposal);
  });
  it('invalida aun con criteriaKey igual y rebasa explícitamente desde la edición manual', () => {
    const exploration = reduce(results(), { type: 'edit' });
    const manual = reduce(exploration, { type: 'change', patch: { budget: { cap: 40000 } } });
    const review = prepareProposal(changeAssistantDraft(createAssistantSession(manual), { budget: 'free' }, context), manual, catalog, context);
    const newer = reduce(manual, { type: 'change', patch: { budget: { cap: 20000 } } });
    expect(newer.criteriaKey).toBe(manual.criteriaKey);
    expect(confirmProposal(review, newer, catalog, context)).toEqual({ valid: false, code: 'stale' });
    const reopened = openAssistant({ ...review, panelOpen: false, activeRequestId: 'old' }, newer);
    expect(reopened.proposal).toBeNull();
    expect(reopened.activeRequestId).toBeNull();
    expect(reopened.draft).toEqual(newer.draft);
    expect(reopened.baseExplorationRevision).toBe(newer.revision);
    expect(reopened.conversationEpoch).toBe(review.conversationEpoch + 1);
    expect(reopened.messages.at(-1)?.text).toMatch(/actualiz|cambi/i);
    const updated = prepareProposal(reopened, newer, catalog, context);
    expect(updated.proposal?.baseExplorationRevision).toBe(newer.revision);
    expect(confirmProposal(updated, newer, catalog, context).valid).toBe(true);
  });
  it('un cambio sin coincidencias conserva opciones para restaurar y limpia selección', () => {
    const exploration = results();
    const detail = reduce(exploration, { type: 'detail', experienceId: exploration.currentResults[0]!.experienceId });
    const chosen = reduce(detail, { type: 'choose', experienceId: detail.activeExperienceId! });
    const paidCatalog = { ...catalog, experiences: catalog.experiences.map(item => ({ ...item, priceMin: 10000, priceMax: 10000 })) };
    const review = prepareProposal(changeAssistantDraft(openAssistant(createAssistantSession(chosen), chosen), { budget: 'free' }, context), chosen, paidCatalog, context);
    const handoff = confirmProposal(review, chosen, paidCatalog, context);
    if (!handoff.valid) throw new Error('Invalid proposal');
    const next = reduce(chosen, handoff.action);
    expect(next.phase).toBe('results');
    expect(next.outcome?.status).toBe('no-matches');
    expect(next.currentResults).toEqual([]);
    expect(next.previousResults).toEqual(exploration.currentResults);
    expect(next.activeExperienceId).toBeNull();
    expect(next.selectedExperienceId).toBeNull();
    expect(next.draft.budget).toBe('free');
    expect(reduce(next, { type: 'restore-previous' }).currentResults).toEqual(exploration.currentResults);
  });
  it.each([true, false])('aplica resets de categorías y feedback según cambio principal=%s', principal => {
    const base = results();
    const exploration = { ...base, rejectedCategories: ['paseo'], feedback: [{ reason: 'price' as const, criteriaKey: base.criteriaKey! }] };
    const changed = changeAssistantDraft(createAssistantSession(exploration), principal ? { budget: 'free' } : { preferredEnergy: 'high' }, context);
    const handoff = confirmProposal(prepareProposal(changed, exploration, catalog, context), exploration, catalog, context);
    if (!handoff.valid) throw new Error('Invalid proposal');
    const next = reduce(exploration, handoff.action);
    expect(next.rejectedCategories).toEqual(principal ? [] : exploration.rejectedCategories);
    expect(next.feedback).toEqual(principal ? [] : exploration.feedback);
    expect(next.draft).toEqual(changed.draft);
    expect(next.preferences).toEqual(handoff.action.type === 'refine' ? handoff.action.preferences : null);
  });
  it.each(['más barato', '30 mil'])('pide aclaración de presupuesto sin ampliar ni mutar: %s', text => {
    const exploration = results();
    const session = createAssistantSession(exploration);
    const response = interpretLocal(text);
    expect(response).toMatchObject({ kind: 'clarification', field: 'budget' });
    expect(applyInterpretation(session, response, context)).toEqual(session);
  });
});
