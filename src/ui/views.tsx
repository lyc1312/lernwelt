import { useEffect, useMemo, useRef, useState } from 'react';
import { scoreTrace, type TraceMask } from '../core/trace';
import type { ArrowTask, AudioSpanTask, ChoiceTask, GoNoGoTask, OpenTask, Outcome, PicMemoryTask, SequenceTask, TraceTask } from '../core/types';
import { VisualView } from '../art/Visual';
import { PICS } from '../art/pictures';
import { audio } from '../audio/AudioManager';
import { Icon, pickText, RETRY } from './common';

export interface ViewProps<T> {
  task: T;
  hint: number; // help requests so far (0 = none)
  onResult: (o: Outcome) => void;
  playStimulus: () => Promise<unknown>;
  /** True once the runner has auto-played the audio stimulus completely. */
  stimPlayed: boolean;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Runs an async timed sequence that is cancelled on unmount / restart. */
function useRunner() {
  const run = useRef(0);
  useEffect(() => () => { run.current++; }, []);
  return {
    start() { run.current++; const my = run.current; return { alive: () => my === run.current }; },
    cancel() { run.current++; },
  };
}

/* ======================= Choice ======================= */
export function ChoiceView({ task, hint, onResult, playStimulus, stimPlayed }: ViewProps<ChoiceTask>) {
  const [wrong, setWrong] = useState(0);
  const [found, setFound] = useState<number[]>([]);
  const [shake, setShake] = useState<number | null>(null);
  const [played, setAudioReady] = useState(false);
  const audioReady = !task.waitForAudio || stimPlayed || played;
  const done = useRef(false);
  const wrongIdx = useMemo(() => task.options.map((_, i) => i).filter((i) => !task.correct.includes(i)), [task]);
  // Hint stage 2/3: dim wrong options step by step (task gets smaller). Stage 4: reveal.
  const dimmed = hint >= 3 ? wrongIdx.slice(0, Math.max(0, wrongIdx.length - 1)) : hint >= 2 ? wrongIdx.slice(0, 1) : [];
  const reveal = hint >= 4;

  const tap = (i: number) => {
    if (done.current || !audioReady || dimmed.includes(i)) return;
    if (task.correct.includes(i)) {
      if (task.multi) {
        if (found.includes(i)) return;
        const nf = [...found, i];
        setFound(nf);
        if (nf.length < task.correct.length) { void audio.chime('soft'); return; }
      } else setFound([i]);
      done.current = true;
      const o: Outcome = reveal ? 'notyet' : wrong > 0 || hint >= 2 ? 'helped' : 'independent';
      setTimeout(() => onResult(o), 250);
    } else {
      setWrong((w) => w + 1);
      setShake(i);
      setTimeout(() => setShake(null), 450);
      void audio.speak(pickText(RETRY));
    }
  };

  const n = task.options.length;
  const cols = n <= 2 ? 2 : n === 3 ? 3 : n === 4 ? (task.bigOptions ? 2 : 4) : n <= 6 ? 3 : n <= 9 ? 3 : n <= 12 ? 4 : n <= 16 ? 4 : 5;
  const wide = task.stimulus?.t === 'row' && task.stimulus.items.length > 5;
  const side = !!task.stimulus && !wide || (!task.stimulus && !!task.audio);
  // Landscape phones (low height): answers sit beside the picture, so rows must be few.
  const rows = side ? (n <= 3 ? 1 : n <= 6 ? 2 : n <= 12 ? 3 : 4) : wide ? 1 : (n <= 6 ? 1 : n <= 12 ? 2 : 3);
  const lcols = Math.ceil(n / rows);
  const layout = side ? 'lay-side' : wide ? 'lay-stack' : 'lay-full';
  const words = task.options.every((o) => o.t === 'text') && task.options.some((o) => o.t === 'text' && o.text.length > 1);
  return (
    <div className={`choice ${layout} ${task.audio ? 'has-listen' : ''} ${n >= 7 ? 'many' : ''}`} style={{ ['--lcols' as string]: lcols, ['--lrows' as string]: rows }}>
      {task.stimulus && <div className={`stimulus ${wide ? 'wide' : ''} ${task.stimulus.t === 'matrix' ? 'auto' : ''}`}><VisualView v={task.stimulus} /></div>}
      {task.audio && (
        <button className="btn listen" onClick={async () => { await playStimulus(); setAudioReady(true); }}>
          <Icon name="speaker" /> {task.audio.a === 'tones' ? 'Töne anhören' : 'Wort anhören'}
        </button>
      )}
      <div className={`options cols-${cols} ${task.bigOptions ? 'big' : ''} ${n > 9 ? 'dense' : ''} ${words ? 'words' : ''}`} role="group" aria-label="Antworten">
        {task.options.map((v, i) => {
          const btn = (
            <button key={i} type="button"
              className={`option ${found.includes(i) ? 'right' : ''} ${shake === i ? 'shake' : ''} ${dimmed.includes(i) ? 'dim' : ''} ${reveal && task.correct.includes(i) ? 'reveal' : ''}`}
              onClick={() => tap(i)} disabled={!audioReady} aria-label={task.optionLabels?.[i] || `Antwort ${i + 1}`}>
              <VisualView v={v} />
            </button>
          );
          const say = task.optionSpeech?.[i];
          if (!say) return btn;
          // Separate speaker button below the card: only reads the name, never counts as an answer.
          return (
            <div key={i} className="option-wrap">
              {btn}
              <button type="button" className="opt-speaker" aria-label={`${say} anhören`} title="Anhören" onClick={() => void audio.speak(say)}>
                <Icon name="speaker" size={26} />
              </button>
            </div>
          );
        })}
      </div>
      {task.multi && <p className="multi-count" aria-live="polite">{found.length} von {task.correct.length} gefunden</p>}
      {!audioReady && <p className="hint-line">Hör dir zuerst die Töne an.</p>}
    </div>
  );
}

/* ======================= Open speech task (no microphone, no automatic rating) ======================= */
export function OpenView({ task, hint, onResult }: ViewProps<OpenTask>) {
  const [modelLocal, setModelLocal] = useState(false);
  const shown = task.scaffolds.slice(0, Math.min(hint, task.scaffolds.length));
  const modelShown = hint > task.scaffolds.length || modelLocal;
  const auto: Outcome = modelShown ? 'helped' : hint > 0 ? 'helped' : 'independent';
  return (
    <div className="open">
      <div className="stimulus big"><VisualView v={task.stimulus} /></div>
      <p className="think">Denk in Ruhe nach und sag es laut. 💬</p>
      {shown.length > 0 && <ol className="scaffolds" aria-live="polite">{shown.map((s, i) => <li key={i}>{s}</li>)}</ol>}
      {modelShown && <p className="model" aria-live="polite">„{task.model}“</p>}
      <div className="open-actions">
        {!modelShown && <button className="btn soft" onClick={() => { setModelLocal(true); void audio.speak(task.model); }}>So kann man es sagen</button>}
        <button className="btn primary big" onClick={() => onResult(auto)}><Icon name="check" /> Fertig</button>
      </div>
      <details className="parent-chips">
        <summary>Für Eltern: Antwort festhalten</summary>
        <div>
          <button className="chip" onClick={() => onResult('independent')}>selbstständig</button>
          <button className="chip" onClick={() => onResult('helped')}>mit Hilfe</button>
          <button className="chip" onClick={() => onResult('notyet')}>noch nicht</button>
          <button className="chip" onClick={() => onResult('skipped')}>übersprungen</button>
        </div>
      </details>
    </div>
  );
}

/* ======================= Spatial sequence (grid) ======================= */
export function SequenceView({ task, hint, onResult }: ViewProps<SequenceTask>) {
  const [phase, setPhase] = useState<'ready' | 'show' | 'input'>('ready');
  const [lit, setLit] = useState<number | null>(null);
  const [input, setInput] = useState<number[]>([]);
  const [attempt, setAttempt] = useState(0);
  const [flash, setFlash] = useState<'ok' | 'no' | null>(null);
  const runner = useRunner();
  const target = task.backwards ? [...task.sequence].reverse() : task.sequence;
  const usedHint = useRef(false);

  const show = async () => {
    const r = runner.start();
    setPhase('show'); setInput([]);
    await sleep(500);
    for (const c of task.sequence) {
      if (!r.alive()) return;
      setLit(c); await sleep(750);
      setLit(null); await sleep(350);
    }
    if (r.alive()) setPhase('input');
  };
  useEffect(() => { if (hint > 0 && phase === 'input') { usedHint.current = true; void show(); } }, [hint]); // eslint-disable-line

  const tap = (c: number) => {
    if (phase !== 'input') return;
    const next = [...input, c];
    setInput(next);
    setLit(c); setTimeout(() => setLit((x) => (x === c ? null : x)), 200);
    const pos = next.length - 1;
    if (target[pos] !== c) {
      setFlash('no');
      setTimeout(() => setFlash(null), 500);
      if (attempt === 0) { setAttempt(1); void audio.speak('Fast! Wir schauen es uns noch einmal an.').then(() => show()); }
      else { setPhase('ready'); onResult('notyet'); }
      return;
    }
    if (next.length === target.length) {
      setFlash('ok');
      onResult(attempt === 0 && !usedHint.current ? 'independent' : 'helped');
    }
  };
  const cells = task.grid * task.grid;
  return (
    <div className="sequence">
      <div className={`grid g${task.grid} ${flash ?? ''}`}>
        {Array.from({ length: cells }, (_, i) => (
          <button key={i} className={`cell ${lit === i ? 'lit' : ''}`} onClick={() => tap(i)} disabled={phase !== 'input'} aria-label={`Feld ${i + 1}`} />
        ))}
      </div>
      <div className="seq-status" aria-live="polite">
        {phase === 'ready' && <button className="btn primary big" onClick={show}>Los geht’s – zuschauen!</button>}
        {phase === 'show' && <span>Gut zuschauen …</span>}
        {phase === 'input' && <span>{task.backwards ? 'Jetzt rückwärts antippen!' : 'Jetzt du!'} {input.length} / {target.length}</span>}
      </div>
    </div>
  );
}

/* ======================= Picture memory ======================= */
export function PicMemoryView({ task, hint, onResult }: ViewProps<PicMemoryTask>) {
  const [phase, setPhase] = useState<'ready' | 'show' | 'input'>('ready');
  const [cur, setCur] = useState<string | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [attempt, setAttempt] = useState(0);
  const usedHint = useRef(false);
  const runner = useRunner();
  const show = async () => {
    const r = runner.start();
    setPhase('show'); setPicked([]);
    for (const n of task.sequence) {
      if (!r.alive()) return;
      setCur(n); await sleep(1300); setCur(null); await sleep(300);
    }
    if (r.alive()) setPhase('input');
  };
  useEffect(() => { if (hint > 0 && phase === 'input') { usedHint.current = true; void show(); } }, [hint]); // eslint-disable-line
  const tap = (n: string) => {
    if (phase !== 'input' || picked.includes(n)) return;
    const next = [...picked, n];
    if (task.sequence[next.length - 1] !== n) {
      if (attempt === 0) { setAttempt(1); void audio.speak('Fast! Schau es dir noch einmal an.').then(show); }
      else onResult('notyet');
      return;
    }
    setPicked(next);
    if (next.length === task.sequence.length) onResult(attempt === 0 && !usedHint.current ? 'independent' : 'helped');
  };
  return (
    <div className="picmem">
      <div className="slots">{task.sequence.map((_, i) => <div key={i} className="slot">{picked[i] ? <VisualView v={{ t: 'pic', name: picked[i] }} /> : <span className="q">{i + 1}</span>}</div>)}</div>
      {phase === 'ready' && <button className="btn primary big" onClick={show}>Bilder anschauen</button>}
      {phase === 'show' && <div className="stimulus big">{cur && <VisualView v={{ t: 'pic', name: cur }} />}</div>}
      {phase === 'input' && (
        <div className={`options cols-${task.pool.length <= 6 ? 3 : 4}`}>
          {task.pool.map((n) => <button key={n} className={`option ${picked.includes(n) ? 'right' : ''}`} onClick={() => tap(n)} aria-label={PICS[n].word}><VisualView v={{ t: 'pic', name: n }} /></button>)}
        </div>
      )}
    </div>
  );
}

/* ======================= Auditory span ======================= */
const WORD = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun'];
export function AudioSpanView({ task, hint, onResult }: ViewProps<AudioSpanTask>) {
  const [phase, setPhase] = useState<'ready' | 'listen' | 'input'>('ready');
  const [input, setInput] = useState<number[]>([]);
  const [attempt, setAttempt] = useState(0);
  const usedHint = useRef(false);
  const listen = async () => {
    setPhase('listen'); setInput([]);
    const r = await audio.speak(task.digits.map((d) => WORD[d]).join('. ') + '.');
    if (r === 'cancelled') return;
    setPhase('input');
  };
  useEffect(() => { if (hint > 0 && phase === 'input') { usedHint.current = true; void listen(); } }, [hint]); // eslint-disable-line
  const tap = (d: number) => {
    if (phase !== 'input') return;
    const next = [...input, d];
    setInput(next);
    if (task.digits[next.length - 1] !== d) {
      if (attempt === 0) { setAttempt(1); void audio.speak('Hör noch einmal gut zu.').then(listen); }
      else onResult('notyet');
      return;
    }
    if (next.length === task.digits.length) onResult(attempt === 0 && !usedHint.current ? 'independent' : 'helped');
  };
  return (
    <div className="aspan">
      <div className="slots">{task.digits.map((_, i) => <div key={i} className="slot num">{input[i] ?? ''}</div>)}</div>
      {phase === 'ready' && <button className="btn primary big" onClick={listen}><Icon name="speaker" /> Zahlen anhören</button>}
      {phase === 'listen' && <p className="think">Gut zuhören … 👂</p>}
      {phase === 'input' && (
        <div className="numpad">{[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => <button key={d} className="option num" onClick={() => tap(d)}>{d}</button>)}</div>
      )}
    </div>
  );
}

/* ======================= Go / No-Go ======================= */
export function GoNoGoView({ task, onResult }: ViewProps<GoNoGoTask>) {
  const [phase, setPhase] = useState<'intro' | 'run' | 'end'>('intro');
  const [idx, setIdx] = useState(-1);
  const [glow, setGlow] = useState<'ok' | 'wait' | null>(null);
  const tapped = useRef<boolean[]>([]);
  const runner = useRunner();
  const start = async () => {
    const r = runner.start();
    setPhase('run');
    tapped.current = task.trials.map(() => false);
    await sleep(800);
    for (let i = 0; i < task.trials.length; i++) {
      if (!r.alive()) return;
      setIdx(i); setGlow(null);
      await sleep(task.showMs);
      setIdx(-1);
      await sleep(600);
    }
    if (!r.alive()) return;
    const correct = task.trials.filter((t, i) => t.go === tapped.current[i]).length;
    const ratio = correct / task.trials.length;
    setPhase('end');
    onResult(ratio >= 0.85 ? 'independent' : ratio >= 0.6 ? 'helped' : 'notyet');
  };
  const tap = () => {
    if (phase !== 'run' || idx < 0 || tapped.current[idx]) return;
    tapped.current[idx] = true;
    setGlow(task.trials[idx].go ? 'ok' : 'wait');
  };
  if (phase === 'intro') {
    return (
      <div className="gonogo intro">
        <div className="rule"><div className="rule-card go"><VisualView v={task.ruleVisualGo} /><b>Tippen</b></div><div className="rule-card no"><VisualView v={task.ruleVisualNo} /><b>Warten ✋</b></div></div>
        <button className="btn primary big" onClick={start}>Ich bin bereit</button>
      </div>
    );
  }
  const t = idx >= 0 ? task.trials[idx] : null;
  return (
    <button className={`gonogo stage ${glow ?? ''}`} onPointerDown={tap} aria-label="Tippen">
      {t ? <VisualView v={t.v} /> : <span className="dot-wait" />}
      {glow === 'wait' && <span className="wait-note">Das war ein Warte-Bild – kein Problem!</span>}
    </button>
  );
}

/* ======================= Tracing (Pointer Events, canvas) ======================= */
const GLYPH_FONT = "'Andika','Comic Sans MS','Segoe Print',system-ui,sans-serif";
export function TraceView({ task, onResult }: ViewProps<TraceTask>) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const pts = useRef<[number, number][]>([]);
  const drawing = useRef(false);
  const W = 300, H = 200;

  useEffect(() => {
    const c = canvas.current!;
    const resize = () => {
      const r = c.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      c.width = r.width * dpr; c.height = r.height * dpr;
      const ctx = c.getContext('2d')!;
      ctx.setTransform((r.width * dpr) / W, 0, 0, (r.height * dpr) / H, 0, 0);
      redraw();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(c);
    return () => ro.disconnect();
  }, [task]); // eslint-disable-line

  const ctx = () => canvas.current!.getContext('2d')!;
  const redraw = () => {
    const g = ctx();
    g.clearRect(0, 0, W, H);
    g.strokeStyle = '#7b5fc0'; g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round';
    let prev: [number, number] | null = null;
    for (const p of pts.current) {
      if (p[0] < 0) { prev = null; continue; }
      if (prev) { g.beginPath(); g.moveTo(prev[0], prev[1]); g.lineTo(p[0], p[1]); g.stroke(); }
      prev = p;
    }
  };
  const toLocal = (e: PointerEvent | React.PointerEvent): [number, number] => {
    const r = canvas.current!.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H];
  };
  const down = (e: React.PointerEvent) => {
    e.preventDefault();
    canvas.current!.setPointerCapture(e.pointerId);
    drawing.current = true;
    pts.current.push([-1, -1], toLocal(e));
  };
  const move = (e: React.PointerEvent) => {
    if (!drawing.current) return;
    const g = ctx();
    const events = (e.nativeEvent as any).getCoalescedEvents?.() ?? [e.nativeEvent];
    for (const ev of events) {
      const p = toLocal(ev);
      const last = pts.current[pts.current.length - 1];
      if (last && last[0] >= 0) { g.beginPath(); g.moveTo(last[0], last[1]); g.lineTo(p[0], p[1]); g.stroke(); }
      pts.current.push(p);
    }
  };
  const up = () => { drawing.current = false; };
  const clear = () => { pts.current = []; redraw(); };
  const tries = useRef(0);
  /** Vorlage als Raster-Maske: dasselbe Band bzw. derselbe Buchstabe, wie er angezeigt wird. */
  const buildMask = (): TraceMask | null => {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d', { willReadFrequently: true });
    if (!g) return null;
    g.fillStyle = '#000'; g.strokeStyle = '#000'; g.lineCap = 'round'; g.lineJoin = 'round';
    if (task.path) { g.lineWidth = 22; g.stroke(new Path2D(task.path)); }
    else if (task.glyph) { g.font = `190px ${GLYPH_FONT}`; g.textAlign = 'center'; g.fillText(task.glyph, 150, 170); g.lineWidth = 3; g.strokeText(task.glyph, 150, 170); }
    else return null;
    const img = g.getImageData(0, 0, W, H).data;
    const data = new Uint8Array(W * H);
    let on = 0;
    for (let i = 0; i < data.length; i++) if (img[i * 4 + 3] > 100) { data[i] = 1; on++; }
    return on > 50 ? { w: W, h: H, data } : null;
  };
  const finish = () => {
    const drawn = pts.current.filter((p) => p[0] >= 0);
    if (drawn.length < 5) { void audio.speak('Fahr zuerst mit dem Finger die Linie nach.'); return; }
    const mask = buildMask();
    if (!mask) { onResult('independent'); return; } // sehr alte Browser ohne Canvas: nicht bewerten
    const score = scoreTrace(mask, pts.current);
    if (score.outcome) { onResult(score.outcome); return; }
    tries.current++;
    if (tries.current >= 3) { onResult('notyet'); return; } // nicht endlos probieren lassen
    if (score.tip === 'closer') {
      void audio.speak('Da bist du oft neben der lila Spur gefahren. Probier es noch einmal ganz langsam, immer auf der Spur.');
      clear();
    } else {
      void audio.speak('Schon gut! Fahr die Spur noch bis zum Ende nach.');
    }
  };
  const start = task.path ? task.path.match(/M\s*([\d.]+)[ ,]([\d.]+)/) : null;
  return (
    <div className="trace">
      <div className="trace-box">
        <svg viewBox={`0 0 ${W} ${H}`} className="trace-guide" aria-hidden>
          {task.path ? (
            <>
              <path ref={pathRef} d={task.path} fill="none" stroke="#d9cdee" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
              <path d={task.path} fill="none" stroke="#9b84c9" strokeWidth={3} strokeDasharray="8 8" strokeLinecap="round" />
              {start && <circle cx={+start[1]} cy={+start[2]} r={9} fill="#4caf6e" />}
            </>
          ) : (
            <text x={150} y={170} textAnchor="middle" fontSize={190} fontFamily={GLYPH_FONT} fill="#efe8fa" stroke="#9b84c9" strokeWidth={3} strokeDasharray="7 7">{task.glyph}</text>
          )}
        </svg>
        <canvas ref={canvas} className="trace-canvas" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={up} aria-label="Zeichenfläche" />
      </div>
      <div className="row-actions">
        <button className="btn soft" onClick={clear}><Icon name="replay" /> Nochmal</button>
        <button className="btn primary big" onClick={finish}><Icon name="check" /> Fertig</button>
      </div>
    </div>
  );
}

/* ======================= Arrow programming ======================= */
type Dir = 'hoch' | 'runter' | 'links' | 'rechts';
const D: Record<Dir, [number, number]> = { hoch: [0, -1], runter: [0, 1], links: [-1, 0], rechts: [1, 0] };
const ARROW: Record<Dir, string> = { hoch: '↑', runter: '↓', links: '←', rechts: '→' };
function shortestPath(t: ArrowTask): Dir[] {
  const wall = new Set(t.walls.map((w) => w.join(',')));
  const prev = new Map<string, [string, Dir] | null>([[t.start.join(','), null]]);
  const q: [number, number][] = [t.start];
  while (q.length) {
    const c = q.shift()!;
    if (c[0] === t.goal[0] && c[1] === t.goal[1]) break;
    for (const d of Object.keys(D) as Dir[]) {
      const n: [number, number] = [c[0] + D[d][0], c[1] + D[d][1]];
      const k = n.join(',');
      if (n[0] < 0 || n[1] < 0 || n[0] >= t.size || n[1] >= t.size || wall.has(k) || prev.has(k)) continue;
      prev.set(k, [c.join(','), d]); q.push(n);
    }
  }
  const out: Dir[] = [];
  let k = t.goal.join(',');
  while (prev.get(k)) { const [p, d] = prev.get(k)!; out.unshift(d); k = p; }
  return out;
}
export function ArrowView({ task, hint, onResult }: ViewProps<ArrowTask>) {
  const [prog, setProg] = useState<Dir[]>([]);
  const [pos, setPos] = useState<[number, number]>(task.start);
  const [running, setRunning] = useState(false);
  const [runs, setRuns] = useState(0);
  const runner = useRunner();
  const best = useMemo(() => shortestPath(task), [task]);
  const hintSteps = Math.min(hint, best.length);
  const wall = new Set(task.walls.map((w) => w.join(',')));
  const go = async () => {
    if (!prog.length || running) return;
    const r = runner.start();
    setRunning(true); setRuns((x) => x + 1);
    let p: [number, number] = task.start; setPos(p);
    await sleep(300);
    for (const d of prog) {
      if (!r.alive()) return;
      const n: [number, number] = [p[0] + D[d][0], p[1] + D[d][1]];
      if (n[0] < 0 || n[1] < 0 || n[0] >= task.size || n[1] >= task.size || wall.has(n.join(','))) {
        await audio.speak('Hoppla, da geht es nicht weiter. Ändere deine Pfeile.');
        setRunning(false); return;
      }
      p = n; setPos(n); await sleep(380);
    }
    setRunning(false);
    if (p[0] === task.goal[0] && p[1] === task.goal[1]) onResult(runs === 0 && hint === 0 ? 'independent' : 'helped');
    else void audio.speak('Fast! Der Stern ist noch nicht beim Haus.');
  };
  return (
    <div className="arrows">
      <div className="agrid" style={{ gridTemplateColumns: `repeat(${task.size}, 1fr)` }}>
        {Array.from({ length: task.size * task.size }, (_, i) => {
          const x = i % task.size, y = Math.floor(i / task.size);
          const isWall = wall.has(`${x},${y}`);
          const isGoal = x === task.goal[0] && y === task.goal[1];
          const isStar = x === pos[0] && y === pos[1];
          return (
            <div key={i} className={`acell ${isWall ? 'wall' : ''}`}>
              {isGoal && <VisualView v={{ t: 'pic', name: 'haus' }} />}
              {isStar && <div className="astar"><VisualView v={{ t: 'pic', name: 'stern' }} /></div>}
            </div>
          );
        })}
      </div>
      <div className="program" aria-label="Dein Programm">
        {prog.length === 0 && <span className="muted">Deine Pfeile kommen hierher.</span>}
        {prog.map((d, i) => <span key={i} className="pstep">{ARROW[d]}</span>)}
      </div>
      {hintSteps > 0 && <p className="hint-line">Tipp: Fang so an: {best.slice(0, hintSteps).map((d) => ARROW[d]).join(' ')}</p>}
      <div className="arrow-pad">
        {(['links', 'hoch', 'runter', 'rechts'] as Dir[]).map((d) => (
          <button key={d} className="option num" disabled={running || prog.length >= task.maxSteps} onClick={() => setProg([...prog, d])} aria-label={d}>{ARROW[d]}</button>
        ))}
        <button className="option num" disabled={running || !prog.length} onClick={() => setProg(prog.slice(0, -1))} aria-label="Letzten Pfeil löschen">⌫</button>
        <button className="btn primary big" disabled={running || !prog.length} onClick={go}>Los!</button>
      </div>
    </div>
  );
}
