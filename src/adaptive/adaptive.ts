import type { Level, Outcome } from '../core/types';

/**
 * Transparent, rule-based difficulty adaptation – one independent state per activity.
 * There is NO global rating of the child. States below are hypotheses of the learning
 * system about a task, not statements about the child.
 */
export interface SkillState {
  level: Level;
  /** Outcomes since the last level change (most recent last). */
  window: Outcome[];
  total: number;
  independent: number;
  helped: number;
  notyet: number;
  skipped: number;
  highestTried: Level;
  lastPlayed?: number;
}

export interface AdaptRules {
  enabled: boolean;
  windowSize: number; // compare only the last N comparable tasks
  upIndependent: number; // >= this many independent in window → suggest harder
  downNotYet: number; // >= this many "not yet" in window → suggest easier
  helpNeeded: number; // >= this many "helped" → keep level, offer more help
}

export const DEFAULT_RULES: AdaptRules = { enabled: true, windowSize: 6, upIndependent: 5, downNotYet: 4, helpNeeded: 3 };

export type Hypothesis = 'zuLeicht' | 'passend' | 'mehrHilfe' | 'zuSchwer' | 'zuWenigDaten';

export const HYPOTHESIS_TEXT: Record<Hypothesis, string> = {
  zuLeicht: 'Diese Aufgaben gelingen meist selbstständig – eine höhere Stufe könnte passen.',
  passend: 'Die Aufgaben scheinen angemessen herausfordernd zu sein.',
  mehrHilfe: 'Bei diesen Aufgaben waren Hilfestellungen hilfreich.',
  zuSchwer: 'Diese Stufe ist momentan möglicherweise noch zu schwierig – eine leichtere Stufe kann helfen.',
  zuWenigDaten: 'Noch zu wenige Aufgaben für eine Einschätzung.',
};

export function newSkill(level: Level = 1): SkillState {
  return { level, window: [], total: 0, independent: 0, helped: 0, notyet: 0, skipped: 0, highestTried: level };
}

export function hypothesis(s: SkillState, r: AdaptRules = DEFAULT_RULES): Hypothesis {
  // Skips are neutral: a skipped task says nothing about ability.
  const w = s.window.filter((o) => o !== 'skipped').slice(-r.windowSize);
  if (w.length < r.windowSize) return 'zuWenigDaten';
  const c = (o: Outcome) => w.filter((x) => x === o).length;
  if (c('independent') >= r.upIndependent) return 'zuLeicht';
  if (c('notyet') >= r.downNotYet) return 'zuSchwer';
  if (c('helped') >= r.helpNeeded) return 'mehrHilfe';
  return 'passend';
}

export interface RecordResult { state: SkillState; changed: 0 | 1 | -1 }

/** Record one outcome; may change the level by at most one step. */
export function record(s: SkillState, o: Outcome, levels: Level[], r: AdaptRules = DEFAULT_RULES, now = Date.now()): RecordResult {
  const next: SkillState = {
    ...s,
    window: [...s.window, o].slice(-20),
    total: s.total + 1,
    independent: s.independent + (o === 'independent' ? 1 : 0),
    helped: s.helped + (o === 'helped' ? 1 : 0),
    notyet: s.notyet + (o === 'notyet' ? 1 : 0),
    skipped: s.skipped + (o === 'skipped' ? 1 : 0),
    lastPlayed: now,
  };
  if (!r.enabled) return { state: next, changed: 0 };
  const h = hypothesis(next, r);
  const max = Math.max(...levels) as Level;
  const min = Math.min(...levels) as Level;
  if (h === 'zuLeicht' && next.level < max) return { state: setLevel(next, (next.level + 1) as Level), changed: 1 };
  if (h === 'zuSchwer' && next.level > min) return { state: setLevel(next, (next.level - 1) as Level), changed: -1 };
  return { state: next, changed: 0 };
}

/** Manual change by parent or child. Resets the comparison window. */
export function setLevel(s: SkillState, level: Level): SkillState {
  return { ...s, level, window: [], highestTried: (Math.max(s.highestTried, level) as Level) };
}
