import type { Outcome } from './types';

/**
 * Bewertung beim Nachspuren (Schwungübungen, Zahlen & Buchstaben).
 *
 * Die Vorlage wird als Raster-Maske (1 Zelle = 1 Einheit im 300×200-Zeichenfeld) übergeben:
 * 1 = gehört zur Spur (breites lila Band bzw. Fläche des Buchstabens).
 *
 * Zwei Kennzahlen, beide nötig:
 * - **Abdeckung:** Wie viel der Spur wurde abgefahren? (Spur-Zellen in der Nähe des Gezeichneten)
 * - **Genauigkeit:** Wie viel des Gezeichneten liegt auf/nahe der Spur?
 * Nur Abdeckung zu prüfen reicht nicht – wildes Kritzeln deckt auch alles ab.
 */
export interface TraceMask { w: number; h: number; data: Uint8Array }

export interface TraceScore {
  coverage: number;
  precision: number;
  /** null = noch nicht gut genug, Kind soll es weiter versuchen. */
  outcome: Extract<Outcome, 'independent' | 'helped'> | null;
  /** Hinweis, wenn outcome null ist. */
  tip?: 'closer' | 'more';
}

/** Gezeichnete Punkte; [-1,-1] trennt Striche (Finger abgehoben). */
export type TracePoint = [number, number];

export const TRACE = {
  /** So nah (Einheiten) muss der Finger an einer Spur-Zelle vorbeigekommen sein, damit sie als abgefahren gilt. */
  reach: 14,
  /** So weit neben der Spur (Einheiten) zählt ein gezeichneter Punkt noch als „auf der Spur“. */
  slack: 8,
  independent: { coverage: 0.75, precision: 0.75 },
  helped: { coverage: 0.6, precision: 0.6 },
} as const;

/** Striche verdichten, damit schnelle Bewegungen keine Lücken lassen. */
export function densify(points: TracePoint[], step = 3): [number, number][] {
  const out: [number, number][] = [];
  let prev: [number, number] | null = null;
  for (const p of points) {
    if (p[0] < 0) { prev = null; continue; }
    if (prev) {
      const d = Math.hypot(p[0] - prev[0], p[1] - prev[1]);
      const n = Math.floor(d / step);
      for (let i = 1; i < n; i++) out.push([prev[0] + ((p[0] - prev[0]) * i) / n, prev[1] + ((p[1] - prev[1]) * i) / n]);
    }
    out.push([p[0], p[1]]);
    prev = [p[0], p[1]];
  }
  return out;
}

function stamp(grid: Uint8Array, w: number, h: number, cx: number, cy: number, r: number) {
  const x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(w - 1, Math.ceil(cx + r));
  const y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(h - 1, Math.ceil(cy + r));
  const r2 = r * r;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r2) grid[y * w + x] = 1;
}

function nearMask(mask: TraceMask, cx: number, cy: number, r: number): boolean {
  const { w, h, data } = mask;
  const x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(w - 1, Math.ceil(cx + r));
  const y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(h - 1, Math.ceil(cy + r));
  const r2 = r * r;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (data[y * w + x] && (x - cx) ** 2 + (y - cy) ** 2 <= r2) return true;
  return false;
}

export function scoreTrace(mask: TraceMask, points: TracePoint[]): TraceScore {
  const pts = densify(points);
  if (pts.length === 0) return { coverage: 0, precision: 0, outcome: null, tip: 'more' };
  const { w, h, data } = mask;

  // Abdeckung: Spur-Zellen, an denen der Finger nah genug vorbeikam.
  const near = new Uint8Array(w * h);
  for (const [x, y] of pts) stamp(near, w, h, x, y, TRACE.reach);
  let on = 0, covered = 0;
  for (let i = 0; i < data.length; i++) if (data[i]) { on++; if (near[i]) covered++; }
  const coverage = on ? covered / on : 0;

  // Genauigkeit: gezeichnete Punkte auf oder knapp neben der Spur.
  let inside = 0;
  for (const [x, y] of pts) if (nearMask(mask, x, y, TRACE.slack)) inside++;
  const precision = inside / pts.length;

  const ok = (t: { coverage: number; precision: number }) => coverage >= t.coverage && precision >= t.precision;
  if (ok(TRACE.independent)) return { coverage, precision, outcome: 'independent' };
  if (ok(TRACE.helped)) return { coverage, precision, outcome: 'helped' };
  return { coverage, precision, outcome: null, tip: precision < TRACE.helped.precision ? 'closer' : 'more' };
}
