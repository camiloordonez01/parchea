import { describe, expect, it } from 'vitest';
import { validatePreferences } from '../../src/domain/validate-preferences';
import { demoContext, preferences } from '../fixtures/temporal-context';
import type { PreferenceDraft } from '../../src/domain/model';

const validate = (patch: PreferenceDraft = {}) => validatePreferences({ ...preferences(), ...patch }, demoContext);
const invalid = (patch: PreferenceDraft, field: string) => {
  const result = validate(patch);
  expect(result).toMatchObject({ valid: false, errors: expect.arrayContaining([expect.objectContaining({ field })]) });
  expect(result).not.toHaveProperty('preferences');
};
describe('validatePreferences · HU1', () => {
  it('requires entry confirmation and company, while optional preferences remain unrestricted', () => {
    invalid({ organizerAdultConfirmed: false }, 'organizerAdultConfirmed');
    expect(validatePreferences({}, demoContext)).toMatchObject({ valid: false });
    expect(validate({ budget: undefined, requiredConditions: undefined })).toMatchObject({ valid: true, preferences: { budget: 'unlimited', requiredConditions: [] } });
    invalid({ company: undefined }, 'company');
  });
  it.each(['solo', 'pareja'] as const)('normalizes automatic size for %s', company => {
    expect(validate({ company, groupSize: 11, age: company === 'solo' ? 'no-indicado' : { menor: 22, mayor: 22 } }))
      .toMatchObject({ valid: true, preferences: { groupSize: company === 'solo' ? 1 : 2 } });
  });
  it.each([1, 13, 2.5, NaN])('rejects invalid collective size %s', groupSize => invalid({ company: 'amigos', groupSize, age: { menor: 20, mayor: 30 } }, 'groupSize'));
  it.each([{ menor: 35, mayor: 22 }, { menor: -1, mayor: 30 }, { menor: 5.5, mayor: 30 }, { menor: 12, mayor: 17 }, { menor: 20 }, { mayor: 30 }])
    ('rejects invalid/incomplete collective age %j', age => invalid({ company: 'familia', groupSize: 3, age }, 'age'));
  it('accepts equal ages and requires the participating adult', () => {
    expect(validate({ company: 'pareja', age: { menor: 22, mayor: 22 } })).toMatchObject({ valid: true });
    invalid({ company: 'pareja', age: 'no-indicado' }, 'age');
    invalid({ company: 'solo', age: { menor: 20, mayor: 30 } }, 'age');
    expect(validate({ age: 'no-indicado' })).toMatchObject({ valid: true, preferences: { age: 'no-indicado' } });
  });
  it.each([['rest', 'desconectarme', null], ['activate', 'divertirme', 'high'], ['new', 'descubrir', null], ['variety', 'variety', null]] as const)
    ('resolves rescue %s', (rescue, intent, preferredEnergy) => expect(validate({ intent: 'unsure', rescue })).toMatchObject({ valid: true, preferences: { intent, preferredEnergy } }));
  it('allows an unspecified intention and still requires adult branch and separate confirmation', () => {
    expect(validate({ intent: 'unsure' })).toMatchObject({ valid: true, preferences: { intent: 'variety' } });
    invalid({ intent: 'adult' }, 'adultChoice');
    invalid({ intent: 'adult', adultChoice: { branch: 'coqueteo', everyoneAdultConfirmed: false } }, 'adultChoice');
    invalid({ intent: 'adult', adultChoice: { branch: 'intimidad', everyoneAdultConfirmed: true } }, 'adultChoice');
    expect(validate({ company: 'pareja', age: { menor: 20, mayor: 22 }, intent: 'adult', adultChoice: { branch: 'intimidad', everyoneAdultConfirmed: true } }))
      .toMatchObject({ valid: true, preferences: { intent: 'intimidad' } });
    expect(validate({ intent: 'romantico', adultChoice: { branch: 'coqueteo', everyoneAdultConfirmed: true } })).toMatchObject({ valid: true, preferences: { adultChoice: null } });
  });
  it.each([{ selectedDate: '2027-01-24' }, { selectedDate: '2027-02-30', dateMode: 'pick' }, { selectedDate: '2027-01-17' }, { maxDurationMinutes: 90 }, { exactStartMinute: 1080, slot: 'afternoon' }] as PreferenceDraft[])
    ('rejects temporal mismatch %j', patch => expect(validate(patch)).toMatchObject({ valid: false }));
  it('accepts window endpoints, normalizes now and rejects invalid context', () => {
    expect(validate({ dateMode: 'pick', selectedDate: '2027-01-23' })).toMatchObject({ valid: true });
    expect(validate({ dateMode: 'now', selectedDate: 'stale', slot: 'morning' })).toMatchObject({ valid: true, preferences: { selectedDate: '2027-01-16', slot: null, exactStartMinute: 1080 } });
    expect(validatePreferences(preferences(), { ...demoContext, referenceInstant: 'bad' })).toMatchObject({ valid: false });
  });
  it('validates cap and conditions; canonicalizes duplicate conditions', () => {
    invalid({ budget: { cap: 123 } } as unknown as PreferenceDraft, 'budget');
    invalid({ requiredConditions: ['unknown'] } as unknown as PreferenceDraft, 'requiredConditions');
    expect(validate({ requiredConditions: ['indoors', 'noAlcohol', 'indoors'] })).toMatchObject({ valid: true, preferences: { requiredConditions: ['noAlcohol', 'indoors'] } });
  });
  it('can explore with only an adult organizer and company', () => {
    expect(validatePreferences({ organizerAdultConfirmed: true, company: 'solo' }, demoContext)).toMatchObject({ valid: true, preferences: { groupSize: 1, age: null, dateMode: 'any', selectedDate: null, slot: null, exactStartMinute: null, maxDurationMinutes: null, budget: 'unlimited', requiredConditions: [], intent: 'variety', experienceKind: 'all' } });
  });
  it('allows a numeric solo age and omitted collective ages', () => {
    expect(validate({ age: 29 })).toMatchObject({ valid: true, preferences: { age: 29 } });
    expect(validate({ company: 'familia', groupSize: 4, age: undefined })).toMatchObject({ valid: true, preferences: { age: null } });
  });
  it.each([17, 121, 18.5, NaN])('rejects invalid solo age %s when provided', age => invalid({ age }, 'age'));
  it('discards stale temporal restrictions when the date is flexible', () => {
    expect(validate({ dateMode: 'any', selectedDate: '2020-01-01', slot: 'morning', exactStartMinute: 400, maxDurationMinutes: null })).toMatchObject({ valid: true, preferences: { selectedDate: null, slot: null, exactStartMinute: null, maxDurationMinutes: null } });
    expect(validate({ slot: null })).toMatchObject({ valid: true, preferences: { slot: null } });
  });
});
