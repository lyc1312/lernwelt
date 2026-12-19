import { Component, useEffect, useState, type ReactNode } from 'react';
import { audio } from '../audio/AudioManager';
import { INK } from '../art/pictures';

/** Friendly companion "Lumi" (a small owl). Static by default – no permanent animation. */
export function Mascot({ size = 72, mood = 'froh' }: { size?: number; mood?: 'froh' | 'denkt' }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden className="mascot">
      <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
        <path d="M22 30 L30 12 L42 26 Z M78 30 L70 12 L58 26 Z" fill="#9b84c9" />
        <ellipse cx={50} cy={58} rx={34} ry={36} fill="#b9a3e3" />
        <ellipse cx={50} cy={68} rx={20} ry={20} fill="#efe6fb" />
        <circle cx={37} cy={44} r={12} fill="#fff" /><circle cx={63} cy={44} r={12} fill="#fff" />
        <circle cx={mood === 'denkt' ? 40 : 38} cy={mood === 'denkt' ? 41 : 45} r={5} fill={INK} />
        <circle cx={mood === 'denkt' ? 66 : 64} cy={mood === 'denkt' ? 41 : 45} r={5} fill={INK} />
        <path d="M45 54 L55 54 L50 62 Z" fill="#f2b233" />
        <path d="M18 60 C10 70 14 82 24 84 M82 60 C90 70 86 82 76 84" fill="none" />
      </g>
    </svg>
  );
}

export function useAudioState() {
  const [s, set] = useState({ busy: audio.busy, blocked: audio.blocked });
  useEffect(() => audio.subscribe(set), []);
  return s;
}

/* Simple line icons (self-made). */
const ICONS: Record<string, string> = {
  speaker: 'M4 9 H8 L13 5 V19 L8 15 H4 Z M16 9 C17.5 10.5 17.5 13.5 16 15 M18.5 6.5 C21.5 9.5 21.5 14.5 18.5 17.5',
  back: 'M15 5 L8 12 L15 19',
  help: 'M9 9 C9 6 15 6 15 9 C15 11 12 11.5 12 14 M12 17.5 V18',
  pause: 'M8 5 V19 M16 5 V19',
  play: 'M8 5 L19 12 L8 19 Z',
  skip: 'M6 5 L14 12 L6 19 M17 5 V19',
  home: 'M4 11 L12 4 L20 11 M6 10 V20 H18 V10',
  lock: 'M7 11 V8 C7 4 17 4 17 8 V11 M5 11 H19 V20 H5 Z',
  check: 'M5 12 L10 17 L19 7',
  next: 'M5 12 H19 M13 6 L19 12 L13 18',
  replay: 'M5 12 A7 7 0 1 0 8 6 M8 2 V6 H4',
  move: 'M12 4 A2 2 0 1 1 12 8 A2 2 0 1 1 12 4 M12 8 V14 M8 11 L16 11 M12 14 L8 20 M12 14 L16 20',
  star: 'M12 3 L14.6 9 L21 9.3 L16 13.4 L17.8 20 L12 16.3 L6.2 20 L8 13.4 L3 9.3 L9.4 9 Z',
};
export function Icon({ name, size = 28 }: { name: keyof typeof ICONS | string; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      <path d={ICONS[name]} />
    </svg>
  );
}

export function IconButton({ icon, label, onClick, className = '', disabled }: { icon: string; label: string; onClick: () => void; className?: string; disabled?: boolean }) {
  return (
    <button type="button" className={`icon-btn ${className}`} onClick={onClick} aria-label={label} title={label} disabled={disabled}>
      <Icon name={icon} />
    </button>
  );
}

export function SpeakerButton({ text, extra, big }: { text: string; extra?: () => void; big?: boolean }) {
  const { busy } = useAudioState();
  return (
    <button type="button" className={`icon-btn speaker ${busy ? 'active' : ''} ${big ? 'big' : ''}`} aria-label="Anhören" title="Anhören"
      onClick={async () => { const r = await audio.speak(text); if (r === 'done' && extra) extra(); }}>
      <Icon name="speaker" size={big ? 34 : 28} />
    </button>
  );
}

/** Error boundary: one broken task never crashes the app. No technical text for children. */
export const errorLog: { at: string; msg: string }[] = [];
export class SafeArea extends Component<{ children: ReactNode; onSkip?: () => void; resetKey?: string }, { err: boolean }> {
  state = { err: false };
  static getDerivedStateFromError() { return { err: true }; }
  componentDidCatch(e: Error) { errorLog.push({ at: new Date().toISOString(), msg: String(e?.stack ?? e).slice(0, 400) }); }
  componentDidUpdate(prev: { resetKey?: string }) { if (prev.resetKey !== this.props.resetKey && this.state.err) this.setState({ err: false }); }
  render() {
    if (!this.state.err) return this.props.children;
    return (
      <div className="soft-error">
        <Mascot mood="denkt" />
        <p>Diese Aufgabe klappt gerade nicht. Wir nehmen einfach eine andere.</p>
        {this.props.onSkip && <button className="btn primary" onClick={() => { this.setState({ err: false }); this.props.onSkip!(); }}>Weiter</button>}
      </div>
    );
  }
}

export const PRAISE = [
  'Das hast du geschafft!', 'Super gemacht!', 'Du hast gut aufgepasst.', 'Du hast genau hingeschaut.', 'Das war eine gute Idee.', 'Prima, du hast nicht aufgegeben.', 'Toll, du hast die Regel entdeckt.',
];
export const RETRY = ['Schau noch einmal genau hin.', 'Probier es noch einmal.', 'Fast! Versuch es noch einmal.', 'Hmm, schau noch einmal.'];
export const pickText = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];
