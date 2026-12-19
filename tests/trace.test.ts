import { describe, expect, it } from 'vitest';
import { densify, scoreTrace, type TraceMask, type TracePoint } from '../src/core/trace';

const W = 300, H = 200;
/** Stiege aus der Schreibwerkstatt als Linienzug. */
const STIEGE: [number, number][] = [[30, 160], [30, 120], [90, 120], [90, 80], [150, 80], [150, 40], [210, 40]];

/** Spur-Maske wie in der App: 22 Einheiten breites Band entlang des Linienzugs. */
function bandMask(line: [number, number][], width = 22): TraceMask {
  const data = new Uint8Array(W * H);
  const r = width / 2;
  for (const [cx, cy] of densify(line as TracePoint[], 1)) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      if (x >= 0 && y >= 0 && x < W && y < H && (x - cx) ** 2 + (y - cy) ** 2 <= r * r) data[y * W + x] = 1;
    }
  }
  return { w: W, h: H, data };
}
const mask = bandMask(STIEGE);
const along = (line: [number, number][], dx = 0, dy = 0): TracePoint[] => [[-1, -1], ...densify(line as TracePoint[], 2).map(([x, y]) => [x + dx, y + dy] as TracePoint)];

describe('Nachspuren wird wirklich bewertet (nicht immer „toll“)', () => {
  it('genau nachgefahren → ganz allein geschafft', () => {
    const s = scoreTrace(mask, along(STIEGE));
    expect(s.outcome).toBe('independent');
    expect(s.coverage).toBeGreaterThan(0.95);
    expect(s.precision).toBeGreaterThan(0.95);
  });

  it('leicht zittrig, aber auf dem Band → geschafft', () => {
    const wobbly = along(STIEGE).map(([x, y], i) => (x < 0 ? [x, y] : [x + Math.sin(i) * 6, y + Math.cos(i * 1.3) * 6]) as TracePoint);
    expect(scoreTrace(mask, wobbly).outcome).toBe('independent');
  });

  it('wildes Kritzeln über die ganze Fläche → nicht geschafft, Tipp „näher an der Spur“', () => {
    const scribble: TracePoint[] = [[-1, -1]];
    for (let y = 10; y < H; y += 15) { scribble.push([10, y], [290, y + 7]); }
    const s = scoreTrace(mask, scribble);
    expect(s.coverage).toBeGreaterThan(0.75); // deckt zwar alles ab …
    expect(s.outcome).toBeNull();               // … zählt aber trotzdem nicht
    expect(s.tip).toBe('closer');
  });

  it('weit neben der Spur geschlängelt (wie im Bildschirmfoto) → nicht geschafft', () => {
    const wavy = along(STIEGE).map(([x, y], i) => (x < 0 ? [x, y] : [x + Math.sin(i / 4) * 30, y + Math.cos(i / 5) * 30]) as TracePoint);
    expect(scoreTrace(mask, wavy).outcome).toBeNull();
  });

  it('nur die halbe Stiege, aber genau → Tipp „bis zum Ende“', () => {
    const s = scoreTrace(mask, along(STIEGE.slice(0, 3)));
    expect(s.precision).toBeGreaterThan(0.9);
    expect(s.outcome).toBeNull();
    expect(s.tip).toBe('more');
  });

  it('ein bisschen daneben (12 Einheiten) → mit Hilfe geschafft, nicht „ganz allein“', () => {
    const s = scoreTrace(mask, along(STIEGE, 0, 12));
    expect(s.outcome).toBe('helped');
  });

  it('nichts gezeichnet → nicht geschafft', () => {
    expect(scoreTrace(mask, []).outcome).toBeNull();
    expect(scoreTrace(mask, [[-1, -1]]).outcome).toBeNull();
  });

  it('abgesetzte Striche werden nicht miteinander verbunden', () => {
    const pts = densify([[-1, -1], [10, 10], [-1, -1], [290, 190]]);
    expect(pts).toEqual([[10, 10], [290, 190]]);
  });
});
