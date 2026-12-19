import { describe, expect, it } from 'vitest';
import { createSession, criteriaKey, explorationReducer } from '../../src/app/exploration-reducer';
import { recommend } from '../../src/domain/recommend';
import { catalogFixtures, contextFixtures, searchFixtures } from '../fixtures/scenarios';

const catalog = catalogFixtures.comparison;
const context = contextFixtures.demo;
const preferences = searchFixtures.standard;
const reduce = explorationReducer(context);

function resultsState() {
  const key = criteriaKey(catalog, preferences, context);
  const outcome = recommend(catalog, preferences, context);
  const summary = reduce({ ...createSession(), draft: preferences }, { type: 'review' });
  return reduce(summary, { type: 'results', outcome, criteriaKey: key });
}

describe('HU4 · refinamiento y continuidad de exploración', () => {
  it('canoniza la combinación y distingue energía/interacción de filtros estrictos', () => {
    const key = criteriaKey(catalog, preferences, context);
    expect(criteriaKey(catalog, { ...preferences, preferredEnergy: 'high' }, context)).not.toBe(key);
    expect(criteriaKey(catalog, { ...preferences, preferredInteraction: 'activity' }, context)).not.toBe(key);
    expect(criteriaKey(catalog, { ...preferences, maxDurationMinutes: 120 }, context)).not.toBe(key);
    expect(criteriaKey(catalog, preferences, context, ['paseo'])).not.toBe(key);
  });

  it('registra feedback, rechaza y retira una categoría sin relajar filtros', () => {
    const state = resultsState();
    const withFeedback = reduce(state, { type: 'feedback', feedback: { reason: 'price', criteriaKey: state.criteriaKey! } });
    expect(withFeedback.feedback).toHaveLength(1);
    const rejected = reduce(withFeedback, { type: 'reject-category', category: 'paseo' });
    expect(rejected.rejectedCategories).toEqual(['paseo']);
    expect(rejected.seenIds).toEqual([]);
    const restored = reduce(rejected, { type: 'restore-category', category: 'paseo' });
    expect(restored.rejectedCategories).toEqual([]);
    expect(restored.seenIds).toEqual([]);
  });

  it('conserva exclusiones para afinidad/duración/tipo y las limpia al cambiar un filtro principal', () => {
    const state = resultsState();
    const rejected = reduce(state, { type: 'reject-category', category: 'paseo' });
    const withFeedback = reduce({ ...rejected, criteriaKey: 'same' }, { type: 'feedback', feedback: { reason: 'price', criteriaKey: 'same' } });
    const energy = reduce(withFeedback, { type: 'change', patch: { preferredEnergy: 'high' } });
    expect(energy.rejectedCategories).toEqual(['paseo']);
    expect(energy.feedback).toHaveLength(1);
    const duration = reduce(withFeedback, { type: 'change', patch: { maxDurationMinutes: 120 } });
    expect(duration.rejectedCategories).toEqual(['paseo']);
    const kind = reduce(withFeedback, { type: 'change', patch: { experienceKind: 'event' } });
    expect(kind.rejectedCategories).toEqual(['paseo']);
    const budget = reduce(withFeedback, { type: 'change', patch: { budget: 'free' } });
    expect(budget.rejectedCategories).toEqual([]);
    expect(budget.feedback).toEqual([]);
  });

  it('limpia vistas y detalle al editar, conserva el contexto al volver y reinicia todo explícitamente', () => {
    const state = resultsState();
    const shown = reduce(state, { type: 'displayed', criteriaKey: state.criteriaKey!, ids: state.currentResults.map(item => item.experienceId) });
    const detail = shown.currentResults[0] && reduce(shown, { type: 'detail', experienceId: shown.currentResults[0].experienceId });
    expect(detail?.phase).toBe('detail');
    const back = reduce(detail!, { type: 'back-results' });
    expect(back.currentResults).toBe(shown.currentResults);
    expect(back.seenIds).toEqual(shown.seenIds);
    const edited = reduce(back, { type: 'change', patch: { preferredEnergy: 'high' } });
    expect(edited.phase).toBe('preferences');
    expect(edited.seenIds).toEqual([]);
    expect(edited.currentResults).toEqual([]);
    expect(reduce(edited, { type: 'reset' })).toEqual({ ...createSession(), revision: edited.revision + 1 });
  });

  it('distingue candidatos iniciales de agotamiento y permite restaurar el lote anterior', () => {
    const state = resultsState();
    const shown = reduce(state, { type: 'displayed', criteriaKey: state.criteriaKey!, ids: state.currentResults.map(item => item.experienceId) });
    const exhausted = recommend(catalog, preferences, context, [], shown.seenIds);
    expect(exhausted.status).toBe('results');
    const allSeen = catalog.experiences.map(item => item.id);
    expect(recommend(catalog, preferences, context, [], allSeen).status).toBe('exhausted');
    const restored = reduce(shown, { type: 'restore-previous' });
    expect(restored.currentResults).toEqual(shown.currentResults);
    expect(restored.phase).toBe('results');
  });
});
