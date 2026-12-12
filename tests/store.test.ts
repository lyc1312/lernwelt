import { describe, expect, it } from 'vitest';
import { exportJson, getState, importJson, initialState, validate } from '../src/storage/store';

describe('local storage format', () => {
  it('rejects corrupted data', () => {
    expect(validate(null)).toBeNull();
    expect(validate({ version: 2 })).toBeNull();
    expect(validate('x')).toBeNull();
  });
  it('fills missing settings with defaults', () => {
    const v = validate({ version: 1, skills: {} })!;
    expect(v.audio.speechRate).toBeGreaterThan(0);
    expect(v.roundLength).toBe(5);
  });
  it('export → import round trip', () => {
    const json = exportJson();
    expect(importJson(json)).toBe(true);
    expect(getState().version).toBe(1);
    expect(importJson('{kaputt')).toBe(false);
  });
  it('stores no diagnosis fields', () => {
    const keys = Object.keys(initialState());
    expect(keys.join(',')).not.toMatch(/diagn|adhs|iq|score/i);
  });
});
