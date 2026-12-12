import { describe, expect, it, vi } from 'vitest';
import { AudioManager } from '../src/audio/AudioManager';

class FakeUtterance { text: string; voice: any; lang = ''; rate = 1; volume = 1; onend: any; onerror: any; constructor(t: string) { this.text = t; } }

function makeWin(voices: any[]) {
  const spoken: FakeUtterance[] = [];
  let cancelCount = 0;
  const synth = {
    getVoices: () => voices, speak: (u: FakeUtterance) => spoken.push(u), cancel: () => { cancelCount++; const cur = spoken[spoken.length - 1]; cur?.onerror?.({ error: 'interrupted' }); },
    paused: false, resume: () => {}, addEventListener: () => {},
  };
  const win: any = { speechSynthesis: synth, document: { addEventListener: () => {}, visibilityState: 'visible' }, addEventListener: () => {} };
  (globalThis as any).SpeechSynthesisUtterance = FakeUtterance;
  return { win, spoken, cancels: () => cancelCount };
}
const V = (name: string, lang: string, local = true) => ({ name, lang, localService: local, voiceURI: name });

describe('AudioManager', () => {
  it('prefers Austrian German, then German; never an English voice', () => {
    const { win } = makeWin([V('Eng', 'en-US'), V('Anna', 'de-DE'), V('Lisa', 'de-AT')]);
    const a = new AudioManager(win);
    expect(a.germanVoices()[0].name).toBe('Lisa');
    const { win: w2 } = makeWin([V('Eng', 'en-US')]);
    const b = new AudioManager(w2);
    expect(b.hasGermanVoice).toBe(false);
  });
  it('returns unavailable instead of speaking with a non-German voice', async () => {
    const { win, spoken } = makeWin([V('Eng', 'en-GB')]);
    const a = new AudioManager(win);
    expect(await a.speak('Hallo')).toBe('unavailable');
    expect(spoken.filter((u) => u.text === 'Hallo')).toHaveLength(0);
  });
  it('a new instruction cancels the old one; late events of the old one are ignored', async () => {
    const { win, spoken } = makeWin([V('Anna', 'de-DE')]);
    const a = new AudioManager(win);
    const p1 = a.speak('Erste Aufgabe');
    await Promise.resolve(); await Promise.resolve();
    const p2 = a.speak('Zweite Aufgabe');
    expect(await p1).toBe('cancelled');
    await Promise.resolve(); await Promise.resolve();
    const second = spoken.find((u) => u.text === 'Zweite Aufgabe')!;
    const first = spoken.find((u) => u.text === 'Erste Aufgabe');
    first?.onend?.(); // stale event must not resolve the new playback
    expect(a.busy).toBe(true);
    second.onend();
    expect(await p2).toBe('done');
    expect(a.busy).toBe(false);
  });
  it('stop() cancels speech and resets busy state', async () => {
    const { win, cancels } = makeWin([V('Anna', 'de-DE')]);
    const a = new AudioManager(win);
    const p = a.speak('Hallo');
    await Promise.resolve(); await Promise.resolve();
    a.stop();
    expect(await p).toBe('cancelled');
    expect(a.busy).toBe(false);
    expect(cancels()).toBeGreaterThan(0);
  });
  it('safety timeout resolves even if the engine never fires onend', async () => {
    vi.useFakeTimers();
    const { win } = makeWin([V('Anna', 'de-DE')]);
    const a = new AudioManager(win);
    const p = a.speak('Kurz');
    await vi.advanceTimersByTimeAsync(20000);
    expect(await p).toBe('done');
    vi.useRealTimers();
  });
  it('tones without unlocked AudioContext report unavailable (UI then shows re-activation)', async () => {
    const { win } = makeWin([V('Anna', 'de-DE')]);
    const a = new AudioManager(win);
    expect(await a.tones([{ f: 440, d: 0.2 }])).toBe('unavailable');
    expect(a.blocked).toBe(true);
  });
});
