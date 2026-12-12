import { useMemo, useState } from 'react';
import { makeRng, int, pick, shuffle } from '../core/rng';
import type { Level, Visual } from '../core/types';
import { VisualView } from '../art/Visual';
import { PICS, picsBy } from '../art/pictures';
import { makePattern } from '../content/logik';
import { randomPoly, rotations } from '../content/weitere';

/**
 * Printable A4 worksheets generated from the same validated generators as the app.
 * 7 types × 5 levels × unlimited seeds. White background, low ink.
 */
type SheetType = 'zaehlen' | 'muster' | 'reihe' | 'schwung' | 'passtnicht' | 'drehen' | 'erzaehlen';
export const SHEET_TYPES: { id: SheetType; title: string; area: string }[] = [
  { id: 'zaehlen', title: 'Zählen und Zahl schreiben', area: 'Zahlen' },
  { id: 'reihe', title: 'Fehlende Zahlen ergänzen', area: 'Zahlen' },
  { id: 'muster', title: 'Muster fortsetzen', area: 'Logik' },
  { id: 'passtnicht', title: 'Was passt nicht? (einkreisen)', area: 'Logik / Sprache' },
  { id: 'drehen', title: 'Gedreht oder gespiegelt?', area: 'Wahrnehmung' },
  { id: 'schwung', title: 'Schwungübungen', area: 'Feinmotorik' },
  { id: 'erzaehlen', title: 'Bilder benennen und erzählen', area: 'Sprache' },
];

interface Item { v: Visual; answer?: string; lines?: boolean }

function build(type: SheetType, level: Level, seed: number): { intro: string; parent: string; items: Item[]; cols: number } {
  const r = makeRng(seed);
  switch (type) {
    case 'zaehlen': {
      const pool = picsBy((p) => ['obst', 'tier', 'spielzeug'].includes(p.cat));
      const max = [5, 10, 15, 20, 20][level - 1];
      return { intro: 'Zähle und schreibe die Zahl in das Kästchen.', parent: 'Beim Zählen mit dem Finger auf jedes Bild tippen lassen.', cols: 2,
        items: Array.from({ length: 6 }, () => { const n = int(r, 1, max); const name = pick(r, pool); return { v: { t: 'group', name, n, layout: 'grid', seed: int(r, 1, 999) }, answer: String(n) }; }) };
    }
    case 'reihe': {
      const step = level >= 4 ? pick(r, [2, 5, 10]) : 1;
      return { intro: 'Welche Zahl fehlt? Schreibe sie in das leere Feld.', parent: 'Laut mitzählen hilft.', cols: 1,
        items: Array.from({ length: 6 }, () => {
          const start = level === 1 ? int(r, 1, 2) : level === 2 ? int(r, 1, 6) : level === 3 ? int(r, 5, 15) : step * int(r, 0, 5);
          const seq = Array.from({ length: 5 }, (_, i) => start + i * step);
          const m = int(r, 1, 4);
          return { v: { t: 'row', items: seq.map((x, i) => (i === m ? null : { t: 'num', value: x })) }, answer: String(seq[m]) };
        }) };
    }
    case 'muster': return { intro: 'Male im leeren Feld weiter, wie das Muster weitergeht.', parent: 'Fragen: „Welche Regel hast du entdeckt?“', cols: 1,
      items: Array.from({ length: 5 }, () => { const p = makePattern(level, r); return { v: { t: 'row', items: p.items }, answer: 'siehe Lösung', sol: p.correct } as any; }) };
    case 'passtnicht': {
      const cats = ['obst', 'tier', 'himmel', 'kleidung'] as const;
      return { intro: 'Kreise das Bild ein, das nicht dazupasst.', parent: 'Nachfragen: „Warum passt es nicht?“ Gut begründete andere Antworten sind auch richtig.', cols: 1,
        items: Array.from({ length: 5 }, () => {
          const c = pick(r, cats);
          const ins = shuffle(r, picsBy((p) => p.cat === c)).slice(0, level <= 2 ? 2 : 3);
          const odd = pick(r, picsBy((p) => p.cat !== c && !(c === 'obst' && p.edible)));
          const all = shuffle(r, [...ins, odd]);
          return { v: { t: 'row', items: all.map((n) => ({ t: 'pic', name: n } as Visual)) }, answer: PICS[odd].word };
        }) };
    }
    case 'drehen': return { intro: 'Kreise die Form ein, die nur gedreht ist (nicht gespiegelt).', parent: 'Tipp: Formen ausschneiden und ausprobieren.', cols: 1,
      items: Array.from({ length: 4 }, () => {
        const base = randomPoly(r, level <= 2 ? 4 : 5);
        const ok = pick(r, rotations(base).slice(1));
        const mir = rotations(base.map(([x, y]) => [-x, y] as [number, number])).slice(0, 2);
        const opts = shuffle(r, [ok, ...mir]);
        return { v: { t: 'row', items: [{ t: 'poly', cells: base, color: 'blau' } as Visual, { t: 'text', text: '→' } as Visual, ...opts.map((c) => ({ t: 'poly', cells: c, color: 'blau' } as Visual))] }, answer: `Form ${opts.indexOf(ok) + 1}` };
      }) };
    case 'schwung': return { intro: 'Fahre die Linien mit einem Stift nach. Beginne links.', parent: 'Auf entspannte Stifthaltung achten; lieber langsam als schnell.', cols: 1,
      items: Array.from({ length: 4 }, (_, i) => ({ v: { t: 'text', text: ['line', 'wave', 'zig', 'arc', 'loop'][(i + level - 1) % 5] }, lines: true })) };
    case 'erzaehlen': return { intro: 'Benenne die Bilder. Erzähle zu jedem Bild einen Satz.', parent: 'Antworten natürlich erweitern („Ja, der Hund schläft auf dem Boden.“). Kein Nachsprechen erzwingen.', cols: 2,
      items: shuffle(r, ['hund_schlaeft', 'katze_trinkt', 'vogel_nest', 'fisch_schwimmt', 'hund_ball', 'vogel_fliegt']).slice(0, 4).map((s) => ({ v: { t: 'scene', scene: s } as Visual })) };
  }
}

const SWING: Record<string, string> = {
  line: 'M20 40 L580 40', wave: 'M20 40 Q60 0 100 40 T180 40 T260 40 T340 40 T420 40 T500 40 T580 40',
  zig: 'M20 60 L60 20 L100 60 L140 20 L180 60 L220 20 L260 60 L300 20 L340 60 L380 20 L420 60 L460 20 L500 60 L540 20 L580 60',
  arc: 'M20 20 Q50 80 80 20 Q110 80 140 20 Q170 80 200 20 Q230 80 260 20 Q290 80 320 20 Q350 80 380 20 Q410 80 440 20 Q470 80 500 20 Q530 80 560 20',
  loop: 'M20 60 C60 60 70 10 50 10 C30 10 40 60 80 60 C120 60 130 10 110 10 C90 10 100 60 140 60 C180 60 190 10 170 10 C150 10 160 60 200 60 C240 60 250 10 230 10 C210 10 220 60 260 60',
};

export function Worksheets() {
  const [type, setType] = useState<SheetType>('zaehlen');
  const [level, setLevel] = useState<Level>(2);
  const [seed, setSeed] = useState(1);
  const [solution, setSolution] = useState(false);
  const sheet = useMemo(() => build(type, level, seed * 1000 + level), [type, level, seed]);
  const meta = SHEET_TYPES.find((s) => s.id === type)!;
  return (
    <div className="worksheets">
      <div className="ws-controls no-print">
        <label>Arbeitsblatt <select value={type} onChange={(e) => setType(e.target.value as SheetType)}>{SHEET_TYPES.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}</select></label>
        <label>Stufe <select value={level} onChange={(e) => setLevel(+e.target.value as Level)}>{[1, 2, 3, 4, 5].map((l) => <option key={l}>{l}</option>)}</select></label>
        <label>Variante <input type="number" min={1} max={999} value={seed} onChange={(e) => setSeed(Math.max(1, +e.target.value || 1))} /></label>
        <label className="check"><input type="checkbox" checked={solution} onChange={(e) => setSolution(e.target.checked)} /> Lösungsseite anhängen</label>
        <button className="btn primary" onClick={() => window.print()}>Drucken / als PDF speichern</button>
      </div>
      <p className="muted no-print">{SHEET_TYPES.length} Arten × 5 Stufen × beliebig viele Varianten. Tipp: Im Druckdialog „Als PDF speichern“ wählen.</p>
      <div className="print-area">
        <section className="a4">
          <header className="a4-head"><b>{meta.title}</b><span>Stufe {level} · Variante {seed}</span><span>Name: ____________</span></header>
          <p className="a4-intro">{sheet.intro}</p>
          <div className={`a4-items cols-${sheet.cols}`}>
            {sheet.items.map((it, i) => (
              <div key={i} className="a4-item">
                <span className="a4-no">{i + 1}</span>
                {it.lines ? (
                  <svg viewBox="0 0 600 80" className="a4-swing"><path d={SWING[(it.v as any).text]} fill="none" stroke="#bbb" strokeWidth={3} strokeDasharray="6 7" /><circle cx={20} cy={(it.v as any).text === 'zig' || (it.v as any).text === 'loop' ? 60 : (it.v as any).text === 'arc' ? 20 : 40} r={6} fill="#999" /></svg>
                ) : (
                  <div className="a4-vis"><VisualView v={it.v} /></div>
                )}
                {type === 'zaehlen' && <span className="a4-box" />}
                {type === 'erzaehlen' && <span className="a4-lines" />}
              </div>
            ))}
          </div>
          <footer className="a4-foot">Für Eltern: {sheet.parent}</footer>
        </section>
        {solution && (
          <section className="a4 solution">
            <header className="a4-head"><b>Lösungen – {meta.title}</b><span>Stufe {level} · Variante {seed}</span></header>
            <ol className="a4-solutions">
              {sheet.items.map((it: any, i) => <li key={i}>{it.sol ? <span className="a4-sol-vis"><VisualView v={it.sol} /></span> : it.answer ?? 'Freie Antwort – jede passende Antwort zählt.'}</li>)}
            </ol>
          </section>
        )}
      </div>
    </div>
  );
}
