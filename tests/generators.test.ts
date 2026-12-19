import { describe, expect, it } from 'vitest';
import { ACTIVITIES } from '../src/content';
import { makeRng } from '../src/core/rng';
import type { ChoiceTask, Level, Visual } from '../src/core/types';
import { makeMatrix, makePattern } from '../src/content/logik';
import { bfs, randomPoly, rotations } from '../src/content/weitere';
import { PICS } from '../src/art/pictures';
import { CONFUSE, L1, L2 } from '../src/content/weitere';
import { LETTER_NAMES, letterName, letterWithCase } from '../src/content/letters';

const SEEDS = 150;
const key = (v: Visual) => JSON.stringify(v);

describe('every activity generates valid tasks on every level (reproducible seeds)', () => {
  for (const a of ACTIVITIES) {
    for (const level of a.levels) {
      it(`${a.id} – Stufe ${level}`, () => {
        for (let s = 1; s <= SEEDS; s++) {
          const t = a.generate(level as Level, makeRng(s * 7919 + level));
          expect(t.prompt.length).toBeGreaterThan(5);
          expect(t.prompt).not.toMatch(/undefined|NaN|\[object/);
          if (t.kind === 'choice') validateChoice(t, `${a.id} L${level} seed ${s}`);
          if (t.kind === 'open') { expect(t.scaffolds.length).toBeGreaterThan(0); expect(t.model).not.toMatch(/undefined/); }
          if (t.kind === 'sequence') { expect(t.sequence.length).toBeGreaterThanOrEqual(2); t.sequence.forEach((c) => expect(c).toBeLessThan(t.grid * t.grid)); }
          if (t.kind === 'picmemory') t.sequence.forEach((n) => expect(t.pool).toContain(n));
          if (t.kind === 'audiospan') expect(new Set(t.digits).size).toBe(t.digits.length);
          if (t.kind === 'gonogo') { expect(t.trials.some((x) => x.go)).toBe(true); expect(t.trials.some((x) => !x.go)).toBe(true); expect(t.showMs).toBeGreaterThanOrEqual(1500); }
          if (t.kind === 'arrows') expect(bfs(t.size, t.start, t.goal, t.walls)).toBe(t.optimal);
        }
      });
    }
  }
});

function validateChoice(t: ChoiceTask, ctx: string) {
  expect(t.options.length, ctx).toBeGreaterThanOrEqual(2);
  expect(t.correct.length, ctx).toBeGreaterThanOrEqual(1);
  t.correct.forEach((i) => expect(i, ctx).toBeLessThan(t.options.length));
  if (!t.multi && !t.anyOf) expect(t.correct.length, ctx).toBe(1);
  // No duplicate answer options unless the task is a multi-select search / odd-one-out grid.
  const isSearch = t.multi || t.options.length > 8 || /anders als die anderen/.test(t.prompt);
  if (!isSearch) {
    const keys = t.options.map(key);
    expect(new Set(keys).size, `${ctx}: duplicate options ${keys.join(' | ')}`).toBe(keys.length);
  }
  // Single-answer tasks: the correct option must be unique among the options.
  if (!t.multi && !t.anyOf) {
    const ck = key(t.options[t.correct[0]]);
    expect(t.options.filter((o) => key(o) === ck).length, ctx).toBe(1);
  }
}

describe('arithmetic answers are correct', () => {
  const rechnen = ACTIVITIES.find((a) => a.id === 'zahlen.rechnen')!;
  it('Rechnen: option value equals computed result', () => {
    for (const level of [1, 2, 3, 4, 5] as Level[]) for (let s = 1; s <= 300; s++) {
      const t = rechnen.generate(level, makeRng(s)) as ChoiceTask;
      const txt = (t.stimulus?.t === 'text' ? t.stimulus.text : t.promptText) ?? '';
      const m = txt.match(/(\d+)\s*([+−:]|mal)\s*(\d+)/);
      if (!m) continue;
      const a = +m[1], b = +m[3];
      const exp = m[2] === '+' ? a + b : m[2] === '−' ? a - b : m[2] === ':' ? a / b : a * b;
      const v = t.options[t.correct[0]] as { t: 'num'; value: number };
      expect(v.value, txt).toBe(exp);
    }
  });
  it('Wie viele: answer equals number of objects', () => {
    const z = ACTIVITIES.find((a) => a.id === 'zahlen.zaehlen')!;
    for (const level of [1, 2, 3, 4, 5] as Level[]) for (let s = 1; s <= 300; s++) {
      const t = z.generate(level, makeRng(s)) as ChoiceTask;
      const ans = (t.options[t.correct[0]] as any).value;
      const st = t.stimulus as any;
      expect(ans).toBe(st.t === 'tens' ? st.tens * 10 + st.ones : st.n);
    }
  });
  it('Zahlenreihe: missing number continues the sequence', () => {
    const z = ACTIVITIES.find((a) => a.id === 'zahlen.reihe')!;
    for (const level of [1, 2, 3, 4, 5] as Level[]) for (let s = 1; s <= 300; s++) {
      const t = z.generate(level, makeRng(s)) as ChoiceTask;
      const items = (t.stimulus as any).items as ({ value: number } | null)[];
      const ans = (t.options[t.correct[0]] as any).value;
      const full = items.map((x) => (x ? x.value : ans));
      const step = full[1] - full[0];
      for (let i = 1; i < full.length; i++) expect(full[i] - full[i - 1]).toBe(step);
    }
  });
  it('Mengenvergleich: the chosen group really has more/less', () => {
    const z = ACTIVITIES.find((a) => a.id === 'zahlen.vergleich')!;
    for (const level of [1, 2, 3] as Level[]) for (let s = 1; s <= 300; s++) {
      const t = z.generate(level, makeRng(s)) as ChoiceTask;
      const ns = t.options.map((o: any) => o.n);
      const pick = ns[t.correct[0]];
      expect(pick).toBe(/weniger/.test(t.prompt) ? Math.min(...ns) : Math.max(...ns));
      expect(ns[0]).not.toBe(ns[1]);
    }
  });
});

describe('logic generators are unambiguous', () => {
  it('3×3 matrices: latin attributes appear exactly once per row and column', () => {
    for (const d of [4, 5, 6, 7]) for (let s = 1; s <= 300; s++) {
      const m = makeMatrix(d, makeRng(s));
      for (const a of m.latin) for (let i = 0; i < 3; i++) {
        const row = new Set([0, 1, 2].map((c) => (m.full[i * 3 + c] as any)[a]));
        const col = new Set([0, 1, 2].map((r) => (m.full[r * 3 + i] as any)[a]));
        expect(row.size).toBe(3); expect(col.size).toBe(3);
      }
      m.distract.forEach((x) => expect(key(x)).not.toBe(key(m.correct)));
    }
  });
  it('patterns: correct answer follows the rule; at least two full periods visible', () => {
    for (const l of [1, 2, 3, 4, 5] as Level[]) for (let s = 1; s <= 300; s++) {
      const p = makePattern(l, makeRng(s));
      expect(key(p.correct)).toBe(key(p.item(p.miss)));
      const maxP = Math.max(...p.rules.map((r) => r.seq.length));
      expect(p.items.length).toBeGreaterThanOrEqual(2 * maxP);
    }
  });
  it('odd-one-out with shapes: exactly one attribute separates exactly one item', () => {
    const a = ACTIVITIES.find((x) => x.id === 'logik.passtnicht')!;
    for (const l of [3, 4, 5] as Level[]) for (let s = 1; s <= 300; s++) {
      const t = a.generate(l, makeRng(s)) as ChoiceTask;
      const items = t.options as any[];
      let singles = 0;
      for (const attr of ['shape', 'color', 'size']) {
        const counts: Record<string, number> = {};
        items.forEach((v) => (counts[v[attr]] = (counts[v[attr]] ?? 0) + 1));
        const vals = Object.values(counts);
        if (vals.length === 2 && vals.includes(1) && vals.includes(items.length - 1)) {
          singles++;
          const oddVal = Object.keys(counts).find((k) => counts[k] === 1);
          expect(items[t.correct[0]][attr]).toBe(oddVal);
        }
      }
      expect(singles, `seed ${s}`).toBe(1);
    }
  });
  it('mental rotation: shapes are chiral; distractors are never rotations', () => {
    for (let s = 1; s <= 300; s++) {
      const r = makeRng(s);
      const p = randomPoly(r, 4 + (s % 3));
      const rk = new Set(rotations(p).map((x) => JSON.stringify(x)));
      expect(rk.has(JSON.stringify(rotations(p.map(([x, y]) => [-x, y] as [number, number]))[0]))).toBe(false);
    }
    const a = ACTIVITIES.find((x) => x.id === 'bilder.drehen')!;
    for (const l of [1, 2, 3, 4, 5] as Level[]) for (let s = 1; s <= 200; s++) {
      const t = a.generate(l, makeRng(s)) as ChoiceTask;
      const base = (t.stimulus as any).cells;
      const rk = new Set(rotations(base).map((x) => JSON.stringify(x)));
      t.options.forEach((o: any, i) => expect(rk.has(JSON.stringify(rotations(o.cells)[0])) || rk.has(JSON.stringify(o.cells))).toBe(t.correct.includes(i)));
    }
  });
  it('number detective: exactly one option satisfies all clues', () => {
    const a = ACTIVITIES.find((x) => x.id === 'knobeln.zahlenraetsel')!;
    for (const l of [1, 2, 3, 4, 5] as Level[]) for (let s = 1; s <= 200; s++) {
      const t = a.generate(l, makeRng(s)) as ChoiceTask;
      const nums = t.options.map((o: any) => o.value as number);
      const ok = nums.filter((n) => checkClues(t.prompt, n));
      expect(ok, t.prompt).toEqual([nums[t.correct[0]]]);
    }
  });
});

function checkClues(p: string, n: number): boolean {
  const gt = p.match(/größer als (\d+)/); if (gt && !(n > +gt[1])) return false;
  const lt = p.match(/kleiner als (\d+)/); if (lt && !(n < +lt[1])) return false;
  if (/Sie ist gerade/.test(p) && n % 2) return false;
  if (/Sie ist ungerade/.test(p) && n % 2 === 0) return false;
  if (/sagt sie beim Zählen in Fünfer/.test(p) && n % 5) return false;
  if (/sagt sie nicht beim Zählen in Fünfer/.test(p) && n % 5 === 0) return false;
  const z = p.match(/hat (\d+) Zehner/); if (z && Math.floor(n / 10) !== +z[1]) return false;
  return true;
}

describe('picture library', () => {
  it('every picture has complete linguistic data', () => {
    for (const [k, p] of Object.entries(PICS)) {
      expect(p.word, k).toBeTruthy(); expect(p.plural, k).toBeTruthy(); expect(p.cue, k).toBeTruthy();
      expect(p.split.split('-').length, `${k} syllables`).toBe(p.syllables);
      expect(p.split.replace(/-/g, '').toLowerCase(), k).toBe(p.word.toLowerCase());
    }
  });
});

describe('letter names (Buchstabenwelt) – names only, never isolated letters or sounds', () => {
  const SINGLE = /(^|[\s„"(])[A-Za-zÄÖÜäöüß](?=$|[\s.,!?“")])/;
  const letterGames = ['buchstaben.grossklein', 'buchstaben.gleich', 'schreiben.zeichen'];

  it('every letter used in the app has an entry in the name table', () => {
    const used = new Set<string>([...L1, ...L2, ...Object.keys(CONFUSE), ...Object.values(CONFUSE).flat()]);
    for (const id of letterGames) {
      const a = ACTIVITIES.find((x) => x.id === id)!;
      for (const level of a.levels) for (let s = 1; s <= 200; s++) {
        const t = a.generate(level as Level, makeRng(s));
        if (t.kind === 'trace' && t.glyph && /\p{L}/u.test(t.glyph)) used.add(t.glyph);
        if (t.kind === 'choice') for (const v of [t.stimulus, ...t.options]) if (v?.t === 'text' && /^\p{L}$/u.test(v.text)) used.add(v.text);
      }
    }
    expect(used.size).toBeGreaterThan(20);
    for (const ch of used) expect(LETTER_NAMES[ch === 'ß' ? 'ß' : ch.toUpperCase()], ch).toBeTruthy();
  });

  it('the table covers the whole alphabet plus Ä, Ö, Ü, ß with the agreed names', () => {
    expect(Object.keys(LETTER_NAMES)).toHaveLength(30);
    expect(LETTER_NAMES.B).toBe('Be'); expect(LETTER_NAMES.V).toBe('Vau'); expect(LETTER_NAMES.Q).toBe('Ku'); expect(LETTER_NAMES.ß).toBe('Eszett');
    expect(letterWithCase('B')).toBe('großes Be'); expect(letterWithCase('b')).toBe('kleines Be');
    expect(() => letterName('1')).toThrow();
  });

  it('letter tasks speak names: prompt, answer cards and feedback never contain a single bare letter', () => {
    for (const id of ['buchstaben.grossklein', 'buchstaben.gleich']) {
      const a = ACTIVITIES.find((x) => x.id === id)!;
      for (const level of a.levels) for (let s = 1; s <= 200; s++) {
        const t = a.generate(level as Level, makeRng(s)) as ChoiceTask;
        expect(t.optionSpeech, id).toHaveLength(t.options.length);
        for (const txt of [t.prompt, t.okText ?? "", t.explain ?? "", ...(t.optionSpeech ?? [])]) {
          // a single character is only allowed where it IS the name from the table (A, E, I, O, U, Ä, Ö, Ü)
          const bare = [...txt.matchAll(new RegExp(SINGLE, "g"))].map((m) => m[0].trim().replace(/^[„"(]/, ""));
          bare.forEach((b) => expect(Object.values(LETTER_NAMES), `${id}: ${txt}`).toContain(b));
        }
        const target = t.options[t.correct[0]] as Extract<Visual, { t: 'text' }>;
        expect(t.okText, id).toContain(letterName(target.text));
        expect(t.optionSpeech![t.correct[0]]).toContain(letterName(target.text));
        // speaker labels differ per card, so listening can never be confused with another card
        expect(new Set(t.optionSpeech).size).toBe(t.options.length);
      }
    }
  });
});

describe('Zahlenkarten werden vorgelesen (nur die Zahl, verrät nicht die Lösung)', () => {
  it('jede Aufgabe mit reinen Zahlenkarten hat zu jeder Karte genau ihre Zahl als Vorlese-Text', () => {
    let checked = 0;
    for (const a of ACTIVITIES) {
      for (const level of a.levels) {
        for (let s = 1; s <= 40; s++) {
          const t = a.generate(level as Level, makeRng(s * 104729 + level));
          if (t.kind !== 'choice' || !t.options.every((v) => v.t === 'num')) continue;
          checked++;
          expect(t.optionSpeech, `${a.id} L${level}`).toBeDefined();
          expect(t.optionSpeech!.length).toBe(t.options.length);
          t.options.forEach((v, i) => {
            const n = Number((v as { value: number | string }).value);
            const say = t.optionSpeech![i];
            expect(say.length).toBeGreaterThan(0);
            // Wort für 0–12, sonst die Ziffernfolge (Sprachausgabe liest sie auf Deutsch vor)
            if (n > 12) expect(say).toBe(String(n));
            else expect(say).toMatch(/^[a-zäöüß]+$/);
          });
          expect(new Set(t.optionSpeech).size).toBe(t.options.length);
        }
      }
    }
    expect(checked).toBeGreaterThan(50);
  });
});
