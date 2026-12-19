import type { PreferenceDraft, TemporalContext } from '../domain/model';
import { validatePreferences } from '../domain/validate-preferences';
import { clarificationOptions, type AssistantPatch, type ClarificationField, type InterpretationResult } from './model';

/** Exact predefined replies, deliberately not a free-language parser. */
const replies: Record<string, AssistantPatch> = {
  solo: { company: 'solo' }, pareja: { company: 'pareja' }, amigos: { company: 'amigos' }, familia: { company: 'familia' },
  comer: { intent: 'comer' }, desconectarme: { intent: 'desconectarme' }, divertirme: { intent: 'divertirme' }, descubrir: { intent: 'descubrir' }, aprender: { intent: 'aprender' }, compartir: { intent: 'compartir' }, romántico: { intent: 'romantico' }, variedad: { intent: 'variety' },
  hoy: { dateMode: 'today' }, mañana: { dateMode: 'tomorrow' }, ahora: { dateMode: 'now' },
  noche: { slot: 'night' }, tarde: { slot: 'afternoon' }, gratis: { budget: 'free' },
  '20 mil': { budget: { cap: 20000 } }, '40 mil': { budget: { cap: 40000 } }, '70 mil': { budget: { cap: 70000 } },
  'quiero comer con mi pareja mañana por la noche': { company: 'pareja', intent: 'comer', dateMode: 'tomorrow', slot: 'night' },
};
export function interpretLocal(text: string): InterpretationResult {
  const key = text.trim().toLocaleLowerCase('es-CO');
  if (['más barato', 'mas barato', 'más económico', 'mas economico', '30 mil', '30000', '30.000'].includes(key)) {
    return { kind: 'clarification', field: 'budget', reasonCode: key.includes('barato') || key.includes('econ') ? 'ambiguous' : 'unsupported', options: clarificationOptions('budget') };
  }
  if (key === 'intimidad' || key === 'conocer personas') return { kind: 'native_control', control: 'adult_branch' };
  if (key === 'edad') return { kind: 'native_control', control: 'age' };
  return Object.hasOwn(replies, key) ? { kind: 'proposed_patch', patch: structuredClone(replies[key]!) } : { kind: 'unrecognized', code: 'choose_controls' };
}
export function nextQuestion(draft: PreferenceDraft, context: TemporalContext): InterpretationResult | null {
  const result = validatePreferences(draft, context);
  if (result.valid) return null;
  const field = result.errors[0]?.field;
  if (field === 'organizerAdultConfirmed') return { kind: 'native_control', control: 'adult_access' };
  if (field === 'age') return { kind: 'native_control', control: 'age' };
  if (field === 'adultChoice' || (field === 'intent' && (draft.intent === 'intimidad' || draft.intent === 'conocer_personas'))) return { kind: 'native_control', control: 'adult_branch' };
  const mapped = field === 'selectedDate' || field === 'exactStartMinute' ? 'dateMode' : field;
  if (mapped && ['company', 'groupSize', 'intent', 'dateMode', 'slot', 'maxDurationMinutes', 'budget', 'requiredConditions', 'experienceKind', 'preferredEnergy', 'preferredInteraction'].includes(mapped)) {
    const target = mapped as ClarificationField;
    return { kind: 'clarification', field: target, reasonCode: 'missing', options: clarificationOptions(target) };
  }
  return { kind: 'unrecognized', code: 'choose_controls' };
}
export function questionText(result: InterpretationResult | null): string {
  if (!result) return 'Tu plan está listo para revisar. Puedes corregirlo antes de mostrar resultados.';
  if (result.kind === 'unrecognized') return 'Esa respuesta no está predefinida. Elige una opción en los controles para continuar.';
  if (result.kind === 'native_control') return result.control === 'age' ? 'Indica las edades con el control de edades.' : result.control === 'adult_access' ? 'Confirma tu acceso desde la entrada para comenzar.' : 'Elige y confirma la rama adulta mediante sus controles.';
  if (result.kind === 'clarification') {
    if (result.field === 'budget' && result.reasonCode !== 'missing') return 'Elige un presupuesto por persona: solo gratis, 20 mil, 40 mil, 70 mil o sin tope. Conservaremos tu presupuesto actual hasta que elijas y confirmes.';
    const questions: Record<ClarificationField, string> = {
      company: '¿Con quién vas?', groupSize: '¿Cuántas personas van, incluyéndote?', intent: '¿Qué te provoca hacer?', dateMode: '¿Cuándo quieres salir? Elige una fecha y horario válidos.',
      slot: '¿En qué momento del día?', maxDurationMinutes: '¿Cuánto tiempo tienes: una, dos o tres horas?', budget: '¿Cuál es tu presupuesto por persona?', requiredConditions: '¿Necesitas alguna condición? También puedes elegir sin preferencias adicionales.',
      experienceKind: '¿Prefieres actividades, eventos o todos?', preferredEnergy: '¿Qué nivel de energía prefieres?', preferredInteraction: '¿Cómo prefieres interactuar?',
    };
    return questions[result.field];
  }
  return 'Usa los controles para preparar tu plan. Los resultados se muestran después de confirmar.';
}
