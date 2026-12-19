import { int, pick, sample, shuffle, type Rng } from '../core/rng';
import type { Activity, ArrowTask, ColorKind, Emotion, Level, OpenTask, TraceTask, Visual } from '../core/types';
import { PICS, PIC_NAMES } from '../art/pictures';
import { EMO_WORD } from '../art/Visual';
import { COLORS_K, choice, numberOptions, withCorrect } from './helpers';
import { raetselMatrizen } from './logik';
import { letterName, letterWithCase } from './letters';

const ALL: Level[] = [1, 2, 3, 4, 5];
const NOUNS = PIC_NAMES.filter((n) => n !== 'kiste');

/* ===================== Buchstabenwelt (no isolated phonemes! letter NAMES only, from letters.ts) ===================== */
export const L1 = ['A', 'O', 'M', 'S', 'T', 'E', 'I', 'L'];
export const L2 = [...L1, 'N', 'R', 'U', 'H', 'D', 'B', 'F', 'K', 'W', 'Z', 'P', 'G'];
export const CONFUSE: Record<string, string[]> = { b: ['d', 'p', 'q'], d: ['b', 'q', 'p'], p: ['q', 'b', 'd'], n: ['u', 'm', 'h'], u: ['n', 'v', 'w'], m: ['n', 'w', 'u'], e: ['a', 'o', 'c'], h: ['n', 'k', 'b'] };

const grossklein: Activity = {
  id: 'buchstaben.grossklein', world: 'buchstaben', title: 'Groß und klein', dimension: 'Buchstabenkenntnis (visuell)',
  goal: 'Großen und kleinen Buchstaben einander zuordnen.',
  icon: { t: 'text', text: 'Aa', big: true }, levels: [1, 2, 3, 4, 5],
  generate(level, r) {
    let up: string, dis: string[];
    if (level >= 3) {
      const low = pick(r, Object.keys(CONFUSE));
      up = low.toUpperCase();
      dis = CONFUSE[low].slice(0, level === 3 ? 2 : 3);
    } else {
      up = pick(r, level === 1 ? L1 : L2);
      dis = sample(r, (level === 1 ? L1 : L2).filter((x) => x !== up), level === 1 ? 2 : 3).map((x) => x.toLowerCase());
    }
    const low = up.toLowerCase();
    const letters = shuffle(r, [low, ...dis]);
    const speech = letters.map(letterWithCase);
    const name = letterName(up);
    return choice({
      prompt: `Das ist ein großes ${name}. Welcher kleine Buchstabe gehört dazu?`, promptText: 'Welcher kleine Buchstabe passt?',
      stimulus: { t: 'text', text: up, big: true },
      options: letters.map((x) => ({ t: 'text', text: x, big: true } as Visual)), correct: [letters.indexOf(low)],
      optionLabels: speech, optionSpeech: speech,
      okText: `Richtig, das ist das kleine ${name}.`,
      explain: `Das große ${name} und das kleine ${name} gehören zusammen.`,
      parentNote: 'Vorgelesen wird nur der Buchstabenname (z. B. „Be“), nie der Laut. Lautaufnahmen folgen erst nach fachlicher Prüfung.',
    });
  },
};

const gleich: Activity = {
  id: 'buchstaben.gleich', world: 'buchstaben', title: 'Gleicher Buchstabe', dimension: 'Visuelle Differenzierung von Buchstaben',
  goal: 'Den gleichen Buchstaben unter ähnlichen finden (z. B. b, d, p, q).',
  icon: { t: 'text', text: 'b d', big: true }, levels: ALL,
  generate(level, r) {
    let t: string, dis: string[];
    if (level >= 3) { t = pick(r, Object.keys(CONFUSE)); dis = CONFUSE[t].slice(0, level === 3 ? 2 : 3); }
    else { t = pick(r, L2); dis = sample(r, L2.filter((x) => x !== t), level === 1 ? 2 : 3); }
    const letters = shuffle(r, [t, ...dis]);
    const speech = letters.map(letterName);
    const name = letterName(t);
    return choice({
      prompt: `Das ist ein ${name}. Finde genau den gleichen Buchstaben.`, promptText: 'Finde genau den gleichen Buchstaben.',
      stimulus: { t: 'text', text: t, big: true },
      options: letters.map((x) => ({ t: 'text', text: x, big: true } as Visual)), correct: [letters.indexOf(t)],
      optionLabels: speech, optionSpeech: speech,
      okText: `Richtig, das ist das ${name}.`,
      explain: `Das ist das ${name}. Schau, wo der Bauch und der Strich sind.`,
      parentNote: 'Vorgelesen wird nur der Buchstabenname (z. B. „Be“), nie der Laut.',
    });
  },
};

const WORDS = NOUNS.filter((n) => PICS[n].word.length <= 6);
const wortbild: Activity = {
  id: 'buchstaben.wortbild', world: 'buchstaben', title: 'Wort und Bild', dimension: 'Erstes Lesen, Wort-Bild-Zuordnung',
  goal: 'Ein geschriebenes Wort dem passenden Bild zuordnen.',
  icon: { t: 'text', text: 'Ball', big: true }, levels: [3, 4, 5],
  generate(level, r) {
    const t = pick(r, WORDS);
    const word = PICS[t].word;
    let dis: string[];
    if (level === 3) dis = sample(r, WORDS.filter((x) => x !== t && PICS[x].word[0] !== word[0]), 2).map((x) => PICS[x].word);
    else {
      const same = WORDS.filter((x) => x !== t && PICS[x].word[0] === word[0]).map((x) => PICS[x].word);
      dis = [...sample(r, same, 2), ...sample(r, WORDS.filter((x) => x !== t).map((x) => PICS[x].word), 3)].filter((v, i, a) => a.indexOf(v) === i && v !== word).slice(0, level === 4 ? 2 : 3);
    }
    const w = withCorrect(r, { t: 'text', text: word, big: true }, dis.map((d) => ({ t: 'text', text: d, big: true } as Visual)));
    return choice({ prompt: 'Welches Wort passt zum Bild?', stimulus: { t: 'pic', name: t }, ...w, explain: `Hier steht ${word}.` });
  },
};

/* ===================== Bilderwelt ===================== */
const schatten: Activity = {
  id: 'bilder.schatten', world: 'bilder', title: 'Schattenbilder', dimension: 'Formkonstanz, Figur-Grund-Wahrnehmung',
  goal: 'Ein Bild seinem Schatten zuordnen.',
  icon: { t: 'pic', name: 'katze', sil: true }, levels: ALL,
  generate(level, r) {
    const similar: string[][] = [['apfel', 'birne', 'erdbeere'], ['hund', 'katze', 'vogel'], ['sonne', 'stern', 'blume'], ['becher', 'hut', 'kiste'], ['ball', 'apfel', 'mond']];
    let t: string, dis: string[];
    if (level >= 3) { const g = pick(r, similar); t = pick(r, g); dis = g.filter((x) => x !== t); if (level >= 4) dis.push(pick(r, NOUNS.filter((x) => !g.includes(x)))); }
    else { [t, ...dis] = sample(r, NOUNS, level === 1 ? 3 : 4); }
    const w = withCorrect(r, { t: 'pic', name: t, sil: true }, dis.map((d) => ({ t: 'pic', name: d, sil: true } as Visual)));
    return choice({ prompt: 'Welcher Schatten gehört zu diesem Bild?', stimulus: { t: 'pic', name: t }, ...w, explain: `Das ist der Schatten ${PICS[t].article === 'die' ? 'von der' : 'vom'} ${PICS[t].word}.` });
  },
};

type Cell = [number, number];
const norm = (cells: Cell[]): Cell[] => {
  const mx = Math.min(...cells.map((c) => c[0])), my = Math.min(...cells.map((c) => c[1]));
  return cells.map(([x, y]) => [x - mx, y - my] as Cell).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
};
const key = (c: Cell[]) => JSON.stringify(norm(c));
const rot90 = (c: Cell[]) => c.map(([x, y]) => [y, -x] as Cell);
const mirror = (c: Cell[]) => c.map(([x, y]) => [-x, y] as Cell);
export const rotations = (c: Cell[]) => { const out = [c]; for (let i = 0; i < 3; i++) out.push(rot90(out[out.length - 1])); return out.map(norm); };
export function randomPoly(r: Rng, k: number): Cell[] {
  for (let tries = 0; tries < 200; tries++) {
    const cells: Cell[] = [[0, 0]];
    while (cells.length < k) {
      const [x, y] = pick(r, cells);
      const [dx, dy] = pick(r, [[1, 0], [-1, 0], [0, 1], [0, -1]] as Cell[]);
      const n: Cell = [x + dx, y + dy];
      if (!cells.some((c) => c[0] === n[0] && c[1] === n[1])) cells.push(n);
    }
    const rk = new Set(rotations(cells).map(key));
    if (!rk.has(key(mirror(cells)))) return norm(cells); // chiral: mirror image is NOT a rotation
  }
  return norm([[0, 0], [1, 0], [2, 0], [2, 1]]); // L-tetromino fallback (chiral)
}

export const drehen: Activity = {
  id: 'bilder.drehen', world: 'bilder', title: 'Gedreht oder gespiegelt?', dimension: 'Mentale Rotation, räumliches Denken',
  goal: 'Erkennen, welche Form nur gedreht ist – und welche gespiegelt.',
  icon: { t: 'poly', cells: [[0, 0], [1, 0], [2, 0], [2, 1]], color: 'blau' }, levels: ALL,
  generate(level, r) {
    const k = level <= 2 ? 4 : level <= 4 ? 5 : 6;
    const color: ColorKind = pick(r, COLORS_K);
    const base = randomPoly(r, k);
    const rots = rotations(base), mrots = rotations(mirror(base));
    const correct = level === 1 ? rots[0] : pick(r, rots.slice(1));
    const nDis = level === 1 ? 1 : level === 2 ? 2 : 3;
    const seen = new Set([key(correct)]);
    const dis: Cell[][] = [];
    for (const m of shuffle(r, mrots)) { if (!seen.has(key(m))) { seen.add(key(m)); dis.push(m); } if (dis.length === nDis) break; }
    const w = withCorrect(r, { t: 'poly', cells: correct, color }, dis.map((c) => ({ t: 'poly', cells: c, color } as Visual)));
    return choice({
      prompt: level === 1 ? 'Welche Form ist genau gleich?' : 'Welche Form ist dieselbe, nur gedreht? Die anderen sind gespiegelt.', promptText: level === 1 ? 'Welche Form ist gleich?' : 'Welche Form ist nur gedreht?',
      stimulus: { t: 'poly', cells: base, color }, ...w, explain: 'Diese Form kann man durch Drehen genau auf das Vorbild legen. Die anderen müsste man umdrehen wie ein Blatt Papier.',
      parentNote: 'Tipp: Formen aus Papier ausschneiden und echt drehen und umdrehen.',
    });
  },
};

/* ===================== Geräuschewelt (Web Audio tones, exact frequencies) ===================== */
const tonePair = (f1: number, d1: number, f2: number, d2: number) => ({ a: 'tones' as const, tones: [{ f: f1, d: d1 }, { f: f2, d: d2 }], gap: 0.5 });
const TWO: Visual[] = [{ t: 'tone', label: '1' }, { t: 'tone', label: '2' }];

const hochtief: Activity = {
  id: 'geraeusche.hochtief', world: 'geraeusche', title: 'Hoch oder tief?', dimension: 'Auditive Differenzierung (Tonhöhe)',
  goal: 'Zwei Töne vergleichen: Welcher war höher?',
  icon: { t: 'text', text: '♪↑', big: true }, levels: ALL,
  generate(level, r) {
    const ratio = [2, 1.5, 1.26, 1.12, 1.06][level - 1];
    const low = int(r, 300, 450), high = Math.round(low * ratio);
    const firstHigh = r() < 0.5;
    const askHigh = level < 3 || r() < 0.5;
    const ans = firstHigh === askHigh ? 0 : 1;
    return choice({
      prompt: askHigh ? 'Hör dir die zwei Töne an. Welcher Ton war höher – der erste oder der zweite?' : 'Hör dir die zwei Töne an. Welcher Ton war tiefer – der erste oder der zweite?',
      promptText: askHigh ? 'Welcher Ton war höher?' : 'Welcher Ton war tiefer?',
      audio: tonePair(firstHigh ? high : low, 0.6, firstHigh ? low : high, 0.6), waitForAudio: true,
      options: TWO, correct: [ans], optionLabels: ['erster Ton', 'zweiter Ton'], bigOptions: true,
      explain: `Der ${ans === 0 ? 'erste' : 'zweite'} Ton war ${askHigh ? 'höher' : 'tiefer'}. Hör ruhig noch einmal.`,
    });
  },
};

const langkurz: Activity = {
  id: 'geraeusche.langkurz', world: 'geraeusche', title: 'Lang oder kurz?', dimension: 'Auditive Differenzierung (Tondauer)',
  goal: 'Zwei Töne vergleichen: Welcher war länger?',
  icon: { t: 'text', text: '—  ·', big: true }, levels: ALL,
  generate(level, r) {
    const [s, l] = [[0.25, 1.0], [0.3, 0.8], [0.35, 0.65], [0.4, 0.58], [0.42, 0.54]][level - 1];
    const f = int(r, 380, 520);
    const firstLong = r() < 0.5;
    return choice({
      prompt: 'Hör dir die zwei Töne an. Welcher Ton war länger?', audio: tonePair(f, firstLong ? l : s, f, firstLong ? s : l), waitForAudio: true,
      options: TWO, correct: [firstLong ? 0 : 1], optionLabels: ['erster Ton', 'zweiter Ton'], bigOptions: true,
      explain: `Der ${firstLong ? 'erste' : 'zweite'} Ton war länger.`,
    });
  },
};

const wieviele: Activity = {
  id: 'geraeusche.zaehlen', world: 'geraeusche', title: 'Töne zählen', dimension: 'Auditive Aufmerksamkeit',
  goal: 'Gehörte Töne mitzählen.',
  icon: { t: 'text', text: '♪♪♪', big: true }, levels: ALL,
  generate(level, r) {
    const n = int(r, level, level + 2);
    const f = int(r, 400, 600);
    const o = numberOptions(r, n, 3, 1, 9, 1);
    return choice({
      prompt: 'Hör gut zu. Wie viele Töne hörst du?', audio: { a: 'tones', tones: Array.from({ length: n }, () => ({ f, d: 0.22 })), gap: level >= 4 ? 0.18 : 0.35 }, waitForAudio: true,
      options: o.options, correct: o.correct, optionLabels: o.labels, explain: `Es waren ${n} Töne.`,
    });
  },
};

/* ===================== Schreibwerkstatt ===================== */
const PATHS: { name: string; d: string; lvl: Level }[] = [
  { name: 'Linie', d: 'M30 100 L270 100', lvl: 1 },
  { name: 'Stiege', d: 'M30 160 L30 120 L90 120 L90 80 L150 80 L150 40 L210 40', lvl: 1 },
  { name: 'Welle', d: 'M20 100 Q50 40 80 100 T140 100 T200 100 T260 100', lvl: 2 },
  { name: 'Zickzack', d: 'M20 140 L60 60 L100 140 L140 60 L180 140 L220 60 L260 140', lvl: 2 },
  { name: 'Girlande', d: 'M20 70 Q50 150 80 70 Q110 150 140 70 Q170 150 200 70 Q230 150 260 70', lvl: 3 },
  { name: 'Kreis', d: 'M150 30 A70 70 0 1 1 149.9 30', lvl: 3 },
  { name: 'Schleifen', d: 'M20 130 C70 130 80 50 55 50 C30 50 45 130 95 130 C145 130 155 50 130 50 C105 50 120 130 170 130 C220 130 230 50 205 50 C180 50 195 130 250 130', lvl: 4 },
  { name: 'Spirale', d: 'M150 100 a14 14 0 1 1 28 0 a28 28 0 1 1 -56 0 a42 42 0 1 1 84 0 a56 56 0 1 1 -112 0 a70 70 0 1 1 140 0', lvl: 5 },
];
const schwung: Activity = {
  id: 'schreiben.schwung', world: 'schreiben', title: 'Schwungübungen', dimension: 'Feinmotorik, Visuomotorik',
  goal: 'Linien, Wellen, Bögen und Schleifen mit dem Finger oder Stift nachfahren.',
  icon: { t: 'text', text: '∿', big: true }, levels: ALL,
  generate(level, r): TraceTask {
    const p = pick(r, PATHS.filter((x) => x.lvl === level));
    return { kind: 'trace', prompt: `Fahr die ${p.name === 'Kreis' ? 'Kreislinie' : p.name} langsam mit dem Finger nach. Starte beim grünen Punkt.`, promptText: `${p.name} nachfahren`, path: p.d, parentNote: 'Digitale Übungen ersetzen nicht das Malen mit echtem Stift. Siehe druckbare Arbeitsblätter.' };
  },
};
const zeichen: Activity = {
  id: 'schreiben.zeichen', world: 'schreiben', title: 'Zahlen & Buchstaben', dimension: 'Grafomotorik',
  goal: 'Zahlen und Buchstaben nachspuren.',
  icon: { t: 'text', text: '3', big: true }, levels: [2, 3, 4, 5],
  generate(level, r): TraceTask {
    const g = level === 2 ? String(int(r, 0, 9)) : level === 3 ? pick(r, L1) : level === 4 ? pick(r, L2) : pick(r, 'abdehmnoptu'.split(''));
    return { kind: 'trace', prompt: `Spure ${/\d/.test(g) ? 'die Zahl' : 'den Buchstaben'} langsam nach.`, path: '', glyph: g, parentNote: 'Richtige Schreibrichtung bitte zusätzlich auf Papier zeigen (Bewegungsablauf wird hier noch nicht geprüft).' };
  },
};

/* ===================== Gefühlswelt ===================== */
const SITU: { text: string; ok: Emotion[] }[] = [
  { text: 'Das Eis ist auf den Boden gefallen.', ok: ['traurig', 'wuetend'] },
  { text: 'Heute ist Geburtstag, und es gibt eine Überraschung.', ok: ['froh', 'ueberrascht'] },
  { text: 'Draußen donnert es ganz laut.', ok: ['aengstlich', 'ueberrascht'] },
  { text: 'Jemand hat den Turm umgeworfen, den das Kind gebaut hat.', ok: ['wuetend', 'traurig'] },
  { text: 'Das Kind darf mit seiner Freundin spielen.', ok: ['froh'] },
  { text: 'Das Kind liegt in der warmen Badewanne.', ok: ['ruhig', 'froh'] },
];
const gesichter: Activity = {
  id: 'gefuehle.gesichter', world: 'gefuehle', title: 'Gefühle erkennen', dimension: 'Emotionale Kompetenz',
  goal: 'Gefühle an Gesichtern und in Situationen erkennen und benennen. Mehrere Antworten können passen.',
  icon: { t: 'face', emotion: 'froh' }, levels: [1, 2, 3, 4],
  reviewNote: 'Emotionsdarstellungen und Situationen pädagogisch prüfen lassen.',
  generate(level, r) {
    if (level === 4) {
      const s = pick(r, SITU);
      const all: Emotion[] = ['froh', 'traurig', 'wuetend', 'aengstlich', 'ueberrascht', 'ruhig'];
      const opts = shuffle(r, [...s.ok, ...sample(r, all.filter((e) => !s.ok.includes(e)), 4 - s.ok.length)]);
      return choice({
        prompt: `${s.text} Wie könnte sich das Kind fühlen?`, anyOf: true,
        options: opts.map((e) => ({ t: 'face', emotion: e } as Visual)), correct: opts.map((e, i) => (s.ok.includes(e) ? i : -1)).filter((i) => i >= 0), optionLabels: opts.map((e) => EMO_WORD[e]),
        explain: `Da kann man sich zum Beispiel ${s.ok.map((e) => EMO_WORD[e]).join(' oder ')} fühlen. Jeder fühlt ein bisschen anders.`,
      });
    }
    const pool: Emotion[] = level === 1 ? ['froh', 'traurig'] : level === 2 ? ['froh', 'traurig', 'wuetend'] : ['froh', 'traurig', 'wuetend', 'aengstlich', 'ueberrascht'];
    const opts = level === 3 ? sample(r, pool, 4) : shuffle(r, pool);
    const t = pick(r, opts);
    return choice({ prompt: `Zeig mir das ${EMO_WORD[t]}e Gesicht.`, options: opts.map((e) => ({ t: 'face', emotion: e } as Visual)), correct: [opts.indexOf(t)], optionLabels: opts.map((e) => EMO_WORD[e]), explain: `So sieht ${EMO_WORD[t]} aus.` });
  },
};
const gefuehlReden: Activity = {
  id: 'gefuehle.reden', world: 'gefuehle', title: 'Über Gefühle reden', dimension: 'Gefühle ausdrücken, Selbstregulation',
  goal: 'Über eigene Gefühle und hilfreiche Strategien sprechen.',
  icon: { t: 'face', emotion: 'ruhig' }, levels: [3, 4, 5],
  generate(_level, r): OpenTask {
    const q = pick(r, [
      { e: 'wuetend' as Emotion, p: 'Was kann helfen, wenn man wütend ist?', s: ['Man kann tief atmen …', 'Man kann sagen: Ich bin wütend.'], m: 'Tief durchatmen, bis fünf zählen, sagen „Ich bin wütend“ oder eine Pause machen.' },
      { e: 'traurig' as Emotion, p: 'Was kann helfen, wenn man traurig ist?', s: ['Man kann zu jemandem gehen …'], m: 'Mit jemandem reden, kuscheln oder um Hilfe bitten.' },
      { e: 'aengstlich' as Emotion, p: 'Was kannst du sagen, wenn du Angst hast?', s: ['Ich habe Angst, weil …'], m: '„Ich habe Angst. Kannst du bei mir bleiben?“' },
      { e: 'froh' as Emotion, p: 'Wann bist du fröhlich?', s: ['Ich bin fröhlich, wenn …'], m: 'Ich bin fröhlich, wenn ich spielen darf.' },
    ]);
    return { kind: 'open', prompt: q.p, stimulus: { t: 'face', emotion: q.e }, scaffolds: q.s, model: q.m, parentNote: 'Jede ehrliche Antwort ist richtig. Zeigen und Vormachen zählt genauso wie Sprechen.' };
  },
};

/* ===================== Rätselwelt (always open, no locks) ===================== */
const DIRS: Record<string, [number, number]> = { hoch: [0, -1], runter: [0, 1], links: [-1, 0], rechts: [1, 0] };
export function bfs(size: number, start: Cell, goal: Cell, walls: Cell[]): number {
  const wall = new Set(walls.map((w) => w.join(',')));
  const dist = new Map<string, number>([[start.join(','), 0]]);
  const q: Cell[] = [start];
  while (q.length) {
    const c = q.shift()!;
    const d = dist.get(c.join(','))!;
    if (c[0] === goal[0] && c[1] === goal[1]) return d;
    for (const [dx, dy] of Object.values(DIRS)) {
      const n: Cell = [c[0] + dx, c[1] + dy];
      const k = n.join(',');
      if (n[0] < 0 || n[1] < 0 || n[0] >= size || n[1] >= size || wall.has(k) || dist.has(k)) continue;
      dist.set(k, d + 1);
      q.push(n);
    }
  }
  return -1;
}
export const pfeile: Activity = {
  id: 'knobeln.pfeile', world: 'knobeln', title: 'Pfeil-Programm', dimension: 'Algorithmisches Denken, Planung',
  goal: 'Mit Richtungspfeilen einen Weg planen – wie ein kleines Programm.',
  icon: { t: 'text', text: '→↑', big: true }, levels: ALL,
  generate(level, r): ArrowTask {
    const size = [4, 4, 5, 5, 6][level - 1];
    const nWalls = [0, 2, 3, 5, 8][level - 1];
    const [dmin, dmax] = [[2, 3], [3, 4], [4, 6], [5, 7], [7, 10]][level - 1];
    for (let t = 0; t < 500; t++) {
      const start: Cell = [int(r, 0, size - 1), int(r, 0, size - 1)];
      const goal: Cell = [int(r, 0, size - 1), int(r, 0, size - 1)];
      const walls: Cell[] = [];
      while (walls.length < nWalls) {
        const w: Cell = [int(r, 0, size - 1), int(r, 0, size - 1)];
        if ((w[0] !== start[0] || w[1] !== start[1]) && (w[0] !== goal[0] || w[1] !== goal[1]) && !walls.some((x) => x[0] === w[0] && x[1] === w[1])) walls.push(w);
      }
      const d = bfs(size, start, goal, walls);
      if (d >= dmin && d <= dmax) {
        return { kind: 'arrows', prompt: 'Hilf dem Stern zum Haus! Lege Pfeile hintereinander und drücke dann auf Los.', promptText: 'Lege den Weg mit Pfeilen.', size, start, goal, walls, optimal: d, maxSteps: d + 6, explain: `Der kürzeste Weg hat ${d} Schritte.` };
      }
    }
    return { kind: 'arrows', prompt: 'Hilf dem Stern zum Haus!', size: 4, start: [0, 0], goal: [2, 0], walls: [], optimal: 2, maxSteps: 8 };
  },
};

interface Clue { text: string; test: (n: number) => boolean }
function cluesFor(t: number, max: number, r: Rng): Clue[] {
  const a = int(r, Math.max(0, t - 6), t - 1), b = int(r, t + 1, Math.min(max + 1, t + 6));
  const cs: Clue[] = [
    { text: `Sie ist größer als ${a}.`, test: (n) => n > a },
    { text: `Sie ist kleiner als ${b}.`, test: (n) => n < b },
    t % 2 === 0 ? { text: 'Sie ist gerade.', test: (n) => n % 2 === 0 } : { text: 'Sie ist ungerade.', test: (n) => n % 2 === 1 },
  ];
  if (t % 5 === 0) cs.push({ text: 'Man sagt sie beim Zählen in Fünferschritten.', test: (n) => n % 5 === 0 });
  else cs.push({ text: 'Man sagt sie nicht beim Zählen in Fünferschritten.', test: (n) => n % 5 !== 0 });
  if (t >= 10) cs.push({ text: `Sie hat ${Math.floor(t / 10)} Zehner.`, test: (n) => Math.floor(n / 10) === Math.floor(t / 10) });
  return shuffle(r, cs);
}
export const zahlenraetsel: Activity = {
  id: 'knobeln.zahlenraetsel', world: 'knobeln', title: 'Zahlen-Detektiv', dimension: 'Deduktives Denken, Zahlenverständnis',
  goal: 'Aus mehreren Hinweisen die eine passende Zahl erschließen.',
  icon: { t: 'text', text: '?', big: true }, levels: ALL,
  generate(level, r) {
    const max = [10, 10, 20, 50, 100][level - 1];
    for (let tries = 0; tries < 200; tries++) {
      const t = int(r, 2, max - 1);
      const all = cluesFor(t, max, r);
      const used: Clue[] = [];
      let cand = Array.from({ length: max }, (_, i) => i + 1);
      for (const c of all) {
        const next = cand.filter(c.test);
        if (next.length < cand.length) { used.push(c); cand = next; }
        if (cand.length === 1) break;
      }
      if (cand.length !== 1 || used.length > (level <= 2 ? 3 : 4) || used.length < Math.min(2, level)) continue;
      const near = Array.from({ length: max }, (_, i) => i + 1).filter((n) => n !== t).sort((x, y) => used.filter((c) => !c.test(x)).length - used.filter((c) => !c.test(y)).length || Math.abs(x - t) - Math.abs(y - t)).slice(0, 3);
      const opts = shuffle(r, [t, ...near]);
      return choice({
        prompt: `Ich denke an eine Zahl. ${used.map((c) => c.text).join(' ')} Welche Zahl ist es?`, promptText: used.map((c) => c.text).join(' '),
        options: opts.map((n) => ({ t: 'num', value: n } as Visual)), correct: [opts.indexOf(t)], optionLabels: opts.map(String),
        explain: `Nur die ${t} passt zu allen Hinweisen.`, parentNote: 'Hinweise einzeln wiederholen lassen (Lautsprecher) und unpassende Zahlen gemeinsam ausschließen.',
      });
    }
    return choice({ prompt: 'Ich denke an eine Zahl. Sie ist größer als 3 und kleiner als 5. Welche Zahl ist es?', options: [3, 4, 5].map((n) => ({ t: 'num', value: n } as Visual)), correct: [1] });
  },
};

export const BUCHSTABEN = [grossklein, gleich, wortbild];
export const BILDER = [schatten, drehen];
export const GERAEUSCHE = [hochtief, langkurz, wieviele];
export const SCHREIBEN = [schwung, zeichen];
export const GEFUEHLE = [gesichter, gefuehlReden];
export const RAETSEL = [pfeile, zahlenraetsel, raetselMatrizen];
