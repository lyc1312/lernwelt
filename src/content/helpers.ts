import { int, shuffle, type Rng } from '../core/rng';
import type { ChoiceTask, ColorKind, ShapeKind, SizeKind, Visual } from '../core/types';
import { PICS } from '../art/pictures';

export const SHAPES: ShapeKind[] = ['kreis', 'quadrat', 'dreieck', 'stern', 'herz', 'raute'];
export const COLORS_K: ColorKind[] = ['rot', 'blau', 'gelb', 'gruen', 'lila'];
export const SIZES: SizeKind[] = ['klein', 'mittel', 'gross'];

export const SHAPE_WORD: Record<ShapeKind, string> = { kreis: 'Kreis', quadrat: 'Quadrat', dreieck: 'Dreieck', stern: 'Stern', herz: 'Herz', raute: 'Raute' };

const ZAHL = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf'];
/** Number word for small numbers (TTS reads digits correctly in German, words used for 0–12). */
export const zahlWort = (n: number) => (n >= 0 && n <= 12 ? ZAHL[n] : String(n));

/** "1 Apfel" / "3 Äpfel" with correct plural. */
export function countNoun(n: number, pic: string): string {
  const p = PICS[pic];
  if (n === 1) return `${p.article === 'die' ? 'eine' : 'ein'} ${p.word}`;
  return `${n} ${p.plural}`;
}

/** n distinct numeric options around `correct`, all within [min,max]. Returns options + correct index. */
export function numberOptions(r: Rng, correct: number, count: number, min: number, max: number, spread = 3) {
  const set = new Set<number>([correct]);
  let guard = 0;
  while (set.size < count && guard++ < 500) {
    const d = int(r, -spread, spread);
    const v = correct + (d === 0 ? 1 : d);
    if (v >= min && v <= max) set.add(v);
  }
  // widen if range too small
  for (let v = min; set.size < count && v <= max; v++) set.add(v);
  const opts = shuffle(r, [...set]);
  return { options: opts.map((v): Visual => ({ t: 'num', value: v })), correct: [opts.indexOf(correct)], labels: opts.map(String) };
}

export function choice(partial: Omit<ChoiceTask, 'kind'>): ChoiceTask {
  const task: ChoiceTask = { kind: 'choice', ...partial };
  // Zahlenkarten bekommen automatisch einen Lautsprecher, der nur die Zahl vorliest
  // (verrät nie, welche Karte richtig ist – das Kind muss trotzdem zählen/rechnen).
  if (!task.optionSpeech && task.options.length > 0 && task.options.every((v) => v.t === 'num')) {
    task.optionSpeech = task.options.map((v) => (v.t !== 'num' ? '' : typeof v.value === 'number' ? zahlWort(v.value) : String(v.value)));
  }
  return task;
}

/** Put the correct visual among distractors, shuffled. */
export function withCorrect(r: Rng, correct: Visual, distractors: Visual[], labels?: { correct: string; distractors: string[] }) {
  const items = shuffle(r, [{ v: correct, ok: true, l: labels?.correct }, ...distractors.map((v, i) => ({ v, ok: false, l: labels?.distractors[i] }))]);
  return {
    options: items.map((i) => i.v),
    correct: items.map((i, idx) => (i.ok ? idx : -1)).filter((i) => i >= 0),
    optionLabels: labels ? items.map((i) => i.l ?? '') : undefined,
  };
}

export const visKey = (v: Visual) => JSON.stringify(v);
