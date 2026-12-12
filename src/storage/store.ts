import { useSyncExternalStore } from 'react';
import { DEFAULT_RULES, newSkill, record, setLevel, type AdaptRules, type SkillState } from '../adaptive/adaptive';
import { DEFAULT_AUDIO, type AudioSettings } from '../audio/AudioManager';
import type { Level, Outcome } from '../core/types';

/**
 * Local-only persistence (IndexedDB, fallback: memory). No server, no tracking.
 * No diagnoses or health data are ever stored – only learning progress and settings.
 */
export interface AppState {
  version: 1;
  childName: string; // optional, entered by parents, stays on this device
  audio: AudioSettings;
  rules: AdaptRules;
  roundLength: number; // tasks per round
  reduceMotion: boolean;
  skills: Record<string, SkillState>;
  parentNotes: { at: number; activity: string; outcome: Outcome }[];
  disabledActivities: string[];
}

export const initialState = (): AppState => ({
  version: 1,
  childName: '',
  audio: { ...DEFAULT_AUDIO },
  rules: { ...DEFAULT_RULES },
  roundLength: 5,
  reduceMotion: false,
  skills: {},
  parentNotes: [],
  disabledActivities: [],
});

const DB = 'lernwelt';
const STORE = 'kv';
const KEY = 'state';

function openDb(): Promise<IDBDatabase | null> {
  return new Promise((res) => {
    try {
      if (typeof indexedDB === 'undefined') return res(null);
      const req = indexedDB.open(DB, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => res(req.result);
      req.onerror = () => res(null);
      req.onblocked = () => res(null);
    } catch {
      res(null);
    }
  });
}

let db: IDBDatabase | null = null;
let state: AppState = initialState();
let saveTimer: ReturnType<typeof setTimeout> | null = null;
let lastError: string | null = null;
const listeners = new Set<() => void>();

export function validate(raw: unknown): AppState | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Partial<AppState>;
  if (r.version !== 1 || typeof r.skills !== 'object') return null;
  const base = initialState();
  return {
    ...base,
    ...r,
    audio: { ...base.audio, ...(r.audio ?? {}) },
    rules: { ...base.rules, ...(r.rules ?? {}) },
    skills: r.skills ?? {},
    parentNotes: Array.isArray(r.parentNotes) ? r.parentNotes.slice(-500) : [],
    disabledActivities: Array.isArray(r.disabledActivities) ? r.disabledActivities : [],
  } as AppState;
}

export async function loadState(): Promise<AppState> {
  db = await openDb();
  if (!db) return state;
  const raw = await new Promise<unknown>((res) => {
    try {
      const tx = db!.transaction(STORE, 'readonly');
      const q = tx.objectStore(STORE).get(KEY);
      q.onsuccess = () => res(q.result);
      q.onerror = () => res(null);
    } catch { res(null); }
  });
  const v = validate(raw);
  if (raw && !v) lastError = 'Gespeicherte Daten waren beschädigt und wurden nicht geladen.';
  if (v) state = v;
  emit();
  return state;
}

function persistSoon() {
  if (saveTimer) clearTimeout(saveTimer);
  // Debounced so saving never blocks an interaction.
  saveTimer = setTimeout(persistNow, 400);
}

export function persistNow() {
  saveTimer = null;
  if (!db) return;
  try {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(state, KEY);
    tx.onerror = () => { lastError = 'Speichern nicht möglich (Speicher voll?).'; };
  } catch {
    lastError = 'Speichern nicht möglich.';
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', () => saveTimer && persistNow());
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && saveTimer) persistNow(); });
}

function emit() { listeners.forEach((l) => l()); }

export function getState() { return state; }
export function getLastError() { return lastError; }

export function update(fn: (s: AppState) => AppState) {
  state = fn(state);
  emit();
  persistSoon();
}

export function useAppState(): AppState {
  return useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => state, () => state);
}

export function skillOf(id: string, levels: Level[]): SkillState {
  return state.skills[id] ?? newSkill(Math.min(...levels) as Level);
}

export function recordOutcome(id: string, levels: Level[], o: Outcome): 0 | 1 | -1 {
  const r = record(skillOf(id, levels), o, levels, state.rules);
  update((s) => ({
    ...s,
    skills: { ...s.skills, [id]: r.state },
    parentNotes: [...s.parentNotes, { at: Date.now(), activity: id, outcome: o }].slice(-500),
  }));
  return r.changed;
}

export function chooseLevel(id: string, levels: Level[], level: Level) {
  update((s) => ({ ...s, skills: { ...s.skills, [id]: setLevel(skillOf(id, levels), level) } }));
}

export function exportJson(): string {
  return JSON.stringify({ app: 'lernwelt', exportedAt: new Date().toISOString(), state }, null, 2);
}

export function importJson(text: string): boolean {
  try {
    const parsed = JSON.parse(text);
    const v = validate(parsed?.state ?? parsed);
    if (!v) return false;
    state = v;
    emit();
    persistNow();
    return true;
  } catch {
    return false;
  }
}

export async function deleteAll() {
  state = initialState();
  emit();
  try {
    db?.close();
    db = null;
    await new Promise<void>((res) => {
      const r = indexedDB.deleteDatabase(DB);
      r.onsuccess = r.onerror = r.onblocked = () => res();
    });
    if ('caches' in window) { /* app shell cache contains no personal data; kept for offline use */ }
  } catch { /* ignore */ }
  db = await openDb();
}
