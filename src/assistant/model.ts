import type { PreferenceDraft, SearchPreferences, TemporalContext } from '../domain/model';
import { demoDates } from '../domain/validate-preferences';

export const patchChoices = {
  company: ['solo', 'pareja', 'amigos', 'familia'],
  intent: ['desconectarme', 'comer', 'divertirme', 'descubrir', 'aprender', 'compartir', 'romantico', 'conocer_personas', 'variety'],
  dateMode: ['today', 'tomorrow', 'pick', 'now'],
  slot: ['morning', 'afternoon', 'night', null],
  maxDurationMinutes: [60, 120, 180],
  experienceKind: ['all', 'recurring', 'event'],
  preferredEnergy: ['low', 'medium', 'high', null],
  preferredInteraction: ['independent', 'activity', null],
} as const;
export const budgetOptions = ['free', '20000', '40000', '70000', 'unlimited'] as const;
export type AssistantPatch = Pick<PreferenceDraft, keyof typeof patchChoices | 'groupSize' | 'selectedDate' | 'exactStartMinute' | 'budget' | 'requiredConditions'>;
export type ClarificationField = keyof typeof patchChoices | 'groupSize' | 'budget' | 'requiredConditions';
export type InterpretationResult =
  | { kind: 'proposed_patch'; patch: AssistantPatch }
  | { kind: 'clarification'; field: ClarificationField; reasonCode: 'missing' | 'unsupported' | 'ambiguous'; options: string[] }
  | { kind: 'native_control'; control: 'age' | 'adult_access' | 'adult_branch' }
  | { kind: 'out_of_scope'; code: 'catalog_facts' }
  | { kind: 'unrecognized'; code: 'choose_controls' }
  | { kind: 'refused'; code: 'unsupported_request' };
export interface PreparedSearchProposal {
  draft: PreferenceDraft;
  preferences: SearchPreferences | null;
  baseExplorationRevision: number;
  conversationEpoch: number;
  catalogVersion: string;
  temporalContextKey: string;
  changedFields: string[];
}
export interface AssistantSession {
  mode: 'local-guided' | 'connected';
  panelOpen: boolean;
  phase: 'collecting' | 'interpreting' | 'reviewing' | 'applying' | 'failed';
  messages: { role: 'user' | 'assistant'; text: string }[];
  sendCount: number;
  activeRequestId: string | null;
  conversationEpoch: number;
  baseExplorationRevision: number;
  draft: PreferenceDraft;
  proposal: PreparedSearchProposal | null;
  error: { code: 'empty' | 'too_long' | 'limit' | 'invalid_response' | 'invalid_draft' | 'stale' | 'timeout' | 'unavailable' | 'cancelled'; retryable: boolean } | null;
}
const object = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value);
const exact = (value: Record<string, unknown>, keys: string[]) => Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key));
const includes = (choices: readonly unknown[], value: unknown) => choices.includes(value);
export function clarificationOptions(field: ClarificationField): string[] {
  if (field === 'budget') return [...budgetOptions];
  if (field === 'groupSize') return Array.from({ length: 12 }, (_, index) => String(index + 1));
  if (field === 'requiredConditions') return ['noAlcohol', 'stepFree', 'indoors'];
  return patchChoices[field].filter(value => value !== null).map(String);
}
/** Reject the entire untrusted value, including forbidden or extra nested keys. */
export function validateInterpretation(value: unknown, context: TemporalContext): value is InterpretationResult {
  if (!object(value)) return false;
  if (value.kind === 'proposed_patch') {
    if (!exact(value, ['kind', 'patch']) || !object(value.patch) || !Object.keys(value.patch).length) return false;
    const patch = value.patch;
    return Object.entries(patch).every(([key, item]) => {
      if (Object.hasOwn(patchChoices, key)) return includes(patchChoices[key as keyof typeof patchChoices], item);
      if (key === 'groupSize') return Number.isInteger(item) && Number(item) >= 1 && Number(item) <= 12;
      if (key === 'exactStartMinute') return item === null || (Number.isInteger(item) && Number(item) >= 0 && Number(item) <= 1439);
      if (key === 'budget') return includes(['free', 'unlimited'], item) || (object(item) && exact(item, ['cap']) && includes([20000, 40000, 70000], item.cap));
      if (key === 'requiredConditions') return Array.isArray(item) && new Set(item).size === item.length && item.every(condition => includes(['noAlcohol', 'stepFree', 'indoors'], condition));
      if (key === 'selectedDate') {
        const dates = demoDates(context);
        return patch.dateMode === 'pick' && typeof item === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item) && !!dates && item >= dates.today && item <= dates.last && new Date(`${item}T00:00:00Z`).toISOString().slice(0, 10) === item;
      }
      return false;
    });
  }
  if (value.kind === 'native_control') return exact(value, ['kind', 'control']) && includes(['age', 'adult_access', 'adult_branch'], value.control);
  if (value.kind === 'clarification') {
    if (!exact(value, ['kind', 'field', 'reasonCode', 'options']) || typeof value.field !== 'string' || !includes([...Object.keys(patchChoices), 'groupSize', 'budget', 'requiredConditions'], value.field)) return false;
    const options = clarificationOptions(value.field as ClarificationField);
    return includes(['missing', 'unsupported', 'ambiguous'], value.reasonCode) && Array.isArray(value.options) && value.options.length > 0 && new Set(value.options).size === value.options.length && value.options.every(item => typeof item === 'string' && options.includes(item));
  }
  const codes = { out_of_scope: 'catalog_facts', unrecognized: 'choose_controls', refused: 'unsupported_request' };
  return exact(value, ['kind', 'code']) && typeof value.kind === 'string' && Object.hasOwn(codes, value.kind) && value.code === codes[value.kind as keyof typeof codes];
}
