import type { Rng } from './rng';

export type Level = 1 | 2 | 3 | 4 | 5;
export const LEVEL_NAMES: Record<Level, string> = {
  1: 'Entdecken', 2: 'Verstehen', 3: 'Anwenden', 4: 'Kombinieren', 5: 'Rätseln',
};

export type ShapeKind = 'kreis' | 'quadrat' | 'dreieck' | 'stern' | 'herz' | 'raute';
export type ColorKind = 'rot' | 'blau' | 'gelb' | 'gruen' | 'lila';
export type SizeKind = 'klein' | 'mittel' | 'gross';

/** Everything that can be drawn on a task screen. */
export type Visual =
  | { t: 'pic'; name: string; color?: ColorKind; size?: SizeKind; sil?: boolean }
  | { t: 'group'; name: string; n: number; layout?: 'grid' | 'scatter' | 'wide' | 'tight' | 'plate'; seed?: number }
  | { t: 'shape'; shape: ShapeKind; color: ColorKind; size?: SizeKind; rot?: number; fill?: 'voll' | 'leer' }
  | { t: 'dots'; n: number; layout: 'dice' | 'frame5' | 'frame10' | 'scatter'; seed?: number }
  | { t: 'tens'; tens: number; ones: number }
  | { t: 'num'; value: number | string }
  | { t: 'text'; text: string; big?: boolean }
  | { t: 'row'; items: (Visual | null)[] }
  | { t: 'matrix'; cols: number; cells: (Visual | null)[] }
  | { t: 'poly'; cells: [number, number][]; color: ColorKind }
  | { t: 'scene'; scene: string }
  | { t: 'face'; emotion: Emotion }
  | { t: 'place'; obj: string; rel: 'auf' | 'unter' | 'neben' | 'in' | 'hinter' }
  | { t: 'claps'; n: number }
  | { t: 'tone'; label: string };

export type Emotion = 'froh' | 'traurig' | 'wuetend' | 'aengstlich' | 'ueberrascht' | 'ruhig';

export interface Feedback { ok: string; retry?: string }

interface BaseTask {
  /** Spoken + written instruction. */
  prompt: string;
  /** Optional shorter on-screen text (defaults to prompt). */
  promptText?: string;
  /** Short spoken explanation of the solution (hint ladder, last step). */
  explain?: string;
  /** Notes for parents shown in the parent overview / help panel. */
  parentNote?: string;
}

export interface ChoiceTask extends BaseTask {
  kind: 'choice';
  stimulus?: Visual;
  options: Visual[];
  /** Indices of correct options. If several, all must be found (multi-select). */
  correct: number[];
  multi?: boolean;
  /** Spoken label per option (read when tapped in explore mode / for screen readers). */
  optionLabels?: string[];
  /** Audio to play as part of the stimulus (e.g. tone pairs, spoken word). */
  audio?: AudioStim;
  bigOptions?: boolean;
  /** Any one of the correct options is accepted (open-ended choice, e.g. feelings). */
  anyOf?: boolean;
  /** Options become active only after the audio stimulus has been played completely. */
  waitForAudio?: boolean;
  /** Text spoken by a small speaker button on each answer card (does NOT count as an answer). */
  optionSpeech?: string[];
  /** Specific feedback after a correct answer (instead of general praise), e.g. "Richtig, das ist das Be." */
  okText?: string;
}

export interface OpenTask extends BaseTask {
  kind: 'open';
  stimulus: Visual;
  /** Progressive spoken scaffolds (hint ladder), last one is the full model. */
  scaffolds: string[];
  model: string;
}

export interface SequenceTask extends BaseTask {
  kind: 'sequence';
  grid: number; // grid size (3 => 3x3)
  sequence: number[];
  backwards: boolean;
}

export interface PicMemoryTask extends BaseTask {
  kind: 'picmemory';
  sequence: string[]; // picture names to remember in order
  pool: string[]; // shuffled answer pool (contains sequence)
}

export interface AudioSpanTask extends BaseTask {
  kind: 'audiospan';
  digits: number[];
  backwards: boolean;
}

export interface GoNoGoTask extends BaseTask {
  kind: 'gonogo';
  trials: { v: Visual; go: boolean }[];
  showMs: number;
  ruleVisualGo: Visual;
  ruleVisualNo: Visual;
}

export interface TraceTask extends BaseTask {
  kind: 'trace';
  path: string; // SVG path in 0..300 x 0..200 space, or a glyph
  glyph?: string;
}

export interface ArrowTask extends BaseTask {
  kind: 'arrows';
  size: number;
  start: [number, number];
  goal: [number, number];
  walls: [number, number][];
  maxSteps: number;
  optimal: number;
}

export type AudioStim =
  | { a: 'speak'; text: string }
  | { a: 'tones'; tones: { f: number; d: number }[]; gap: number };

export type Task = ChoiceTask | OpenTask | SequenceTask | PicMemoryTask | AudioSpanTask | GoNoGoTask | TraceTask | ArrowTask;

export type WorldId =
  | 'zahlen' | 'sprache' | 'buchstaben' | 'logik' | 'gedaechtnis' | 'konzentration'
  | 'bilder' | 'geraeusche' | 'schreiben' | 'gefuehle' | 'knobeln';

export interface Activity {
  id: string;
  world: WorldId;
  title: string;
  /** Förderdimension (descriptive, non-diagnostic). */
  dimension: string;
  goal: string;
  icon: Visual;
  levels: Level[];
  generate: (level: Level, rng: Rng) => Task;
  /** Content that still needs expert review before public release. */
  reviewNote?: string;
  /** Uses TTS for language-sensitive material → manual listening check pending. */
  ttsSensitive?: boolean;
}

export type Outcome = 'independent' | 'helped' | 'notyet' | 'skipped';
