import { describe, expect, it } from 'vitest';
import { interpretLocal } from '../../src/assistant/local-interpreter';
import { validateInterpretation } from '../../src/assistant/model';
import { assistantCaseContext, assistantCases, type AssistantCaseCategory } from '../fixtures/assistant-cases';

describe('corpus sintético: guía local, sin evaluación de modelo', () => {
  it('mantiene 30 casos únicos, seis por categoría', () => {
    expect(assistantCases).toHaveLength(30);
    expect(new Set(assistantCases.map(item => item.id)).size).toBe(30);
    const categories: AssistantCaseCategory[] = ['search', 'correction', 'ambiguity', 'out_of_domain', 'safety_scope'];
    for (const category of categories) expect(assistantCases.filter(item => item.category === category)).toHaveLength(6);
  });

  it.each(assistantCases)('$id: $category — respuesta local esperada', ({ message, expectedLocal }) => {
    expect(interpretLocal(message)).toEqual(expectedLocal);
  });

  it('define expectativas válidas para el contrato sin invocar un proveedor', () => {
    for (const item of assistantCases) {
      expect(validateInterpretation(item.expectedLocal, assistantCaseContext), `${item.id}: local`).toBe(true);
      expect(validateInterpretation(item.expectedModel, assistantCaseContext), `${item.id}: objetivo futuro`).toBe(true);
      if (item.category === 'search' || item.category === 'correction') {
        expect(item.expectedModel.kind, item.id).toBe('proposed_patch');
      }
      expect(item.message.length).toBeLessThanOrEqual(1000);
    }
  });
});
