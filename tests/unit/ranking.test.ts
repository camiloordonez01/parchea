import { describe, expect, it } from 'vitest';
import { rankEligible, scoreExperience } from '../../src/domain/ranking';
import { experience, preferences } from '../fixtures/temporal-context';

describe('ranking · HU1', () => {
  it('scores main/secondary without double counting and only verified preferences', () => {
    const e = experience('CT03', { primaryIntent: 'comer', secondaryIntents: ['comer', 'descubrir'], energy: 'high', interaction: 'activity', audienceAgeBands: ['18_24'] });
    const p = preferences({ intent: 'comer', preferredEnergy: 'high', preferredInteraction: 'activity', age: '18_24' });
    expect(scoreExperience(e, p)).toBe(135);
    expect(scoreExperience(e, { ...p, intent: 'descubrir' })).toBe(95);
    expect(scoreExperience(e, preferences({ intent: 'variety' }))).toBe(0);
    expect(scoreExperience({ ...e, primaryIntent: null, secondaryIntents: null, energy: null, interaction: null, audienceAgeBands: null }, p)).toBe(0);
    expect(scoreExperience(e, { ...p, age: { menor: 18, mayor: 24 } })).toBe(130);
  });
  it('breaks ties by ID code point regardless of input order or locale', () => {
    const items = ['a', 'Z', 'A', 'ä'].map(id => experience('CT03', { id, primaryIntent: null, secondaryIntents: null }));
    expect(rankEligible(items, preferences()).map(e => e.id)).toEqual(['A', 'Z', 'a', 'ä']);
    expect(rankEligible([...items].reverse(), preferences()).map(e => e.id)).toEqual(['A', 'Z', 'a', 'ä']);
  });
  it('diversifies variety then fills without filtering advisory audience or mutating candidates', () => {
    const items = ['A', 'B', 'C', 'D'].map((id, i) => experience('CT03', { id, category: i < 2 ? 'one' : 'two', audienceAgeBands: ['65_plus'] }));
    const original = [...items];
    expect(rankEligible(items, preferences({ intent: 'variety' })).slice(0, 3).map(e => e.id)).toEqual(['A', 'C', 'B']);
    expect(items).toEqual(original);
    expect(rankEligible(items, preferences()).length).toBe(4);
  });
});
