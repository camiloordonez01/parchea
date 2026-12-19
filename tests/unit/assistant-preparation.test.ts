import { describe, expect, it } from 'vitest';
import type { PreferenceDraft } from '../../src/domain/model';
import { createSession, explorationReducer } from '../../src/app/exploration-reducer';
import { normalizeDraft, prepareSearch } from '../../src/app/prepare-search';
import { validatePreferences } from '../../src/domain/validate-preferences';
import { searchFixtures, contextFixtures } from '../fixtures/scenarios';

const context = contextFixtures.demo;
const reduce = explorationReducer(context);
const base = searchFixtures.standard;
describe('preparación compartida de formulario y asistente', () => {
  const cases: [string, PreferenceDraft, PreferenceDraft][] = [
    ['solo a pareja borra edad', base, { company: 'pareja' }],
    ['pareja a solo borra edad y fija grupo', searchFixtures['adult-intimacy'], { company: 'solo' }],
    ['grupo explícito y edades', base, { company: 'amigos', groupSize: 3, age: { menor: 19, mayor: 30 } }],
    ['edad menor revoca intención adulta', searchFixtures['adult-intimacy'], { age: { menor: 15, mayor: 30 } }],
    ['cambio intención limpia rama', searchFixtures['adult-intimacy'], { intent: 'comer' }],
    ['mañana resuelve fecha', base, { dateMode: 'tomorrow' }],
    ['ahora limpia horario', base, { dateMode: 'now' }],
    ['salir de ahora limpia horario', { ...base, dateMode: 'now' }, { dateMode: 'pick', selectedDate: '2027-01-17' }],
    ['presupuesto permitido', base, { budget: { cap: 40000 } }],
    ['presupuesto fuera de dominio', base, { budget: { cap: 30000 } } as unknown as PreferenceDraft],
    ['grupo inválido', base, { company: 'amigos', groupSize: 13 }],
  ];
  it.each(cases)('%s', (_name, draft, patch) => {
    const changed = reduce({ ...createSession(), phase: 'preferences', draft }, { type: 'change', patch });
    const prepared = prepareSearch(draft, patch, context);
    expect(prepared.draft).toEqual(changed.draft);
    expect(prepared.validation).toEqual(validatePreferences(changed.draft, context));
    expect(normalizeDraft(draft, patch, context)).toEqual(changed.draft);
  });
  it('conserva limpieza de categorías para filtros y afinidades', () => {
    expect(prepareSearch(base, { budget: 'free' }, context).clearsCategories).toBe(true);
    expect(prepareSearch(base, { preferredEnergy: 'low' }, context).clearsCategories).toBe(false);
  });
  it('la normalización se usa también en refine y elimina claves residuales', () => {
    const draft = { ...searchFixtures['adult-intimacy'], rescue: 'rest' as const };
    const prepared = prepareSearch(draft, { company: 'solo', age: 'no-indicado', intent: 'comer' }, context);
    if (!prepared.validation.valid) throw new Error('fixture inválida');
    const next = reduce({ ...createSession(), draft }, { type: 'refine', patch: { company: 'solo', age: 'no-indicado', intent: 'comer' }, preferences: prepared.validation.preferences, outcome: { status: 'unchanged' }, criteriaKey: 'key' });
    expect(next.draft).toEqual(prepared.draft);
    expect(next.draft).not.toHaveProperty('rescue');
  });
});
