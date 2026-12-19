import type { CatalogSnapshot, PreferenceDraft, TemporalContext } from '../domain/model';
import type { EntrySession, ExplorationAction } from '../app/exploration-reducer';
import { criteriaKey } from '../app/exploration-reducer';
import { changedFields, normalizeDraft, prepareSearch, principalFields } from '../app/prepare-search';
import { recommend } from '../domain/recommend';
import { validateInterpretation, type AssistantSession, type PreparedSearchProposal } from './model';
import { nextQuestion, questionText } from './local-interpreter';

export const temporalContextKey = (context: TemporalContext) => JSON.stringify([context.referenceInstant, context.timeZone, context.offsetMinutes]);
export function createAssistantSession(exploration: EntrySession, conversationEpoch = 0): AssistantSession {
  return { mode: 'local-guided', panelOpen: false, phase: 'collecting', messages: [], sendCount: 0, activeRequestId: null, conversationEpoch, baseExplorationRevision: exploration.revision, draft: structuredClone(exploration.draft), proposal: null, error: null };
}
export function openAssistant(session: AssistantSession, exploration: EntrySession): AssistantSession {
  const current = session.baseExplorationRevision === exploration.revision ? session : rebaseAssistant(session, exploration);
  return { ...current, panelOpen: true };
}
export function closeAssistant(session: AssistantSession): AssistantSession {
  return { ...session, panelOpen: false, activeRequestId: null, phase: session.phase === 'interpreting' ? 'collecting' : session.phase };
}
export function restartAssistant(session: AssistantSession, exploration: EntrySession): AssistantSession {
  return { ...createAssistantSession(exploration, session.conversationEpoch + 1), panelOpen: session.panelOpen };
}
type TurnIdentity = Pick<AssistantSession, 'activeRequestId' | 'conversationEpoch' | 'baseExplorationRevision'>;
const isCurrentTurn = (session: AssistantSession, turn: TurnIdentity) => session.panelOpen && session.phase === 'interpreting'
  && turn.activeRequestId !== null && session.activeRequestId === turn.activeRequestId
  && session.conversationEpoch === turn.conversationEpoch && session.baseExplorationRevision === turn.baseExplorationRevision;

export function beginAssistantTurn(session: AssistantSession, text: string): AssistantSession {
  if (!session.panelOpen || session.activeRequestId !== null) return session;
  const code = session.sendCount >= 20 ? 'limit' : !text.trim() ? 'empty' : text.length > 1000 ? 'too_long' : null;
  if (code) return { ...session, error: { code, retryable: false } };
  return { ...session, phase: 'interpreting', proposal: null, error: null, sendCount: session.sendCount + 1,
    activeRequestId: `${session.conversationEpoch}:${session.sendCount + 1}`,
    messages: [...session.messages, { role: 'user', text: text.trim() }] };
}
export function completeAssistantTurn(session: AssistantSession, turn: TurnIdentity, result: unknown, context: TemporalContext): AssistantSession {
  if (!isCurrentTurn(session, turn)) return session;
  if (!validateInterpretation(result, context)) return { ...session, activeRequestId: null, phase: 'failed', error: { code: 'invalid_response', retryable: true } };
  const next = applyInterpretation(session, result, context);
  return { ...next, phase: 'collecting', activeRequestId: null,
    messages: [...next.messages, { role: 'assistant', text: questionText(result.kind === 'proposed_patch' ? nextQuestion(next.draft, context) : result) }] };
}
export function failAssistantTurn(session: AssistantSession, turn: TurnIdentity, code: 'timeout' | 'unavailable' | 'cancelled'): AssistantSession {
  return isCurrentTurn(session, turn) ? { ...session, phase: 'failed', activeRequestId: null, proposal: null, error: { code, retryable: true } } : session;
}
export type AssistantInterpreter = (text: string, signal: AbortSignal) => unknown | Promise<unknown>;
/** Cancellation is best effort; identities still guard against interpreters that ignore abort. */
export function runAssistantTurn(text: string, interpret: AssistantInterpreter, onResult: (result: unknown) => void, onError: (code: 'timeout' | 'unavailable') => void): () => void {
  const controller = new AbortController();
  let settled = false;
  const timeout = setTimeout(() => {
    if (settled) return;
    settled = true;
    controller.abort();
    onError('timeout');
  }, 15000);
  Promise.resolve().then(() => settled ? undefined : interpret(text, controller.signal)).then(result => {
    if (settled) return;
    settled = true;
    clearTimeout(timeout);
    onResult(result);
  }, () => {
    if (settled) return;
    settled = true;
    clearTimeout(timeout);
    controller.abort();
    onError('unavailable');
  });
  return () => { settled = true; clearTimeout(timeout); controller.abort(); };
}
/** A manual edit replaces the provisional draft and requires a fresh review. */
export function rebaseAssistant(session: AssistantSession, exploration: EntrySession): AssistantSession {
  const notice = 'La búsqueda cambió. Actualicé el borrador con tus preferencias actuales. Revisa de nuevo antes de mostrar resultados.';
  return {
    ...session, phase: 'collecting', activeRequestId: null, proposal: null, error: null,
    baseExplorationRevision: exploration.revision, conversationEpoch: session.conversationEpoch + 1,
    draft: structuredClone(exploration.draft),
    messages: (!session.panelOpen && session.messages.length === 0 && !session.proposal) || session.messages.at(-1)?.text === notice ? session.messages : [...session.messages, { role: 'assistant', text: notice }],
  };
}
/** Native controls alone call this with ages and authorizations. */
export function changeAssistantDraft(session: AssistantSession, patch: PreferenceDraft, context: TemporalContext): AssistantSession {
  return { ...session, activeRequestId: null, draft: normalizeDraft(session.draft, patch, context), phase: 'collecting', proposal: null, error: null };
}
export function applyInterpretation(session: AssistantSession, result: unknown, context: TemporalContext): AssistantSession {
  if (!validateInterpretation(result, context)) return { ...session, phase: 'failed', error: { code: 'invalid_response', retryable: true } };
  return result.kind === 'proposed_patch' ? changeAssistantDraft(session, result.patch, context) : session;
}
export function prepareProposal(session: AssistantSession, exploration: EntrySession, catalog: CatalogSnapshot, context: TemporalContext): AssistantSession {
  const prepared = prepareSearch(session.draft, {}, context);
  const proposal: PreparedSearchProposal = {
    draft: structuredClone(prepared.draft), preferences: prepared.validation.valid ? prepared.validation.preferences : null,
    baseExplorationRevision: session.baseExplorationRevision, conversationEpoch: session.conversationEpoch,
    catalogVersion: catalog.version, temporalContextKey: temporalContextKey(context), changedFields: changedFields(exploration.draft, prepared.draft),
  };
  return { ...session, phase: 'reviewing', proposal, error: null };
}
/** Produces one reducer action only after revalidation; never re-merges a raw patch. */
export function confirmProposal(session: AssistantSession, exploration: EntrySession, catalog: CatalogSnapshot, context: TemporalContext): { valid: true; action: Extract<ExplorationAction, { type: 'refine' }> & { preparedDraft: PreferenceDraft } } | { valid: false; code: 'stale' | 'invalid_draft' } {
  const proposal = session.proposal;
  if (!proposal || proposal.baseExplorationRevision !== exploration.revision || proposal.conversationEpoch !== session.conversationEpoch || proposal.catalogVersion !== catalog.version || proposal.temporalContextKey !== temporalContextKey(context)) return { valid: false, code: 'stale' };
  const prepared = prepareSearch(proposal.draft, {}, context);
  if (!proposal.preferences || !prepared.validation.valid || JSON.stringify(proposal.preferences) !== JSON.stringify(prepared.validation.preferences)) return { valid: false, code: 'invalid_draft' };
  const fields = changedFields(exploration.draft, prepared.draft);
  const clearsCategories = fields.some(field => principalFields.includes(field));
  const rejectedCategories = clearsCategories ? [] : exploration.rejectedCategories;
  const preferences = prepared.validation.preferences;
  const outcome = recommend(catalog, preferences, context, rejectedCategories);
  return { valid: true, action: { type: 'refine', patch: {}, preparedDraft: prepared.draft, preferences, outcome, criteriaKey: criteriaKey(catalog, preferences, context, rejectedCategories), rejectedCategories, clearFeedback: clearsCategories } };
}
