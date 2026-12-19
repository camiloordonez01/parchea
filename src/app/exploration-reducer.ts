import type { CatalogSnapshot, ExplorationSession, Feedback, FieldError, PreferenceDraft, Recommendation, SearchOutcome, SearchPreferences, TemporalContext } from '../domain/model';
import { validatePreferences } from '../domain/validate-preferences';

import { normalizeDraft, principalFields } from './prepare-search';

export interface EntrySession extends ExplorationSession {
  errors: FieldError[]; outcome: SearchOutcome | null; editingField: string | null;
  previousResults: Recommendation[];
  revision: number;
}
export function createSession(): EntrySession {
  return { revision: 0, phase: 'entry', draft: { organizerAdultConfirmed: false }, preferences: null, errors: [], outcome: null, editingField: null, feedback: [], rejectedCategories: [], criteriaKey: null, seenIds: [], currentResults: [], previousResults: [], activeExperienceId: null, selectedExperienceId: null };
}
/** Canonical object keys and set order, independent of insertion order. */
export function criteriaKey(catalog: CatalogSnapshot, preferences: SearchPreferences, context: TemporalContext, rejectedCategories: readonly string[] = []): string {
  return JSON.stringify({ catalogVersion: catalog.version, preferences: { ...preferences, requiredConditions: [...new Set(preferences.requiredConditions)].sort() }, context, rejectedCategories: [...new Set(rejectedCategories)].sort() }, (_key, value: unknown) => {
    if (value && typeof value === 'object' && !Array.isArray(value)) return Object.fromEntries(Object.entries(value).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0));
    return value;
  });
}
export type ExplorationAction = { type: 'change'; patch: PreferenceDraft } | { type: 'continue' | 'review' | 'reset' | 'back-entry' | 'restore-previous' | 'new-search' }
  | { type: 'edit-draft'; draft: PreferenceDraft; field?: string | undefined }
  | { type: 'edit'; field?: string | undefined }
  | { type: 'results'; outcome: SearchOutcome; criteriaKey: string; preservePrevious?: boolean }
  | { type: 'search'; preferences: SearchPreferences; outcome: SearchOutcome; criteriaKey: string }
  | { type: 'displayed'; criteriaKey: string; ids: string[] }
  | { type: 'detail'; experienceId: string } | { type: 'choose'; experienceId: string } | { type: 'back-results' }
  | { type: 'feedback'; feedback: Omit<Feedback, 'criteriaKey'> & { criteriaKey?: string } }
  | { type: 'reject-category' | 'restore-category'; category: string }
  | { type: 'refine'; patch: PreferenceDraft; preferences: SearchPreferences; outcome: SearchOutcome; criteriaKey: string; rejectedCategories?: string[]; clearFeedback?: boolean; preparedDraft?: PreferenceDraft };

const reduceExploration = (context: TemporalContext) => (state: EntrySession, action: ExplorationAction): EntrySession => {
  switch (action.type) {
    case 'reset': case 'new-search': return createSession();
    case 'back-entry': return { ...state, phase: 'entry', errors: [] };
    case 'continue': return state.draft.organizerAdultConfirmed === true ? { ...state, draft: { experienceKind: 'all', preferredEnergy: null, preferredInteraction: null, ...state.draft }, phase: 'preferences', errors: [] }
      : { ...state, errors: [{ field: 'organizerAdultConfirmed', code: 'adult-entry-required' }] };
    case 'edit': return { ...state, phase: 'preferences', editingField: action.field ?? null, errors: [], activeExperienceId: null, selectedExperienceId: null };
    case 'edit-draft': return { ...state, phase: 'preferences', draft: normalizeDraft({}, { ...action.draft, organizerAdultConfirmed: state.draft.organizerAdultConfirmed }, context), editingField: action.field ?? null, errors: [], activeExperienceId: null, selectedExperienceId: null };
    case 'change': {
      const draft = normalizeDraft(state.draft, action.patch, context);
      const temporalFields = ['dateMode', 'selectedDate', 'slot', 'exactStartMinute', 'maxDurationMinutes'];
      const revalidateTime = temporalFields.some(field => Object.hasOwn(action.patch, field) || state.errors.some(error => error.field === field));
      const validation = revalidateTime ? validatePreferences(draft, context) : null;
      const errors = validation && !validation.valid ? validation.errors.filter(error => temporalFields.includes(error.field)) : [];
      const clearsCategoryFeedback = principalFields.some(field => Object.hasOwn(action.patch, field));
      return { ...state, phase: state.phase === 'entry' ? 'entry' : 'preferences', draft, preferences: null, errors, outcome: null, currentResults: [], previousResults: [], seenIds: [], feedback: clearsCategoryFeedback ? [] : state.feedback, rejectedCategories: clearsCategoryFeedback ? [] : state.rejectedCategories, criteriaKey: null, activeExperienceId: null, selectedExperienceId: null };
    }
    case 'review': {
      const result = validatePreferences(state.draft, context);
      return result.valid ? { ...state, preferences: result.preferences, phase: 'summary', errors: [] }
        : { ...state, preferences: null, phase: 'preferences', errors: result.errors };
    }
    case 'search': case 'results': {
      const previousResults = action.type === 'results' && action.preservePrevious && state.currentResults.length ? state.currentResults : state.previousResults;
      return { ...state, preferences: action.type === 'search' ? action.preferences : state.preferences, phase: 'results', outcome: action.outcome, errors: action.outcome.status === 'invalid-input' ? action.outcome.errors : [], criteriaKey: action.criteriaKey, seenIds: state.criteriaKey === action.criteriaKey ? state.seenIds : [], currentResults: action.outcome.status === 'results' ? action.outcome.recommendations : action.outcome.status === 'unchanged' ? state.currentResults : [], previousResults, activeExperienceId: null, selectedExperienceId: null };
    }
    case 'displayed': {
      if (state.phase !== 'results' || state.criteriaKey !== action.criteriaKey) return state;
      const ids = action.ids.filter(id => state.currentResults.some(item => item.experienceId === id));
      const seenIds = [...new Set([...state.seenIds, ...ids])];
      return seenIds.length === state.seenIds.length ? state : { ...state, seenIds };
    }
    case 'detail': return state.phase === 'results' && state.currentResults.some(item => item.experienceId === action.experienceId)
      ? { ...state, phase: 'detail', activeExperienceId: action.experienceId } : state;
    case 'back-results': return state.phase === 'detail'
      ? { ...state, phase: 'results', activeExperienceId: null }
      : state.phase === 'chosen'
        ? { ...state, phase: 'results', selectedExperienceId: null }
        : state;
    case 'choose': return state.phase === 'detail' && state.activeExperienceId === action.experienceId
      && state.currentResults.some(item => item.experienceId === action.experienceId)
      ? { ...state, phase: 'chosen', selectedExperienceId: action.experienceId }
      : state;
    case 'feedback': {
      const criteria = action.feedback.criteriaKey ?? state.criteriaKey;
      if (!criteria) return state;
      const feedback: Feedback = { reason: action.feedback.reason, ...(action.feedback.category ? { category: action.feedback.category } : {}), criteriaKey: criteria };
      return state.feedback.some(item => item.reason === feedback.reason && item.category === feedback.category && item.criteriaKey === feedback.criteriaKey) ? state : { ...state, feedback: [...state.feedback, feedback] };
    }
    case 'reject-category': {
      if (state.rejectedCategories.includes(action.category)) return state;
      return { ...state, rejectedCategories: [...state.rejectedCategories, action.category].sort(), criteriaKey: null, seenIds: [], currentResults: [], outcome: null, activeExperienceId: null, selectedExperienceId: null };
    }
    case 'restore-category': {
      const rejectedCategories = state.rejectedCategories.filter(category => category !== action.category);
      return rejectedCategories.length === state.rejectedCategories.length ? state : { ...state, rejectedCategories, criteriaKey: null, seenIds: [], currentResults: [], outcome: null, activeExperienceId: null, selectedExperienceId: null };
    }
    case 'refine': {
      const previousResults = state.currentResults.length ? state.currentResults : state.previousResults;
      return { ...state, phase: 'results', draft: action.preparedDraft ?? normalizeDraft(state.draft, action.patch, context), preferences: action.preferences, outcome: action.outcome, criteriaKey: action.criteriaKey, rejectedCategories: action.rejectedCategories ?? state.rejectedCategories, feedback: action.clearFeedback ? [] : state.feedback, seenIds: [], currentResults: action.outcome.status === 'results' ? action.outcome.recommendations : action.outcome.status === 'unchanged' ? state.currentResults : [], previousResults, errors: action.outcome.status === 'invalid-input' ? action.outcome.errors : [], editingField: null, activeExperienceId: null, selectedExperienceId: null };
    }
    case 'restore-previous':
      return state.previousResults.length ? { ...state, phase: 'results', outcome: { status: 'results', recommendations: state.previousResults, hasMore: false }, currentResults: state.previousResults, activeExperienceId: null, selectedExperienceId: null } : state;
  }
};

export const explorationReducer = (context: TemporalContext) => (state: EntrySession, action: ExplorationAction): EntrySession => {
  const next = reduceExploration(context)(state, action);
  if (next === state || ['displayed', 'detail', 'back-results', 'choose'].includes(action.type)) return next;
  return { ...next, revision: state.revision + 1 };
};
