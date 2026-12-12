import { int, pick, sample, shuffle } from '../core/rng';
import type { Activity, GoNoGoTask, Level, Visual } from '../core/types';
import { PICS, PIC_NAMES } from '../art/pictures';
import { COLORS_K, SHAPES, choice } from './helpers';

const ALL: Level[] = [1, 2, 3, 4, 5];
const NOUNS = PIC_NAMES.filter((n) => n !== 'kiste');

/* ===================== Gedächtniswelt ===================== */
function seq(r: () => number, len: number, cells: number) {
  const out: number[] = [];
  while (out.length < len) {
    const c = int(r, 0, cells - 1);
    if (out[out.length - 1] !== c) out.push(c);
  }
  return out;
}

const felder: Activity = {
  id: 'gedaechtnis.felder', world: 'gedaechtnis', title: 'Leuchtfelder', dimension: 'Räumliches Arbeitsgedächtnis',
  goal: 'Aufleuchtende Felder merken und in derselben Reihenfolge antippen.',
  icon: { t: 'dots', n: 4, layout: 'dice' }, levels: ALL,
  generate(level, r) {
    const grid = level <= 3 ? 3 : 4;
    const len = level + 1; // 2..6
    return { kind: 'sequence', prompt: 'Schau gut zu, welche Felder leuchten. Dann tippe sie in der gleichen Reihenfolge an.', promptText: 'Merk dir die Reihenfolge.', grid, sequence: seq(r, len, grid * grid), backwards: false, explain: 'Das war die Reihenfolge.' };
  },
};

const rueckwaerts: Activity = {
  id: 'gedaechtnis.rueckwaerts', world: 'gedaechtnis', title: 'Rückwärts-Felder', dimension: 'Arbeitsgedächtnis (Umordnen)',
  goal: 'Eine Folge merken und rückwärts wiedergeben – das letzte Feld zuerst.',
  icon: { t: 'text', text: '↩', big: true }, levels: [3, 4, 5],
  generate(level, r) {
    const len = level - 1; // 2..4
    return { kind: 'sequence', prompt: 'Jetzt wird es knifflig: Tippe die Felder rückwärts an. Das letzte Feld zuerst.', promptText: 'Rückwärts antippen!', grid: 3, sequence: seq(r, len, 9), backwards: true };
  },
};

const bilder: Activity = {
  id: 'gedaechtnis.bilder', world: 'gedaechtnis', title: 'Bilder merken', dimension: 'Visuelles Arbeitsgedächtnis',
  goal: 'Eine Bilderfolge merken und in der richtigen Reihenfolge wieder auswählen.',
  icon: { t: 'row', items: [{ t: 'pic', name: 'stern' }, { t: 'pic', name: 'ball' }] }, levels: ALL,
  generate(level, r) {
    const len = level + 1, poolN = [4, 5, 6, 8, 9][level - 1];
    const pool = sample(r, NOUNS, poolN);
    return { kind: 'picmemory', prompt: 'Merk dir die Bilder und ihre Reihenfolge.', sequence: pool.slice(0, len), pool: shuffle(r, pool) };
  },
};

const hoeren: Activity = {
  id: 'gedaechtnis.zahlenhoeren', world: 'gedaechtnis', title: 'Zahlen hören', dimension: 'Auditives Arbeitsgedächtnis',
  goal: 'Gehörte Zahlenfolgen behalten und eintippen.',
  icon: { t: 'text', text: '3 · 7', big: true }, levels: ALL,
  generate(level, r) {
    const len = level + 1;
    const digits: number[] = [];
    while (digits.length < len) { const d = int(r, 1, 9); if (!digits.includes(d)) digits.push(d); }
    return { kind: 'audiospan', prompt: 'Hör gut zu und merk dir die Zahlen. Dann tippe sie der Reihe nach.', promptText: 'Hör zu und tippe die Zahlen.', digits, backwards: false };
  },
};

export const GEDAECHTNIS: Activity[] = [felder, bilder, hoeren, rueckwaerts];

/* ===================== Konzentrationswelt ===================== */
const suchen: Activity = {
  id: 'konzentration.suchen', world: 'konzentration', title: 'Suchen & Finden', dimension: 'Selektive Aufmerksamkeit, visuelle Suche',
  goal: 'Alle passenden Dinge finden – mit immer mehr und ähnlicheren Ablenkern.',
  icon: { t: 'pic', name: 'stern' }, levels: ALL,
  generate(level, r) {
    if (level <= 2) {
      const n = level === 1 ? 6 : 9, k = level === 1 ? 2 : 3;
      const target = pick(r, NOUNS);
      const others = sample(r, NOUNS.filter((x) => x !== target), level === 1 ? 2 : 4);
      const items = shuffle(r, [...Array(k).fill(target), ...Array.from({ length: n - k }, (_, i) => others[i % others.length])]);
      const p = PICS[target];
      return choice({
        prompt: `Finde alle ${p.plural}. Tippe sie an.`, multi: true, options: items.map((x) => ({ t: 'pic', name: x } as Visual)),
        correct: items.map((x, i) => (x === target ? i : -1)).filter((i) => i >= 0), optionLabels: items.map((x) => PICS[x].word),
        explain: `Es sind ${k} ${p.plural}.`,
      });
    }
    // Conjunction search with shapes: target has 2 (or 3) features; distractors share one.
    const n = level === 3 ? 12 : level === 4 ? 16 : 20;
    const k = level === 3 ? 3 : 4;
    const [tS, dS] = sample(r, SHAPES, 2);
    const [tC, dC] = sample(r, COLORS_K, 2);
    const items: Visual[] = [];
    for (let i = 0; i < k; i++) items.push({ t: 'shape', shape: tS, color: tC, size: level === 5 ? 'klein' : 'gross' });
    for (let i = k; i < n; i++) {
      const m = i % 3;
      items.push(m === 0 ? { t: 'shape', shape: tS, color: dC, size: level === 5 ? 'klein' : 'gross' } : m === 1 ? { t: 'shape', shape: dS, color: tC, size: level === 5 ? 'klein' : 'gross' } : level === 5 ? { t: 'shape', shape: tS, color: tC, size: 'gross' } : { t: 'shape', shape: dS, color: dC });
    }
    const order = shuffle(r, items.map((_, i) => i));
    const colorW: Record<string, string> = { rot: 'roten', blau: 'blauen', gelb: 'gelben', gruen: 'grünen', lila: 'lila' };
    const shapeW: Record<string, string> = { kreis: 'Kreise', quadrat: 'Quadrate', dreieck: 'Dreiecke', stern: 'Sterne', herz: 'Herzen', raute: 'Rauten' };
    return choice({
      prompt: `Finde alle ${level === 5 ? 'kleinen ' : ''}${colorW[tC]} ${shapeW[tS]}.`, multi: true,
      options: order.map((i) => items[i]), correct: order.map((i, idx) => (i < k ? idx : -1)).filter((i) => i >= 0),
      explain: `Es waren ${k}. Tipp: zuerst nur auf die Farbe schauen, dann auf die Form.`,
      parentNote: 'Konjunktionssuche: Ziel unterscheidet sich erst durch die Kombination von Merkmalen.',
    });
  },
};

const stopplos: Activity = {
  id: 'konzentration.stopplos', world: 'konzentration', title: 'Stopp & Los', dimension: 'Inhibition, Impulskontrolle',
  goal: 'Nur bei einem bestimmten Bild tippen, bei anderen warten. Keine Bewertung von Reaktionszeiten.',
  icon: { t: 'shape', shape: 'kreis', color: 'gruen' }, levels: ALL,
  reviewNote: 'Zeitabhängige Präsentation (großzügig, ohne Wertung). Mit Fachperson abstimmen, ob für das Kind passend.',
  generate(level, r): GoNoGoTask {
    let go: Visual, no: Visual[], prompt: string;
    if (level <= 2) { go = { t: 'shape', shape: 'kreis', color: 'gruen' }; no = [{ t: 'shape', shape: 'kreis', color: 'rot' }]; prompt = 'Tippe auf den Knopf, wenn ein grüner Kreis kommt. Beim roten Kreis wartest du.'; }
    else if (level === 3) { go = { t: 'pic', name: 'hund' }; no = [{ t: 'pic', name: 'katze' }]; prompt = 'Tippe nur, wenn der Hund kommt. Bei der Katze wartest du.'; }
    else if (level === 4) { go = { t: 'shape', shape: 'stern', color: 'gelb' }; no = [{ t: 'shape', shape: 'kreis', color: 'gelb' }, { t: 'shape', shape: 'raute', color: 'gelb' }]; prompt = 'Tippe nur beim Stern. Bei allen anderen Formen wartest du.'; }
    else { go = { t: 'shape', shape: 'stern', color: 'gelb' }; no = [{ t: 'shape', shape: 'stern', color: 'blau' }, { t: 'shape', shape: 'kreis', color: 'gelb' }]; prompt = 'Tippe nur beim gelben Stern. Beim blauen Stern und beim gelben Kreis wartest du.'; }
    const n = level === 1 ? 8 : 10;
    const goCount = Math.round(n * 0.65);
    const trials = shuffle(r, [...Array(goCount).fill(true), ...Array(n - goCount).fill(false)]).map((g: boolean) => ({ v: g ? go : pick(r, no), go: g }));
    if (!trials[0].go) { const i = trials.findIndex((t) => t.go); [trials[0], trials[i]] = [trials[i], trials[0]]; }
    return { kind: 'gonogo', prompt, promptText: 'Tippen oder warten?', trials, showMs: [2400, 2100, 1900, 1800, 1700][level - 1], ruleVisualGo: go, ruleVisualNo: no[0] };
  },
};

const unterschied: Activity = {
  id: 'konzentration.anders', world: 'konzentration', title: 'Eins ist anders', dimension: 'Visuelle Differenzierung, genaues Hinschauen',
  goal: 'Unter vielen gleichen Bildern das eine abweichende finden.',
  icon: { t: 'row', items: [{ t: 'shape', shape: 'herz', color: 'rot' }, { t: 'shape', shape: 'herz', color: 'rot', rot: 180 }] }, levels: ALL,
  generate(level, r) {
    const n = [4, 6, 9, 12, 16][level - 1];
    const shape = pick(r, ['herz', 'dreieck', 'stern'] as const);
    const color = pick(r, COLORS_K);
    const base: Visual = { t: 'shape', shape, color };
    const odd: Visual = level <= 2 ? { t: 'shape', shape, color: pick(r, COLORS_K.filter((c) => c !== color)) } : level === 3 ? { t: 'shape', shape, color, size: 'mittel' } : { t: 'shape', shape, color, rot: level === 4 ? 180 : 90 };
    const at = int(r, 0, n - 1);
    return choice({
      prompt: 'Ein Bild ist anders als die anderen. Findest du es?', options: Array.from({ length: n }, (_, i) => (i === at ? odd : base)), correct: [at],
      explain: level <= 2 ? 'Es hat eine andere Farbe.' : level === 3 ? 'Es ist ein bisschen kleiner.' : 'Es ist gedreht.',
    });
  },
};

export const KONZENTRATION: Activity[] = [suchen, unterschied, stopplos];
