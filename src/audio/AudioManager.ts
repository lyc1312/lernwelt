/**
 * Central audio controller. ALL sound in the app goes through this singleton.
 *
 * Guarantees:
 *  - only one thing plays at a time (every play call stops the previous one),
 *  - every playback has a token; late events of an old playback are ignored,
 *  - audio stops when the page is hidden / left (visibilitychange, pagehide),
 *  - speech never hangs forever (safety timeout resolves the promise),
 *  - tones are scheduled on the AudioContext clock with short fades (no clicks).
 *
 * No external speech service is used. Only voices installed on the device.
 */

export type PlayResult = 'done' | 'cancelled' | 'unavailable' | 'error';

export interface AudioSettings {
  speechRate: number; // 0.6 .. 1.2
  speechVolume: number; // 0..1
  toneVolume: number; // 0..1
  sfxVolume: number; // 0..1
  voiceURI?: string;
}

export const DEFAULT_AUDIO: AudioSettings = { speechRate: 0.9, speechVolume: 1, toneVolume: 0.6, sfxVolume: 0.4 };

type Listener = (s: { busy: boolean; blocked: boolean }) => void;

export class AudioManager {
  private ctx: AudioContext | null = null;
  private token = 0;
  private nodes: { osc: OscillatorNode; gain: GainNode }[] = [];
  private timers: ReturnType<typeof setTimeout>[] = [];
  private voice: SpeechSynthesisVoice | null = null;
  private voicesReady = false;
  private listeners = new Set<Listener>();
  busy = false;
  blocked = false;
  settings: AudioSettings = { ...DEFAULT_AUDIO };

  constructor(private win: (Window & typeof globalThis) | undefined = typeof window !== 'undefined' ? window : undefined) {
    if (!this.win) return;
    const synth = this.synth;
    if (synth) {
      this.pickVoice();
      synth.addEventListener?.('voiceschanged', () => this.pickVoice());
    }
    this.win.document?.addEventListener('visibilitychange', () => {
      if (this.win!.document.visibilityState === 'hidden') this.stop();
    });
    this.win.addEventListener('pagehide', () => this.stop());
  }

  private get synth(): SpeechSynthesis | undefined {
    return this.win && 'speechSynthesis' in this.win ? this.win.speechSynthesis : undefined;
  }

  subscribe(l: Listener) {
    this.listeners.add(l);
    return () => void this.listeners.delete(l);
  }
  private emit() {
    this.listeners.forEach((l) => l({ busy: this.busy, blocked: this.blocked }));
  }
  private setBusy(b: boolean) {
    if (this.busy !== b) { this.busy = b; this.emit(); }
  }

  /** German voices available on this device, best first. */
  germanVoices(): SpeechSynthesisVoice[] {
    const all = this.synth?.getVoices?.() ?? [];
    const de = all.filter((v) => v.lang?.toLowerCase().replace('_', '-').startsWith('de'));
    const score = (v: SpeechSynthesisVoice) => {
      const l = v.lang.toLowerCase().replace('_', '-');
      return (l === 'de-at' ? 30 : l === 'de-de' ? 20 : 10) + (v.localService ? 5 : 0);
    };
    return de.sort((a, b) => score(b) - score(a));
  }

  pickVoice() {
    const list = this.germanVoices();
    this.voicesReady = (this.synth?.getVoices?.() ?? []).length > 0;
    this.voice = list.find((v) => v.voiceURI === this.settings.voiceURI) ?? list[0] ?? null;
  }

  get voiceName(): string | null { return this.voice ? `${this.voice.name} (${this.voice.lang})` : null; }
  get speechAvailable(): boolean { return !!this.synth; }
  get hasGermanVoice(): boolean { if (!this.voice) this.pickVoice(); return !!this.voice; }

  applySettings(s: Partial<AudioSettings>) {
    this.settings = { ...this.settings, ...s };
    this.pickVoice();
  }

  /** Must be called inside a user gesture (e.g. "Lernen starten"). */
  async unlock(): Promise<void> {
    try {
      const AC = this.win?.AudioContext ?? (this.win as any)?.webkitAudioContext;
      if (AC && !this.ctx) this.ctx = new AC();
      if (this.ctx && this.ctx.state === 'suspended') await this.ctx.resume();
      // iOS Safari needs one speak() call inside a gesture to enable speech.
      const synth = this.synth;
      if (synth) {
        const u = new SpeechSynthesisUtterance(' ');
        u.volume = 0;
        synth.speak(u);
      }
      this.blocked = false;
    } catch {
      this.blocked = true;
    }
    this.emit();
  }

  /** Stop everything that is playing right now. */
  stop() {
    this.token++;
    this.timers.forEach(clearTimeout);
    this.timers = [];
    try { this.synth?.cancel(); } catch { /* ignore */ }
    const now = this.ctx?.currentTime ?? 0;
    for (const { osc, gain } of this.nodes) {
      try {
        gain.gain.cancelScheduledValues(now);
        gain.gain.setTargetAtTime(0, now, 0.01);
        osc.stop(now + 0.05);
      } catch { /* already stopped */ }
    }
    this.nodes = [];
    this.setBusy(false);
  }

  private async waitForVoices(): Promise<void> {
    if (this.voicesReady || !this.synth) return;
    await new Promise<void>((res) => {
      const t = setTimeout(res, 1200);
      this.synth!.addEventListener?.('voiceschanged', () => { clearTimeout(t); res(); }, { once: true } as any);
    });
    this.pickVoice();
  }

  /** Speak German text. Cancels anything currently playing. */
  async speak(text: string): Promise<PlayResult> {
    this.stop();
    const my = this.token;
    const synth = this.synth;
    if (!synth || !text.trim()) return 'unavailable';
    await this.waitForVoices();
    if (my !== this.token) return 'cancelled';
    if (!this.voice) return 'unavailable'; // never fall back to an English voice
    return new Promise<PlayResult>((resolve) => {
      let finished = false;
      const finish = (r: PlayResult) => {
        if (finished) return;
        finished = true;
        if (my === this.token) this.setBusy(false);
        resolve(my === this.token ? r : 'cancelled');
      };
      const u = new SpeechSynthesisUtterance(text);
      u.voice = this.voice;
      u.lang = this.voice!.lang;
      u.rate = this.settings.speechRate;
      u.volume = this.settings.speechVolume;
      u.onend = () => finish('done');
      u.onerror = (e: any) => finish(e?.error === 'interrupted' || e?.error === 'canceled' ? 'cancelled' : 'error');
      // Safety net: some engines never fire onend.
      const est = 1500 + (text.length * 95) / this.settings.speechRate;
      this.timers.push(setTimeout(() => finish('done'), est + 4000));
      this.setBusy(true);
      try {
        synth.speak(u);
        // Chrome sometimes starts paused after a cancel()
        if (synth.paused) synth.resume();
      } catch {
        finish('error');
      }
    });
  }

  /** Play a tone sequence scheduled on the audio clock. Durations in seconds. */
  async tones(seq: { f: number; d: number }[], gap = 0.35, volume = this.settings.toneVolume): Promise<PlayResult> {
    this.stop();
    const my = this.token;
    const ctx = this.ctx;
    if (!ctx) { this.blocked = true; this.emit(); return 'unavailable'; }
    if (ctx.state === 'suspended') { try { await ctx.resume(); } catch { return 'error'; } }
    if (my !== this.token) return 'cancelled';
    let t = ctx.currentTime + 0.08;
    for (const { f, d } of seq) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.35 * volume, t + 0.02); // 20 ms fade-in: no click
      gain.gain.setValueAtTime(0.35 * volume, t + d - 0.03);
      gain.gain.linearRampToValueAtTime(0, t + d); // fade-out
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + d + 0.02);
      osc.onended = () => { try { osc.disconnect(); gain.disconnect(); } catch { /* */ } };
      this.nodes.push({ osc, gain });
      t += d + gap;
    }
    this.setBusy(true);
    const total = (t - ctx.currentTime) * 1000;
    return new Promise((resolve) => {
      this.timers.push(setTimeout(() => {
        if (my === this.token) { this.nodes = []; this.setBusy(false); resolve('done'); } else resolve('cancelled');
      }, total));
    });
  }

  /** Very soft, short feedback chime (never during speech; caller awaits it). */
  chime(kind: 'ok' | 'soft' = 'ok'): Promise<PlayResult> {
    const seq = kind === 'ok' ? [{ f: 660, d: 0.12 }, { f: 880, d: 0.18 }] : [{ f: 440, d: 0.15 }];
    return this.tones(seq, 0.02, this.settings.sfxVolume);
  }
}

export const audio = new AudioManager();
