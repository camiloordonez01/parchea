import type { PreferenceDraft, TemporalContext } from '../domain/model';
import { demoDates, hasAdultAccess, validatePreferences } from '../domain/validate-preferences';

export const principalFields = ['company', 'groupSize', 'age', 'dateMode', 'selectedDate', 'slot', 'intent', 'budget', 'requiredConditions', 'adultChoice'];
/** One normalization boundary for manual changes, refinements and assistant drafts. */
export function normalizeDraft(previous: PreferenceDraft, patch: PreferenceDraft, context: TemporalContext): PreferenceDraft {
  const draft = { ...previous, ...patch };
  if (Object.hasOwn(patch, 'dateMode')) {
    const dates = demoDates(context);
    if (draft.dateMode === 'today' || draft.dateMode === 'now') draft.selectedDate = dates?.today;
    if (draft.dateMode === 'tomorrow') draft.selectedDate = dates?.tomorrow;
    if (draft.dateMode === 'any' || draft.dateMode == null) { draft.selectedDate = null; draft.slot = null; draft.exactStartMinute = null; }
    if (draft.dateMode === 'now' || previous.dateMode === 'now') { draft.slot = null; draft.exactStartMinute = null; }
  }
  if (patch.company && patch.company !== previous.company) {
    const shapeChanged = (patch.company === 'solo') !== (previous.company === 'solo');
    if (shapeChanged && !Object.hasOwn(patch, 'age')) delete draft.age;
    if (patch.company === 'solo') draft.groupSize = 1;
    else if (patch.company === 'pareja') draft.groupSize = 2;
    else if (shapeChanged && !Object.hasOwn(patch, 'groupSize')) delete draft.groupSize;
  }
  if (patch.intent !== undefined && patch.intent !== previous.intent) {
    if (!Object.hasOwn(patch, 'rescue')) delete draft.rescue;
    if (!Object.hasOwn(patch, 'adultChoice')) draft.adultChoice = null;
  }
  const participantsChanged = (Object.hasOwn(patch, 'company') && patch.company !== previous.company)
    || (Object.hasOwn(patch, 'groupSize') && patch.groupSize !== previous.groupSize);
  if (['company', 'age', 'groupSize'].some(field => Object.hasOwn(patch, field)) && draft.adultChoice
    && ((!Object.hasOwn(patch, 'adultChoice') && participantsChanged) || !hasAdultAccess(draft))) {
    draft.adultChoice = null; delete draft.intent; delete draft.rescue;
  }
  return draft;
}
export function changedFields(previous: PreferenceDraft, next: PreferenceDraft): string[] {
  return [...new Set([...Object.keys(previous), ...Object.keys(next)])].filter(field => JSON.stringify(previous[field as keyof PreferenceDraft]) !== JSON.stringify(next[field as keyof PreferenceDraft]));
}
export function prepareSearch(previous: PreferenceDraft, patch: PreferenceDraft, context: TemporalContext) {
  const draft = normalizeDraft(previous, patch, context);
  return { draft, validation: validatePreferences(draft, context), clearsCategories: principalFields.some(field => Object.hasOwn(patch, field)) };
}
