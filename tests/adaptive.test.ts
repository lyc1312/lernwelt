import { describe, expect, it } from 'vitest';
import { DEFAULT_RULES, hypothesis, newSkill, record, setLevel } from '../src/adaptive/adaptive';
import type { Level, Outcome } from '../src/core/types';

const L: Level[] = [1, 2, 3, 4, 5];
const run = (os: Outcome[], start: Level = 2) => {
  let s = newSkill(start); const changes: number[] = [];
  for (const o of os) { const r = record(s, o, L); s = r.state; changes.push(r.changed); }
  return { s, changes };
};

describe('adaptive system', () => {
  it('never changes level after a single answer', () => {
    expect(run(['notyet']).s.level).toBe(2);
    expect(run(['independent']).s.level).toBe(2);
  });
  it('goes up one step after enough independent answers in the window', () => {
    const { s, changes } = run(Array(6).fill('independent'));
    expect(s.level).toBe(3); expect(changes.filter((c) => c !== 0)).toEqual([1]);
    expect(s.window).toEqual([]); // window resets after change
  });
  it('goes down after repeated "not yet", never below the minimum', () => {
    expect(run(['notyet', 'notyet', 'notyet', 'notyet', 'helped', 'helped']).s.level).toBe(1);
    expect(run(Array(12).fill('notyet'), 1).s.level).toBe(1);
  });
  it('skips are neutral', () => {
    const { s } = run([...Array(10).fill('skipped')]);
    expect(s.level).toBe(2); expect(hypothesis(s)).toBe('zuWenigDaten');
  });
  it('helped answers suggest more help, no level change', () => {
    const { s } = run(['helped', 'helped', 'helped', 'independent', 'independent', 'helped']);
    expect(s.level).toBe(2); expect(hypothesis({ ...s }, DEFAULT_RULES)).toBe('mehrHilfe');
  });
  it('respects disabled automatic adaptation', () => {
    let s = newSkill(2);
    for (let i = 0; i < 10; i++) s = record(s, 'independent', L, { ...DEFAULT_RULES, enabled: false }).state;
    expect(s.level).toBe(2); expect(s.independent).toBe(10);
  });
  it('manual level change remembers the highest tried level', () => {
    const s = setLevel(setLevel(newSkill(1), 5), 2);
    expect(s.level).toBe(2); expect(s.highestTried).toBe(5);
  });
  it('max level is capped', () => { expect(run(Array(30).fill('independent'), 4).s.level).toBe(5); });
});
