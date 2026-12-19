import { memo, type ReactElement } from 'react';
import type { Emotion, ShapeKind, SizeKind, Visual } from '../core/types';
import { makeRng } from '../core/rng';
import { COLORS, INK, PICS } from './pictures';

const SIZE: Record<SizeKind, number> = { klein: 0.5, mittel: 0.72, gross: 0.95 };

export function shapePath(shape: ShapeKind): ReactElement {
  switch (shape) {
    case 'kreis': return <circle cx={50} cy={50} r={40} />;
    case 'quadrat': return <rect x={12} y={12} width={76} height={76} rx={6} />;
    case 'dreieck': return <path d="M50 8 L92 86 L8 86 Z" />;
    case 'stern': return <path d="M50 6 L62 37 L94 38 L69 58 L78 90 L50 71 L22 90 L31 58 L6 38 L38 37 Z" />;
    case 'herz': return <path d="M50 88 C20 66 6 48 10 30 C14 14 36 10 50 28 C64 10 86 14 90 30 C94 48 80 66 50 88Z" />;
    case 'raute': return <path d="M50 6 L88 50 L50 94 L12 50 Z" />;
  }
}

function Shape({ v }: { v: Extract<Visual, { t: 'shape' }> }) {
  const k = SIZE[v.size ?? 'gross'];
  const fill = v.fill === 'leer' ? '#fff' : COLORS[v.color];
  return (
    <svg viewBox="0 0 100 100" className="vis-svg" aria-hidden>
      <g transform={`translate(50 50) scale(${k}) rotate(${v.rot ?? 0}) translate(-50 -50)`} fill={fill} stroke={v.fill === 'leer' ? COLORS[v.color] : INK} strokeWidth={v.fill === 'leer' ? 7 / k : 3 / k} strokeLinejoin="round">
        {shapePath(v.shape)}
      </g>
    </svg>
  );
}

function Pic({ name, color, scale = 1, sil }: { name: string; color?: string; scale?: number; sil?: boolean }) {
  const p = PICS[name];
  if (!p) return <svg viewBox="0 0 100 100" className="vis-svg"><text x={50} y={55} textAnchor="middle">?</text></svg>;
  return (
    <svg viewBox="0 0 100 100" className={sil ? 'vis-svg sil' : 'vis-svg'} role="img" aria-label={sil ? 'Schattenbild' : p.word}>
      <g transform={`translate(50 50) scale(${scale}) translate(-50 -50)`}>{p.draw(color)}</g>
    </svg>
  );
}

/** Positions for n items inside a w×h box. */
function layoutPositions(n: number, layout: string, seed = 1): [number, number][] {
  const cols = n <= 3 ? n : n <= 4 ? 2 : n <= 6 ? 3 : n <= 9 ? 3 : n <= 12 ? 4 : 5;
  const rows = Math.ceil(n / cols);
  const r = makeRng(seed);
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const c = i % cols, row = Math.floor(i / cols);
    let x = (c + 0.5) / cols, y = (row + 0.5) / rows;
    if (layout === 'scatter') { x += (r() - 0.5) * (0.5 / cols); y += (r() - 0.5) * (0.5 / rows); }
    pts.push([x, y]);
  }
  return pts;
}

/** Compact, almost square arrangement for things lying on a round plate (big enough to count). */
function platePositions(n: number): { pts: [number, number][]; cols: number; rows: number } {
  const cols = Math.ceil(Math.sqrt(n)), rows = Math.ceil(n / cols);
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / cols), inRow = row === rows - 1 ? n - row * cols : cols;
    const c = i % cols;
    pts.push([(c + 0.5 + (cols - inRow) / 2) / cols, (row + 0.5) / rows]); // last row centred
  }
  return { pts, cols, rows };
}

function Group({ v }: { v: Extract<Visual, { t: 'group' }> }) {
  const n = v.n;
  const plate = v.layout === 'plate';
  const W = v.layout === 'wide' ? 300 : v.layout === 'tight' || plate ? 120 : 200;
  const H = 120;
  const pl = plate ? platePositions(n) : null;
  const pts = pl ? pl.pts : layoutPositions(n, v.layout ?? 'grid', v.seed);
  const cols = pl ? pl.cols : n <= 3 ? n : n <= 4 ? 2 : n <= 9 ? 3 : n <= 12 ? 4 : 5;
  const rows = pl ? pl.rows : Math.ceil(n / cols);
  const cell = Math.min(W / cols, H / rows) * (plate ? 0.95 : v.layout === 'tight' ? 0.85 : 0.8);
  const p = PICS[v.name];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="vis-svg" role="img" aria-label={`${n} ${n === 1 ? p?.word : p?.plural}`}>
      {pts.map(([x, y], i) => (
        <g key={i} transform={`translate(${x * W - cell / 2} ${y * H - cell / 2}) scale(${cell / 100})`}>{p?.draw()}</g>
      ))}
    </svg>
  );
}

const DICE: Record<number, [number, number][]> = {
  1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[25, 25], [50, 50], [75, 75]],
  4: [[28, 28], [72, 28], [28, 72], [72, 72]], 5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
  6: [[28, 25], [72, 25], [28, 50], [72, 50], [28, 75], [72, 75]],
};

function Dots({ v }: { v: Extract<Visual, { t: 'dots' }> }) {
  if (v.layout === 'dice') {
    return (
      <svg viewBox="0 0 100 100" className="vis-svg" role="img" aria-label={`${v.n} Punkte`}>
        <rect x={6} y={6} width={88} height={88} rx={16} fill="#fff" stroke={INK} strokeWidth={3} />
        {(DICE[v.n] ?? []).map(([x, y], i) => <circle key={i} cx={x} cy={y} r={8} fill={INK} />)}
      </svg>
    );
  }
  if (v.layout === 'frame5' || v.layout === 'frame10') {
    const cols = 5, rows = v.layout === 'frame5' ? 1 : 2;
    return (
      <svg viewBox={`0 0 ${cols * 30 + 10} ${rows * 30 + 10}`} className="vis-svg" role="img" aria-label={`${v.n} Punkte`}>
        {Array.from({ length: cols * rows }, (_, i) => {
          const x = 5 + (i % cols) * 30, y = 5 + Math.floor(i / cols) * 30;
          return (<g key={i}><rect x={x} y={y} width={30} height={30} fill="#fff" stroke={INK} strokeWidth={2} />{i < v.n && <circle cx={x + 15} cy={y + 15} r={10} fill="#e05a5a" stroke={INK} strokeWidth={1.5} />}</g>);
        })}
      </svg>
    );
  }
  const r = makeRng(v.seed ?? v.n * 7);
  const pts: [number, number][] = [];
  let guard = 0;
  while (pts.length < v.n && guard++ < 2000) {
    const p: [number, number] = [14 + r() * 72, 14 + r() * 72];
    if (pts.every(([x, y]) => (x - p[0]) ** 2 + (y - p[1]) ** 2 > 330)) pts.push(p);
  }
  return (
    <svg viewBox="0 0 100 100" className="vis-svg" role="img" aria-label={`${v.n} Punkte`}>
      <rect x={4} y={4} width={92} height={92} rx={14} fill="#fff" stroke={INK} strokeWidth={2} />
      {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={7} fill={INK} />)}
    </svg>
  );
}

function Tens({ v }: { v: Extract<Visual, { t: 'tens' }> }) {
  const W = Math.max(v.tens, 1) * 16 + (v.ones > 0 ? 36 : 0) + 10;
  return (
    <svg viewBox={`0 0 ${W} 170`} className="vis-svg" role="img" aria-label={`${v.tens} Zehner und ${v.ones} Einer`}>
      {Array.from({ length: v.tens }, (_, t) => (
        <g key={t}>{Array.from({ length: 10 }, (_, i) => <rect key={i} x={6 + t * 16} y={6 + i * 15.5} width={13} height={14} fill="#4f86d9" stroke={INK} strokeWidth={1.5} />)}</g>
      ))}
      {Array.from({ length: v.ones }, (_, i) => (
        <rect key={i} x={6 + v.tens * 16 + 8 + (i % 2) * 15} y={6 + Math.floor(i / 2) * 15.5 + 80} width={13} height={14} fill="#f2c230" stroke={INK} strokeWidth={1.5} />
      ))}
    </svg>
  );
}

const MOUTH: Record<Emotion, string> = {
  froh: 'M32 62 C40 74 60 74 68 62', traurig: 'M34 70 C42 60 58 60 66 70', wuetend: 'M36 68 C44 63 56 63 64 68',
  aengstlich: 'M38 66 C42 62 46 70 50 66 C54 62 58 70 62 66', ueberrascht: '', ruhig: 'M38 65 L62 65',
};
const EMO_WORD: Record<Emotion, string> = { froh: 'fröhlich', traurig: 'traurig', wuetend: 'wütend', aengstlich: 'ängstlich', ueberrascht: 'überrascht', ruhig: 'ruhig' };
export { EMO_WORD };

function Face({ e }: { e: Emotion }) {
  return (
    <svg viewBox="0 0 100 100" className="vis-svg" role="img" aria-label={`${EMO_WORD[e]}es Gesicht`}>
      <g stroke={INK} strokeWidth={3} strokeLinecap="round" fill="none">
        <circle cx={50} cy={52} r={40} fill="#ffd9b0" />
        {e === 'wuetend' && <path d="M28 34 L42 40 M72 34 L58 40" />}
        {e === 'traurig' && <path d="M28 38 L42 34 M72 38 L58 34" />}
        {(e === 'ueberrascht' || e === 'aengstlich') && <path d="M28 32 C32 28 38 28 42 31 M58 31 C62 28 68 28 72 32" />}
        {e === 'ruhig' ? <path d="M30 46 C34 50 40 50 42 46 M58 46 C60 50 66 50 70 46" /> : (
          <><circle cx={36} cy={46} r={e === 'ueberrascht' || e === 'aengstlich' ? 5 : 3.5} fill={INK} /><circle cx={64} cy={46} r={e === 'ueberrascht' || e === 'aengstlich' ? 5 : 3.5} fill={INK} /></>
        )}
        {e === 'ueberrascht' ? <ellipse cx={50} cy={68} rx={7} ry={9} fill="#a8495a" /> : <path d={MOUTH[e]} />}
        {e === 'traurig' && <path d="M66 54 C64 60 70 62 70 56 Z" fill="#7fb2e8" strokeWidth={1.5} />}
      </g>
    </svg>
  );
}

function Place({ v }: { v: Extract<Visual, { t: 'place' }> }) {
  const cat = (x: number, y: number, k = 0.42) => <g transform={`translate(${x} ${y}) scale(${k})`}>{PICS.katze.draw()}</g>;
  const table = (
    <g stroke={INK} strokeWidth={2.5} fill="#c9935f">
      <rect x={50} y={52} width={100} height={10} rx={3} /><rect x={58} y={62} width={8} height={46} /><rect x={134} y={62} width={8} height={46} />
    </g>
  );
  return (
    <svg viewBox="0 0 200 120" className="vis-svg" role="img" aria-label={`Katze ${v.rel} ${v.obj === 'kiste' ? 'der Kiste' : 'dem Tisch'}`}>
      <path d="M0 108 L200 108" stroke="#cdbfd8" strokeWidth={2} />
      {v.obj === 'kiste' ? (
        v.rel === 'in' ? (<>{cat(76, 20, 0.48)}<g transform="translate(60 40) scale(0.8)">{PICS.kiste.draw()}</g></>) :
        v.rel === 'auf' ? (<><g transform="translate(60 40) scale(0.8)">{PICS.kiste.draw()}</g>{cat(78, 2, 0.4)}</>) :
        (<><g transform="translate(40 40) scale(0.8)">{PICS.kiste.draw()}</g>{cat(130, 64, 0.42)}</>)
      ) : (
        <>
          {v.rel === 'hinter' && cat(80, 20, 0.5)}
          {table}
          {v.rel === 'auf' && cat(78, 12)}
          {v.rel === 'unter' && cat(78, 64)}
          {v.rel === 'neben' && cat(152, 64)}
        </>
      )}
    </svg>
  );
}

function Scene({ name }: { name: string }) {
  const P = (n: string, x: number, y: number, k: number, flip = false) => (
    <g transform={`translate(${x} ${y}) scale(${flip ? -k : k} ${k})${flip ? ' translate(-100 0)' : ''}`}>{PICS[n].draw()}</g>
  );
  const zzz = (x: number, y: number) => <text x={x} y={y} fontSize={18} fill="#7d6ea0" fontWeight={700}>z z Z</text>;
  const content: Record<string, ReactElement> = {
    hund_schlaeft: <>{P('hund', 40, 30, 0.8)}{zzz(110, 34)}</>,
    katze_schlaeft: <>{P('katze', 50, 24, 0.8)}{zzz(120, 30)}</>,
    katze_trinkt: <>{P('katze', 30, 22, 0.8)}<path d="M112 94 L168 94 L160 108 L120 108 Z" fill="#4f86d9" stroke={INK} strokeWidth={2.5} /><path d="M116 96 L164 96" stroke="#fff" strokeWidth={4} /></>,
    vogel_nest: <>{P('nest', 50, 46, 0.9)}{P('vogel', 64, 6, 0.6)}</>,
    vogel_fliegt: <>{P('wolke', 10, 10, 0.6)}{P('wolke', 130, 30, 0.55)}<g transform="translate(70 30) rotate(-10) scale(0.65)">{PICS.vogel.draw()}</g></>,
    fisch_schwimmt: <><rect x={0} y={20} width={200} height={100} fill="#d8ecfb" /><path d="M10 40 C30 32 50 48 70 40 M120 96 C140 88 160 104 180 96" stroke="#7fb2e8" strokeWidth={3} fill="none" />{P('fisch', 60, 30, 0.8)}</>,
    hund_ball: <>{P('hund', 20, 30, 0.8)}{P('ball', 120, 62, 0.42)}</>,
    hund_huette: <>{P('huette', 90, 10, 1)}{P('hund', 10, 36, 0.72)}</>,
    apfel_baum: <>{P('baum', 50, 0, 1.15)}{P('apfel', 70, 30, 0.22)}{P('apfel', 104, 22, 0.22)}{P('apfel', 90, 46, 0.22)}</>,
    sonne_wolke: <>{P('sonne', 30, 10, 0.75)}{P('wolke', 80, 30, 0.8)}</>,
    regen_schirm: <>{P('schirm', 50, 10, 1)}{[20, 40, 160, 180, 30, 170].map((x, i) => <path key={i} d={`M${x} ${20 + (i % 3) * 30} l-4 12`} stroke="#4f86d9" strokeWidth={3} />)}</>,
  };
  return <svg viewBox="0 0 200 120" className="vis-svg" role="img" aria-label={name}>{content[name] ?? null}</svg>;
}

function Poly({ v }: { v: Extract<Visual, { t: 'poly' }> }) {
  const xs = v.cells.map((c) => c[0]), ys = v.cells.map((c) => c[1]);
  const minX = Math.min(...xs), minY = Math.min(...ys), w = Math.max(...xs) - minX + 1, h = Math.max(...ys) - minY + 1;
  const S = 20, size = Math.max(w, h) * S;
  const ox = (size - w * S) / 2, oy = (size - h * S) / 2;
  return (
    <svg viewBox={`-6 -6 ${size + 12} ${size + 12}`} className="vis-svg" aria-hidden>
      {v.cells.map(([x, y], i) => (
        <rect key={i} x={ox + (x - minX) * S} y={oy + (y - minY) * S} width={S} height={S} fill={COLORS[v.color]} stroke={INK} strokeWidth={2} />
      ))}
    </svg>
  );
}

function Claps({ n }: { n: number }) {
  return (
    <svg viewBox={`0 0 ${n * 34 + 6} 40`} className="vis-svg" role="img" aria-label={`${n} mal klatschen`}>
      {Array.from({ length: n }, (_, i) => (
        <g key={i} transform={`translate(${6 + i * 34} 4)`} stroke={INK} strokeWidth={2} fill="#ffd9b0">
          <path d="M6 30 L4 10 C4 6 10 6 10 10 L12 22 L12 4 C12 0 18 0 18 4 L18 20 L20 6 C20 2 26 2 26 6 L24 30 Z" />
        </g>
      ))}
    </svg>
  );
}

export const VisualView = memo(function VisualView({ v }: { v: Visual }) {
  switch (v.t) {
    case 'pic': return <Pic name={v.name} color={v.color ? COLORS[v.color] : undefined} scale={v.size ? SIZE[v.size] / 0.95 : 1} sil={v.sil} />;
    case 'group': return <Group v={v} />;
    case 'shape': return <Shape v={v} />;
    case 'dots': return <Dots v={v} />;
    case 'tens': return <Tens v={v} />;
    case 'num': return <span className="vis-num">{v.value}</span>;
    case 'text': return <span className={`vis-text${v.big ? ' big' : ''}${[...v.text].length <= 2 ? ' glyph' : ''}`}>{v.text}</span>;
    case 'row':
      return <div className="vis-row">{v.items.map((it, i) => <div key={i} className={it ? (it.t === 'group' && (it.layout === 'plate' || v.items.filter((x) => x?.t === 'group').length > 2) ? 'vis-cell plate' : 'vis-cell') : 'vis-cell empty'}>{it ? <VisualView v={it} /> : <span className="q">?</span>}</div>)}</div>;
    case 'matrix':
      return (
        <div className="vis-matrix" style={{ gridTemplateColumns: `repeat(${v.cols}, minmax(0, 1fr))`, ['--rows' as string]: Math.ceil(v.cells.length / v.cols) }}>
          {v.cells.map((it, i) => <div key={i} className={it ? 'vis-cell' : 'vis-cell empty'}>{it ? <VisualView v={it} /> : <span className="q">?</span>}</div>)}
        </div>
      );
    case 'poly': return <Poly v={v} />;
    case 'scene': return <Scene name={v.scene} />;
    case 'face': return <Face e={v.emotion} />;
    case 'place': return <Place v={v} />;
    case 'claps': return <Claps n={v.n} />;
    case 'tone': return <span className="vis-text big">{v.label}</span>;
  }
});
