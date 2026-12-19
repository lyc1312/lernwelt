import { int, pick, sample, shuffle, type Rng } from '../core/rng';
import type { Activity, ColorKind, Level, ShapeKind, SizeKind, Visual } from '../core/types';
import { PICS, picsBy } from '../art/pictures';
import { COLORS_K, SHAPES, SIZES, choice, visKey, withCorrect } from './helpers';

const ALL: Level[] = [1, 2, 3, 4, 5];
type Sh = Extract<Visual, { t: 'shape' }>;
type Attr = 'shape' | 'color' | 'size' | 'rot';
const sh = (shape: ShapeKind, color: ColorKind, size: SizeKind = 'gross', rot = 0): Sh => ({ t: 'shape', shape, color, size, rot });

const set = (v: Sh, a: Attr, val: any): Sh => ({ ...v, [a]: val });
const POOL: Record<Attr, any[]> = { shape: SHAPES, color: COLORS_K, size: SIZES, rot: [0, 90, 180, 270] };
/** Shapes where rotation is visible (for rotation rules). */
const ROTATABLE: ShapeKind[] = ['dreieck', 'herz', 'stern'];
const PLURAL: Record<ShapeKind, string> = { kreis: 'Kreise', quadrat: 'Quadrate', dreieck: 'Dreiecke', stern: 'Sterne', herz: 'Herzen', raute: 'Rauten' };

/** Distractors: change exactly one attribute of the correct answer (plausible, never identical). */
export function oneOffDistractors(r: Rng, correct: Sh, attrs: Attr[], n: number, prefer: Partial<Record<Attr, any[]>> = {}): Sh[] {
  const out: Sh[] = [];
  const seen = new Set([visKey(correct)]);
  let guard = 0;
  while (out.length < n && guard++ < 300) {
    const a = pick(r, attrs);
    const pool = prefer[a]?.length && r() < 0.8 ? prefer[a]! : POOL[a];
    const v = set(correct, a, pick(r, pool));
    const k = visKey(v);
    if (!seen.has(k)) { seen.add(k); out.push(v); }
  }
  return out;
}

/* ---------- Muster ---------- */
export function makePattern(level: Level, r: Rng) {
  const base = sh(pick(r, SHAPES), pick(r, COLORS_K));
  let rules: { a: Attr; seq: any[] }[];
  const pat = (vals: any[], letters: string) => letters.split('').map((c) => vals[c.charCodeAt(0) - 65]);
  if (level === 1) {
    const [s1, s2] = sample(r, SHAPES, 2), [c1, c2] = sample(r, COLORS_K, 2);
    rules = [{ a: 'shape', seq: [s1, s2] }, { a: 'color', seq: [c1, c2] }];
  } else if (level === 2) {
    const p = pick(r, ['AAB', 'ABB', 'ABC']);
    rules = [{ a: 'shape', seq: pat(sample(r, SHAPES, 3), p) }];
  } else if (level === 3) {
    rules = r() < 0.5 ? [{ a: 'shape', seq: pat(sample(r, SHAPES, 3), pick(r, ['AABB', 'ABAC', 'ABCB'])) }] : [{ a: 'size', seq: pick(r, [['klein', 'mittel', 'gross'], ['gross', 'mittel', 'klein'], ['klein', 'gross']]) }];
  } else if (level === 4) {
    rules = [{ a: 'color', seq: sample(r, COLORS_K, 2) }, { a: 'shape', seq: sample(r, SHAPES, 3) }];
  } else {
    const useRot = r() < 0.5;
    rules = useRot
      ? [{ a: 'rot', seq: [0, 90, 180, 270] }, { a: 'color', seq: sample(r, COLORS_K, 3) }]
      : [{ a: 'color', seq: sample(r, COLORS_K, 2) }, { a: 'shape', seq: sample(r, SHAPES, 3) }, { a: 'size', seq: ['klein', 'gross'] }];
    if (useRot) base.shape = pick(r, ROTATABLE);
  }
  const maxP = Math.max(...rules.map((x) => x.seq.length));
  const len = Math.min(10, Math.max(6, maxP * 2 + 1));
  const item = (i: number) => rules.reduce((v, { a, seq }) => set(v, a, seq[i % seq.length]), base);
  const miss = level <= 2 ? len - 1 : r() < 0.6 ? len - 1 : int(r, maxP, len - 2);
  const correct = item(miss);
  const attrs = rules.map((x) => x.a);
  const prefer: Partial<Record<Attr, any[]>> = Object.fromEntries(rules.map((x) => [x.a, x.seq]));
  const distract = oneOffDistractors(r, correct, attrs, level === 1 ? 2 : 3, prefer);
  return { items: Array.from({ length: len }, (_, i) => (i === miss ? null : item(i))), correct, distract, rules, miss, item };
}

const muster: Activity = {
  id: 'logik.muster', world: 'logik', title: 'Muster', dimension: 'Mustererkennung, induktives Denken',
  goal: 'Regeln in Folgen entdecken und fortsetzen – bis zu mehreren Regeln gleichzeitig.',
  icon: { t: 'row', items: [sh('kreis', 'rot'), sh('quadrat', 'blau'), null] }, levels: ALL,
  generate(level, r) {
    const p = makePattern(level, r);
    const w = withCorrect(r, p.correct, p.distract);
    return choice({
      prompt: p.miss === p.items.length - 1 ? 'Welches Bild kommt als Nächstes?' : 'Welches Bild fehlt in der Reihe?',
      stimulus: { t: 'row', items: p.items }, ...w,
      explain: `Die Regel wiederholt sich. ${p.rules.map((x) => (x.a === 'rot' ? 'Die Form dreht sich immer ein Stück weiter.' : x.a === 'size' ? 'Die Größe wechselt.' : x.a === 'color' ? 'Die Farben wechseln.' : 'Die Formen wechseln.')).join(' ')}`,
      parentNote: level >= 4 ? 'Mehrere Eigenschaften ändern sich nach eigenen Regeln. Tipp: Eine Eigenschaft nach der anderen anschauen.' : undefined,
    });
  },
};

/* ---------- Matrizen (difficulty 1..7; Logikwelt 1–5, Rätselwelt 3–7) ---------- */
export function makeMatrix(diff: number, r: Rng) {
  if (diff <= 3) {
    // 2x2: rows change attribute A, columns change attribute B
    const [aA, aB] = diff === 1 ? (['shape', 'color'] as Attr[]) : shuffle(r, ['shape', 'color', 'size'] as Attr[]).slice(0, 2);
    const vA = sample(r, POOL[aA], 2), vB = sample(r, POOL[aB], 2);
    const base = sh(pick(r, SHAPES), pick(r, COLORS_K));
    let cells: Sh[] = [];
    for (let row = 0; row < 2; row++) for (let c = 0; c < 2; c++) cells.push(set(set(base, aA, vA[row]), aB, vB[c]));
    if (diff === 3) {
      // third attribute changes along the diagonal (cells 0 and 3 share it)
      const aC = (['shape', 'color', 'size'] as Attr[]).find((a) => a !== aA && a !== aB)!;
      const vC = sample(r, POOL[aC], 2);
      cells = cells.map((v, i) => set(v, aC, vC[i === 0 || i === 3 ? 0 : 1]));
    }
    const miss = diff === 1 ? 3 : int(r, 0, 3);
    const correct = cells[miss];
    const attrs: Attr[] = diff === 3 ? ['shape', 'color', 'size'] : [aA, aB];
    const distract = oneOffDistractors(r, correct, attrs, diff === 1 ? 2 : 3, { [aA]: vA, [aB]: vB });
    return { cols: 2, cells: cells.map((v, i) => (i === miss ? null : v)), full: cells, correct, distract, latin: [] as Attr[] };
  }
  // 3x3 latin squares: every row and every column contains each value exactly once
  const nLatin = diff === 4 ? 1 : diff === 5 ? 2 : 3;
  const latin = shuffle(r, ['shape', 'color', 'size'] as Attr[]).slice(0, nLatin);
  const vals = Object.fromEntries(latin.map((a) => [a, sample(r, POOL[a], 3)])) as Record<Attr, any[]>;
  const mult = [1, 2, 1]; // orthogonal latin squares: (r + c), (r + 2c)
  const base = sh(pick(r, SHAPES), pick(r, COLORS_K));
  const useRot = diff === 7;
  if (useRot) { base.shape = pick(r, ROTATABLE); if (vals.shape) vals.shape = sample(r, ROTATABLE, 3); }
  const full: Sh[] = [];
  for (let row = 0; row < 3; row++) for (let c = 0; c < 3; c++) {
    let v = base;
    latin.forEach((a, k) => { v = set(v, a, vals[a][(row + mult[k] * c + k) % 3]); });
    if (useRot) v = set(v, 'rot', ((row + c) % 4) * 90); // rotation grows by 90° per step along rows and columns
    full.push(v);
  }
  const miss = diff === 4 ? 8 : int(r, 0, 8);
  const correct = full[miss];
  const attrs: Attr[] = useRot ? [...latin, 'rot'] : latin;
  const distract = oneOffDistractors(r, correct, attrs, 3, vals);
  return { cols: 3, cells: full.map((v, i) => (i === miss ? null : v)), full, correct, distract, latin };
}

function matrixTask(diff: number, r: Rng) {
  const m = makeMatrix(diff, r);
  const w = withCorrect(r, m.correct, m.distract);
  return choice({
    prompt: 'Welches Bild passt in das leere Feld?', stimulus: { t: 'matrix', cols: m.cols, cells: m.cells }, ...w,
    explain: m.cols === 2 ? 'In jeder Reihe bleibt etwas gleich, in jeder Spalte bleibt etwas anderes gleich.' : 'In jeder Reihe und in jeder Spalte kommt jede Form, Farbe oder Größe genau einmal vor.',
    parentNote: 'Eigenständig entwickelte Bildmatrizen (keine Testaufgaben). Kein Rückschluss auf Intelligenzwerte.',
  });
}

const matrizen: Activity = {
  id: 'logik.matrizen', world: 'logik', title: 'Bilder-Rätsel', dimension: 'Figurales und abstraktes Denken',
  goal: 'Regeln in 2×2- und 3×3-Bildmatrizen erkennen und das fehlende Bild finden.',
  icon: { t: 'matrix', cols: 2, cells: [sh('kreis', 'rot'), sh('kreis', 'blau'), sh('quadrat', 'rot'), null] }, levels: ALL,
  generate: (level, r) => matrixTask(level, r),
};
export const raetselMatrizen: Activity = {
  id: 'knobeln.matrizen', world: 'knobeln', title: 'Knifflige Bilder-Rätsel', dimension: 'Abstraktes Denken, mehrere Regeln',
  goal: '3×3-Bilder-Rätsel mit zwei, drei Regeln und Drehungen.',
  icon: { t: 'matrix', cols: 3, cells: [sh('stern', 'gelb'), sh('herz', 'rot'), sh('raute', 'blau'), sh('herz', 'blau'), sh('raute', 'gelb'), sh('stern', 'rot'), sh('raute', 'rot'), sh('stern', 'blau'), null] },
  levels: ALL, generate: (level, r) => matrixTask(Math.min(7, level + 2), r),
};

/* ---------- Analogien ---------- */
const IN: Record<string, string> = { nest: 'im Nest', huette: 'in der Hundehütte' };
type Tf = 'size' | 'color' | 'fill' | 'rot' | 'shape';
function applyTf(v: Sh, tf: Tf, p: any): Sh {
  if (tf === 'size') return { ...v, size: p };
  if (tf === 'color') return { ...v, color: p };
  if (tf === 'fill') return { ...v, fill: p };
  if (tf === 'rot') return { ...v, rot: ((v.rot ?? 0) + p) % 360 };
  return { ...v, shape: p };
}
const analogien: Activity = {
  id: 'logik.analogien', world: 'logik', title: 'Was passt dazu?', dimension: 'Analogien, Beziehungen erkennen',
  goal: 'Eine Beziehung zwischen zwei Bildern erkennen und auf ein neues Bild übertragen.',
  icon: { t: 'row', items: [{ t: 'pic', name: 'vogel' }, { t: 'pic', name: 'nest' }] }, levels: ALL,
  generate(level, r) {
    if (level === 1) {
      // concrete picture relations
      const pairs = [['vogel', 'nest', 'hund', 'huette'], ['hund', 'huette', 'vogel', 'nest']];
      const [a, b, c, d] = pick(r, pairs);
      const dis = sample(r, ['ball', 'apfel', 'katze', 'sonne', 'auto'], 2);
      const w = withCorrect(r, { t: 'pic', name: d }, dis.map((n) => ({ t: 'pic', name: n } as Visual)), { correct: PICS[d].word, distractors: dis.map((n) => PICS[n].word) });
      return choice({
        prompt: `Der ${PICS[a].word} wohnt ${IN[b]}. Wo wohnt der ${PICS[c].word}?`,
        stimulus: { t: 'row', items: [{ t: 'pic', name: a }, { t: 'text', text: '→' }, { t: 'pic', name: b }, { t: 'text', text: ' ' }, { t: 'pic', name: c }, { t: 'text', text: '→' }, null] },
        ...w, explain: `Der ${PICS[c].word} wohnt ${IN[d]}.`,
      });
    }
    const tfs: Tf[] = level === 2 ? ['size', 'color'] : level === 3 ? ['size', 'color', 'fill'] : level === 4 ? ['rot', 'fill', 'shape'] : ['size', 'color', 'fill', 'rot', 'shape'];
    const nTf = level === 5 ? 2 : 1;
    const chosen = sample(r, tfs, nTf);
    const params = chosen.map((tf) => (tf === 'size' ? 'klein' : tf === 'color' ? pick(r, COLORS_K) : tf === 'fill' ? 'leer' : tf === 'rot' ? pick(r, [90, 180]) : pick(r, chosen.includes('rot') ? ROTATABLE : SHAPES)));
    const pickBase = (exclude?: Sh): Sh => {
      let v: Sh;
      do {
        v = sh(chosen.includes('rot') ? pick(r, ROTATABLE) : pick(r, SHAPES), pick(r, COLORS_K), 'gross', 0);
      } while ((exclude && v.shape === exclude.shape) || chosen.some((tf, i) => (tf === 'color' && v.color === params[i]) || (tf === 'shape' && v.shape === params[i])));
      return v;
    };
    const A = pickBase(); const C = pickBase(A);
    const tfAll = (v: Sh) => chosen.reduce((x, tf, i) => applyTf(x, tf, params[i]), v);
    const B = tfAll(A), D = tfAll(C);
    const distract: Sh[] = [];
    const seen = new Set([visKey(D)]);
    const cands: Sh[] = [C, B, ...chosen.map((_, i) => chosen.reduce((x, tf, j) => (j === i ? x : applyTf(x, tf, params[j])), C)), applyTf(D, 'color', pick(r, COLORS_K)), applyTf(D, 'size', 'mittel')];
    for (const c of cands) { const k = visKey(c); if (!seen.has(k)) { seen.add(k); distract.push(c); } if (distract.length === 3) break; }
    const w = withCorrect(r, D, distract);
    return choice({
      prompt: 'Schau: So verändert sich das erste Bild. Mach dasselbe mit dem dritten Bild. Welches Bild passt?', promptText: 'Was passt zum dritten Bild?',
      stimulus: { t: 'row', items: [A, { t: 'text', text: '→' }, B, { t: 'text', text: ' ' }, C, { t: 'text', text: '→' }, null] }, ...w,
      explain: `Die Veränderung ist: ${chosen.map((tf) => ({ size: 'es wird klein', color: 'die Farbe ändert sich', fill: 'es wird innen leer', rot: 'es dreht sich', shape: 'die Form ändert sich' }[tf])).join(' und ')}.`,
    });
  },
};

/* ---------- Was passt nicht? ---------- */
const passtnicht: Activity = {
  id: 'logik.passtnicht', world: 'logik', title: 'Was passt nicht?', dimension: 'Kategorisierung',
  goal: 'Das Bild finden, das nicht zu den anderen passt – und die Regel dahinter entdecken.',
  icon: { t: 'row', items: [{ t: 'pic', name: 'apfel' }, { t: 'pic', name: 'birne' }, { t: 'pic', name: 'auto' }] }, levels: ALL,
  generate(level, r) {
    if (level <= 2) {
      const cats = ['obst', 'tier', 'himmel', 'kleidung'] as const;
      const cat = pick(r, level === 1 ? cats.slice(0, 2) : cats);
      const ins = sample(r, picsBy((p) => p.cat === cat), level === 1 ? 2 : 3);
      const odd = pick(r, picsBy((p) => p.cat !== cat && (level === 1 ? p.cat !== 'gemuese' : true) && !(cat === 'obst' && p.edible)));
      const w = withCorrect(r, { t: 'pic', name: odd }, ins.map((n) => ({ t: 'pic', name: n } as Visual)), { correct: PICS[odd].word, distractors: ins.map((n) => PICS[n].word) });
      return choice({ prompt: 'Welches Bild passt nicht dazu?', ...w, explain: `${ins.map((n) => PICS[n].word).join(', ')} gehören zusammen. ${PICS[odd].word} passt nicht dazu.` });
    }
    const n = level === 3 ? 4 : 5;
    const key: Attr = pick(r, ['shape', 'color', 'size'] as Attr[]);
    const others = (['shape', 'color', 'size'] as Attr[]).filter((a) => a !== key);
    const pool = (a: Attr) => (a === 'size' ? ['klein', 'gross'] : POOL[a]);
    const shared = pick(r, pool(key));
    const oddVal = pick(r, pool(key).filter((v) => v !== shared));
    // Other attributes: never a single odd value (all distinct, or groups of ≥2). Retry until all items differ.
    let items: Sh[] = [];
    for (let attempt = 0; attempt < 100; attempt++) {
      items = [];
      const otherVals: Record<string, any[]> = {};
      for (const a of others) {
        const p = pool(a);
        if (p.length >= n && r() < 0.6) otherVals[a] = sample(r, p, n);
        else { const [x, y] = sample(r, p, 2); otherVals[a] = shuffle(r, Array.from({ length: n }, (_, i) => (i < Math.ceil(n / 2) ? x : y))); }
      }
      for (let i = 0; i < n; i++) {
        let v = sh('kreis', 'rot');
        v = set(v, key, i === 0 ? oddVal : shared);
        for (const a of others) v = set(v, a, otherVals[a][i]);
        items.push(v);
      }
      if (new Set(items.map(visKey)).size === n) break;
    }
    const order = shuffle(r, items.map((_, i) => i));
    return choice({
      prompt: 'Welches Bild passt nicht zu den anderen?', options: order.map((i) => items[i]), correct: [order.indexOf(0)],
      explain: key === 'shape' ? `Alle anderen sind ${PLURAL[shared as ShapeKind]}.` : key === 'color' ? 'Alle anderen haben dieselbe Farbe.' : 'Alle anderen sind gleich groß.',
      parentNote: 'Gute Frage danach: „Warum passt es nicht?“ – auch andere gut begründete Antworten wertschätzen.',
    });
  },
};

export const LOGIK: Activity[] = [muster, matrizen, analogien, passtnicht];
