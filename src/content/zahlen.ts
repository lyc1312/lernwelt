import { int, pick, shuffle, type Rng } from '../core/rng';
import type { Activity, Level, Visual } from '../core/types';
import { PICS, picsBy } from '../art/pictures';
import { choice, countNoun, numberOptions, zahlWort } from './helpers';

const COUNTABLE = picsBy((p) => ['obst', 'gemuese', 'tier', 'spielzeug'].includes(p.cat) || p.cat === 'himmel');
const ALL: Level[] = [1, 2, 3, 4, 5];

const zaehlen: Activity = {
  id: 'zahlen.zaehlen', world: 'zahlen', title: 'Wie viele?', dimension: 'Mengenverständnis, Zählen',
  goal: 'Gegenstände abzählen und die passende Zahl finden (Eins-zu-eins-Zuordnung, Zahl-Menge).',
  icon: { t: 'group', name: 'apfel', n: 3 }, levels: ALL,
  generate(level, r) {
    if (level >= 4) {
      const total = level === 4 ? int(r, 21, 59) : int(r, 41, 99);
      const tens = Math.floor(total / 10), ones = total % 10;
      const o = numberOptions(r, total, 4, 10, 99, 10);
      return choice({
        prompt: `Ein blauer Stab hat zehn Würfel. Wie viele Würfel sind es zusammen?`,
        promptText: 'Wie viele Würfel sind es zusammen?',
        stimulus: { t: 'tens', tens, ones }, options: o.options, correct: o.correct, optionLabels: o.labels,
        explain: `${tens} Zehner und ${ones} Einer. Das sind ${total}.`,
        parentNote: 'Stellenwert: Zehnerstäbe und Einerwürfel. Gemeinsam laut in Zehnerschritten zählen hilft.',
      });
    }
    const name = pick(r, COUNTABLE);
    const [min, max] = level === 1 ? [1, 5] : level === 2 ? [3, 10] : [7, 15];
    const n = int(r, min, max);
    const o = numberOptions(r, n, level === 1 ? 3 : 4, 1, 20, 2);
    const p = PICS[name];
    return choice({
      prompt: `Wie viele ${p.plural} siehst du? Tippe auf die richtige Zahl.`,
      promptText: `Wie viele ${p.plural}?`,
      stimulus: { t: 'group', name, n, layout: level === 3 ? 'scatter' : 'grid', seed: int(r, 1, 9999) },
      options: o.options, correct: o.correct, optionLabels: o.labels,
      explain: `Wir zählen gemeinsam. Es sind ${countNoun(n, name)}.`,
      parentNote: 'Tipp: mit dem Finger auf jeden Gegenstand zeigen und dabei zählen.',
    });
  },
};

const vergleich: Activity = {
  id: 'zahlen.vergleich', world: 'zahlen', title: 'Wo sind mehr?', dimension: 'Mengen vergleichen',
  goal: 'Mengen vergleichen (mehr, weniger) – auch wenn die Anordnung täuscht; später Zahlen vergleichen.',
  icon: { t: 'row', items: [{ t: 'dots', n: 2, layout: 'dice' }, { t: 'dots', n: 5, layout: 'dice' }] }, levels: ALL,
  generate(level, r) {
    if (level >= 4) {
      const n = level === 4 ? 2 : 3;
      const set = new Set<number>();
      while (set.size < n) set.add(int(r, level === 4 ? 10 : 20, level === 4 ? 60 : 100));
      const nums = shuffle(r, [...set]);
      const askSmall = r() < 0.5;
      const target = askSmall ? Math.min(...nums) : Math.max(...nums);
      return choice({
        prompt: askSmall ? 'Welche Zahl ist die kleinste?' : 'Welche Zahl ist die größte?',
        options: nums.map((v): Visual => ({ t: 'num', value: v })), correct: [nums.indexOf(target)], optionLabels: nums.map(String),
        explain: `${target} ist ${askSmall ? 'die kleinste' : 'die größte'} Zahl. Schau zuerst auf die Zehner.`,
      });
    }
    const name = pick(r, COUNTABLE);
    let a: number, b: number;
    if (level === 1) { a = int(r, 1, 3); b = a + int(r, 3, 4); }
    else if (level === 2) { a = int(r, 2, 7); b = a + int(r, 2, 3); }
    else { a = int(r, 4, 8); b = a + 1; }
    const askLess = level >= 2 && r() < 0.4;
    const groups = shuffle(r, [a, b]);
    // Level 3: the smaller set is spread out wide, the larger set packed tight (misleading space cue).
    const opts: Visual[] = groups.map((n) => ({ t: 'group', name, n, layout: level === 3 ? (n === a ? 'wide' : 'tight') : 'grid', seed: n * 13 }));
    const target = askLess ? a : b;
    const p = PICS[name];
    return choice({
      prompt: askLess ? `Wo sind weniger ${p.plural}? Tippe auf die Gruppe.` : `Wo sind mehr ${p.plural}? Tippe auf die Gruppe.`,
      promptText: askLess ? 'Wo sind weniger?' : 'Wo sind mehr?',
      options: opts, correct: [groups.indexOf(target)], bigOptions: true,
      optionLabels: groups.map((n) => countNoun(n, name)),
      explain: `Hier sind ${a}, dort sind ${b}. ${b} ist mehr als ${a}.`,
      parentNote: level === 3 ? 'Hier ist die kleinere Menge absichtlich weiter auseinander gelegt (Mengeninvarianz).' : undefined,
    });
  },
};

const blitz: Activity = {
  id: 'zahlen.blitz', world: 'zahlen', title: 'Würfel & Felder', dimension: 'Simultanerfassung, strukturierte Mengen',
  goal: 'Kleine Mengen in Würfelbildern und Zehnerfeldern auf einen Blick erkennen.',
  icon: { t: 'dots', n: 5, layout: 'dice' }, levels: ALL,
  generate(level, r) {
    if (level === 4) {
      const a = int(r, 1, 6), b = int(r, 1, 6);
      const o = numberOptions(r, a + b, 4, 2, 12, 2);
      return choice({
        prompt: 'Wie viele Punkte sind es auf beiden Würfeln zusammen?', promptText: 'Wie viele Punkte zusammen?',
        stimulus: { t: 'row', items: [{ t: 'dots', n: a, layout: 'dice' }, { t: 'dots', n: b, layout: 'dice' }] },
        options: o.options, correct: o.correct, optionLabels: o.labels, explain: `${a} und ${b} sind zusammen ${a + b}.`,
      });
    }
    if (level === 5) {
      const n = int(r, 3, 9);
      const o = numberOptions(r, 10 - n, 4, 1, 9, 2);
      return choice({
        prompt: 'Wie viele Punkte fehlen, bis das Zehnerfeld voll ist?', promptText: 'Wie viele fehlen bis 10?',
        stimulus: { t: 'dots', n, layout: 'frame10' }, options: o.options, correct: o.correct, optionLabels: o.labels,
        explain: `${n} sind da. ${10 - n} fehlen noch bis zehn.`,
      });
    }
    const n = level === 1 ? int(r, 1, 3) : level === 2 ? int(r, 1, 6) : int(r, 4, 10);
    const o = numberOptions(r, n, level === 1 ? 3 : 4, 1, 10, 2);
    return choice({
      prompt: 'Wie viele Punkte siehst du?', stimulus: { t: 'dots', n, layout: level === 3 ? 'frame10' : 'dice' },
      options: o.options, correct: o.correct, optionLabels: o.labels, explain: `Es sind ${zahlWort(n)} Punkte.`,
      parentNote: level === 3 ? 'Zehnerfeld: Eine volle Reihe sind fünf. Das hilft beim schnellen Erkennen.' : undefined,
    });
  },
};

const reihe: Activity = {
  id: 'zahlen.reihe', world: 'zahlen', title: 'Zahlenreihe', dimension: 'Zahlenfolge, Zählen in Schritten',
  goal: 'Fehlende Zahlen in einer Zahlenreihe ergänzen – vorwärts, rückwärts und in Schritten.',
  icon: { t: 'row', items: [{ t: 'num', value: 1 }, { t: 'num', value: 2 }, null] }, levels: ALL,
  generate(level, r) {
    const len = level <= 2 ? 4 : 5;
    let step = 1, start: number, back = false;
    if (level === 1) start = int(r, 1, 2);
    else if (level === 2) start = int(r, 1, 7);
    else if (level === 3) { back = r() < 0.4; start = back ? int(r, 8, 20) : int(r, 4, 16); }
    else if (level === 4) { step = pick(r, [2, 5, 10]); start = step * int(r, 0, 3); }
    else { step = pick(r, [2, 3, 4, 5, 10]); back = r() < 0.4; start = back ? step * int(r, 6, 9) : step * int(r, 1, 5); }
    const seq = Array.from({ length: len }, (_, i) => start + (back ? -1 : 1) * step * i);
    const miss = level <= 2 ? len - 1 : int(r, 1, len - 1);
    const target = seq[miss];
    const o = numberOptions(r, target, 4, 0, 100, Math.max(2, step));
    return choice({
      prompt: back ? 'Die Zahlen werden kleiner. Welche Zahl fehlt?' : step > 1 ? `Hier wird in ${zahlWort(step)}er-Schritten gezählt. Welche Zahl fehlt?` : 'Welche Zahl fehlt?',
      promptText: 'Welche Zahl fehlt?',
      stimulus: { t: 'row', items: seq.map((v, i) => (i === miss ? null : { t: 'num', value: v })) },
      options: o.options, correct: o.correct, optionLabels: o.labels,
      explain: `Es fehlt die ${target}. ${seq.join(', ')}.`,
    });
  },
};

const rechnen: Activity = {
  id: 'zahlen.rechnen', world: 'zahlen', title: 'Rechnen', dimension: 'Addition, Subtraktion, Verdoppeln, Malnehmen',
  goal: 'Rechnen mit Bildern, dann mit Zahlen – bis zu ersten Mal-Aufgaben und Sachaufgaben.',
  icon: { t: 'text', text: '2+1', big: true }, levels: ALL,
  generate(level, r) {
    const name = pick(r, picsBy((p) => p.cat === 'obst'));
    const p = PICS[name];
    if (level <= 2) {
      const sub = level === 2 && r() < 0.5;
      let a: number, b: number;
      if (!sub) { a = int(r, 1, level === 1 ? 3 : 6); b = int(r, 1, (level === 1 ? 5 : 10) - a); }
      else { a = int(r, 3, 9); b = int(r, 1, a - 1); }
      const res = sub ? a - b : a + b;
      const o = numberOptions(r, res, level === 1 ? 3 : 4, 0, 10, 2);
      return choice({
        prompt: sub ? `Da sind ${countNoun(a, name)}. ${countNoun(b, name)} ${b === 1 ? 'wird' : 'werden'} gegessen. Wie viele bleiben übrig?` : `Hier sind ${countNoun(a, name)} und da ${b === 1 ? 'ist' : 'sind'} noch ${countNoun(b, name)}. Wie viele sind es zusammen?`,
        promptText: sub ? `${a} − ${b} = ?` : `${a} + ${b} = ?`,
        stimulus: { t: 'row', items: [{ t: 'group', name, n: a, layout: 'tight' }, { t: 'text', text: sub ? '−' : '+', big: true }, { t: 'group', name, n: b, layout: 'tight' }] },
        options: o.options, correct: o.correct, optionLabels: o.labels,
        explain: sub ? `${a} weniger ${b} sind ${res}.` : `${a} und ${b} sind zusammen ${res}. Zum Beispiel weiterzählen: ${a}, dann ${Array.from({ length: b }, (_, i) => a + i + 1).join(', ')}.`,
      });
    }
    if (level === 3) {
      const sub = r() < 0.4;
      const a = sub ? int(r, 8, 20) : int(r, 3, 12);
      const b = sub ? int(r, 1, Math.min(9, a)) : int(r, 2, 20 - a);
      const res = sub ? a - b : a + b;
      const o = numberOptions(r, res, 4, 0, 20, 3);
      return choice({
        prompt: sub ? `Rechne: ${a} minus ${b}.` : `Rechne: ${a} plus ${b}.`, promptText: `${a} ${sub ? '−' : '+'} ${b} = ?`,
        stimulus: { t: 'text', text: `${a} ${sub ? '−' : '+'} ${b} = ?`, big: true },
        options: o.options, correct: o.correct, optionLabels: o.labels, explain: `${a} ${sub ? 'minus' : 'plus'} ${b} ist ${res}.`,
        parentNote: 'Bei Bedarf echte Gegenstände zum Nachlegen verwenden.',
      });
    }
    if (level === 4) {
      const kind = pick(r, ['tens', 'double', 'half']);
      if (kind === 'double' || kind === 'half') {
        const n = int(r, 2, 15);
        const res = kind === 'double' ? n * 2 : n;
        const shown = kind === 'double' ? n : n * 2;
        const o = numberOptions(r, res, 4, 1, 40, 3);
        return choice({
          prompt: kind === 'double' ? `Was ist das Doppelte von ${shown}?` : `Was ist die Hälfte von ${shown}?`,
          stimulus: { t: 'text', text: kind === 'double' ? `${shown} + ${shown} = ?` : `${shown} : 2 = ?`, big: true },
          options: o.options, correct: o.correct, optionLabels: o.labels,
          explain: kind === 'double' ? `${shown} und noch einmal ${shown} sind ${res}.` : `${shown} in zwei gleiche Teile: jeder Teil hat ${res}.`,
        });
      }
      const a = 10 * int(r, 1, 6) + (r() < 0.5 ? int(r, 1, 9) : 0);
      const b = 10 * int(r, 1, Math.floor((99 - a) / 10));
      const o = numberOptions(r, a + b, 4, 10, 100, 10);
      return choice({
        prompt: `Rechne: ${a} plus ${b}.`, stimulus: { t: 'text', text: `${a} + ${b} = ?`, big: true },
        options: o.options, correct: o.correct, optionLabels: o.labels, explain: `Zehner zu Zehnern: ${a} plus ${b} ist ${a + b}.`,
      });
    }
    const groups = int(r, 2, 5), each = int(r, 2, 5);
    const o = numberOptions(r, groups * each, 4, 2, 30, 3);
    return choice({
      prompt: `Auf ${zahlWort(groups)} Tellern liegen je ${zahlWort(each)} ${p.plural}. Wie viele ${p.plural} sind es insgesamt?`,
      promptText: `${groups} mal ${each} = ?`,
      stimulus: { t: 'row', items: Array.from({ length: groups }, () => ({ t: 'group', name, n: each, layout: 'plate' } as Visual)) },
      options: o.options, correct: o.correct, optionLabels: o.labels,
      explain: `${groups} mal ${each} ist ${groups * each}. Zum Beispiel: ${Array.from({ length: groups }, () => each).join(' plus ')}.`,
      parentNote: 'Malnehmen als wiederholte Addition gleicher Gruppen.',
    });
  },
};

export const ZAHLEN: Activity[] = [zaehlen, vergleich, blitz, reihe, rechnen];
export type { Rng };
