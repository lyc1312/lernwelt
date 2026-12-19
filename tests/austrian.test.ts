import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';
import { ACTIVITIES, WORLDS } from '../src/content';
import { makeRng } from '../src/core/rng';
import { LEVEL_NAMES, type Level, type Task } from '../src/core/types';
import { CATEGORY_WORD, PICS } from '../src/art/pictures';
import { PRAISE, RETRY } from '../src/ui/common';

/**
 * Österreichisches Standarddeutsch: alle kindgerichteten Texte werden gegen die
 * Verbotsliste in OESTERREICHISCH.md geprüft (linke Tabellenspalte).
 */
const ROOT = join(__dirname, '..');

/** Reads the "nicht verwenden" column of the table in OESTERREICHISCH.md. */
export function forbiddenWords(): string[] {
  const md = readFileSync(join(ROOT, 'OESTERREICHISCH.md'), 'utf8');
  const section = md.split(/^## Nicht verwenden/m)[1] ?? '';
  const words: string[] = [];
  for (const line of section.split('\n')) {
    const m = line.match(/^\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*$/);
    if (!m || /^-+$/.test(m[1]) || m[1] === 'nicht verwenden') continue;
    for (const w of m[1].split(',')) {
      const word = w.trim().replace(/…$/, '').trim();
      if (word) words.push(word);
    }
  }
  return words;
}

/** Internal ID that may stay (keeps saved progress); never shown to children or parents. */
const ALLOWED_LITERAL = /^knobeln(\.[a-z]+)?$/;

function findForbidden(text: string, words: string[]): string[] {
  const low = text.toLowerCase();
  return words.filter((w) => low.includes(w.toLowerCase()));
}

/** All string literals, template parts and JSX texts of a TS/TSX file. */
function literalsOf(file: string): string[] {
  const src = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const out: string[] = [];
  const walk = (n: ts.Node) => {
    if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n) || ts.isTemplateHead(n) || ts.isTemplateMiddle(n) || ts.isTemplateTail(n)) out.push(n.text);
    else if (ts.isJsxText(n)) out.push(n.text);
    n.forEachChild(walk);
  };
  walk(src);
  return out.filter((s) => !ALLOWED_LITERAL.test(s));
}

function filesIn(dir: string): string[] {
  return readdirSync(dir).flatMap((f: string) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? filesIn(p) : /\.(ts|tsx)$/.test(f) ? [p] : [];
  });
}

function taskTexts(t: Task): string[] {
  const out = [t.prompt, t.promptText ?? '', t.explain ?? '', t.parentNote ?? ''];
  if (t.kind === 'open') out.push(...t.scaffolds, t.model);
  if (t.kind === 'choice') {
    out.push(...(t.optionLabels ?? []), ...(t.optionSpeech ?? []), t.okText ?? '');
    if (t.audio?.a === 'speak') out.push(t.audio.text);
  }
  return out;
}

describe('Österreichisches Standarddeutsch (OESTERREICHISCH.md)', () => {
  const words = forbiddenWords();

  it('Verbotsliste wird gelesen', () => {
    expect(words.length).toBeGreaterThan(20);
    for (const w of ['Stuhl', 'Treppe', 'Kleiderschrank', 'Junge', 'Januar', 'Tschüss', 'gucken', 'Knobel']) expect(words).toContain(w);
  });

  it('keine Wörter der Verbotsliste in Texten im Ordner src/', () => {
    const hits: string[] = [];
    for (const f of filesIn(join(ROOT, 'src'))) {
      for (const s of literalsOf(f)) {
        const bad = findForbidden(s, words);
        if (bad.length) hits.push(`${f.replace(ROOT, '')}: „${s.trim().slice(0, 80)}“ → ${bad.join(', ')}`);
      }
    }
    expect(hits).toEqual([]);
  });

  it('keine Wörter der Verbotsliste in erzeugten Aufgaben, Hilfen und Modellsätzen', () => {
    const hits = new Set<string>();
    for (const a of ACTIVITIES) {
      for (const s of [a.title, a.goal, a.dimension, a.reviewNote ?? '']) findForbidden(s, words).forEach((w) => hits.add(`${a.id}: ${w}`));
      for (const level of a.levels) {
        for (let seed = 1; seed <= 120; seed++) {
          const t = a.generate(level as Level, makeRng(seed * 31 + level));
          for (const s of taskTexts(t)) findForbidden(s, words).forEach((w) => hits.add(`${a.id} Stufe ${level}: „${s.slice(0, 80)}“ → ${w}`));
        }
      }
    }
    expect([...hits]).toEqual([]);
  });

  it('keine Wörter der Verbotsliste in Wortbibliothek, Welten, Stufen und Rückmeldungen', () => {
    const texts: string[] = [
      ...Object.values(PICS).flatMap((p) => [p.word, p.plural, p.func, p.cue, p.split]),
      ...Object.values(CATEGORY_WORD).flatMap((c) => [c.plural, c.hint]),
      ...WORLDS.flatMap((w) => [w.title, w.spoken]),
      ...Object.values(LEVEL_NAMES), ...PRAISE, ...RETRY,
    ];
    const hits = texts.flatMap((s) => findForbidden(s, words).map((w) => `„${s}“ → ${w}`));
    expect(hits).toEqual([]);
  });

  it('keine Wörter der Verbotsliste in index.html und Manifest', () => {
    for (const f of ['index.html', 'public/manifest.webmanifest']) {
      expect(findForbidden(readFileSync(join(ROOT, f), 'utf8'), words), f).toEqual([]);
    }
  });

  it('Anlaut-Hinweiswörter beginnen wie das Bildwort (gleiche Anfangsbuchstaben)', () => {
    for (const [k, p] of Object.entries(PICS)) {
      // st/sch/sp sind eigene Anfangslaute: Hinweiswort muss denselben Anfang haben
      const head = (w: string) => (w.toLowerCase().match(/^(sch|st|sp|au|ei|eu|ä|ö|ü)/)?.[0] ?? w[0].toLowerCase());
      expect(head(p.cue), k).toBe(head(p.word));
    }
  });
});
