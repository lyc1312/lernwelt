import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { makeRng, randomSeed } from '../core/rng';
import { LEVEL_NAMES, type Activity, type Outcome, type Task } from '../core/types';
import { activityById } from '../content';
import { audio } from '../audio/AudioManager';
import { recordOutcome, skillOf, useAppState } from '../storage/store';
import { Icon, IconButton, Mascot, PRAISE, SafeArea, pickText } from './common';
import { ArrowView, AudioSpanView, ChoiceView, GoNoGoView, OpenView, PicMemoryView, SequenceView, TraceView } from './views';
import { BreakScreen } from './BreakScreen';

export type PlanStep = { activity: string; count: number } | { pause: true };

interface Props { plan: PlanStep[]; onExit: () => void; title?: string }

type Fb = { kind: 'good' | 'learn'; text: string; extra?: string } | null;

export function TaskRunner({ plan, onExit, title }: Props) {
  const st = useAppState();
  const [stepIdx, setStepIdx] = useState(0);
  const [n, setN] = useState(0); // task number within step
  const [done, setDone] = useState(0); // tasks done overall
  const [task, setTask] = useState<Task | null>(null);
  const [taskKey, setTaskKey] = useState('');
  const [hint, setHint] = useState(0);
  const [fb, setFb] = useState<Fb>(null);
  const [paused, setPaused] = useState(false);
  const [breakOpen, setBreakOpen] = useState(false);
  const [finished, setFinished] = useState(false);
  const [stimPlayed, setStimPlayed] = useState(false);
  const [counts, setCounts] = useState({ independent: 0, helped: 0, notyet: 0, skipped: 0 });
  const resultLock = useRef(false);

  const total = useMemo(() => plan.reduce((s, p) => s + ('pause' in p ? 0 : p.count), 0), [plan]);
  const step = plan[stepIdx];
  const activity: Activity | undefined = step && !('pause' in step) ? activityById(step.activity) : undefined;

  const newTask = useCallback(() => {
    if (!activity) return;
    const level = skillOf(activity.id, activity.levels).level;
    const lv = activity.levels.includes(level) ? level : activity.levels[0];
    let t: Task;
    try { t = activity.generate(lv, makeRng(randomSeed())); }
    catch { t = activityById('zahlen.zaehlen')!.generate(1, makeRng(randomSeed())); }
    resultLock.current = false;
    setTask(t); setHint(0); setStimPlayed(false); setFb(null);
    setTaskKey(`${activity.id}-${Date.now()}`);
  }, [activity]);

  useEffect(() => { if (activity) newTask(); }, [stepIdx]); // eslint-disable-line

  const playStimulus = useCallback(async () => {
    if (!task || task.kind !== 'choice' || !task.audio) return;
    const a = task.audio;
    const r = a.a === 'speak' ? await audio.speak(a.text) : await audio.tones(a.tones, a.gap);
    if (r === 'done' || r === 'unavailable') setStimPlayed(true);
  }, [task]);

  // Read the instruction aloud when a task appears (and stop audio on leave).
  useEffect(() => {
    if (!task) return;
    let alive = true;
    (async () => {
      const r = await audio.speak(task.prompt);
      if (!alive || r === 'cancelled') return;
      if (task.kind === 'choice' && task.audio && task.audio.a === 'tones') { await new Promise((res) => setTimeout(res, 300)); if (alive) await playStimulus(); }
    })();
    return () => { alive = false; audio.stop(); };
  }, [taskKey]); // eslint-disable-line

  useEffect(() => () => audio.stop(), []);

  const advance = useCallback(() => {
    setFb(null);
    if (!step) return;
    const count = 'pause' in step ? 0 : step.count;
    if (n + 1 < count) { setN(n + 1); newTask(); return; }
    if (stepIdx + 1 < plan.length) { setStepIdx(stepIdx + 1); setN(0); setTask(null); return; }
    audio.stop();
    setFinished(true);
    void audio.speak(`Geschafft! Du hast ${done} Aufgaben gemacht.`);
  }, [step, n, stepIdx, plan.length, newTask, done]);

  const onResult = useCallback((o: Outcome) => {
    if (!activity || !task || resultLock.current) return;
    resultLock.current = true;
    const changed = recordOutcome(activity.id, activity.levels, o);
    setCounts((c) => ({ ...c, [o]: c[o] + 1 }));
    setDone((d) => d + 1);
    if (o === 'skipped') { audio.stop(); setTimeout(advance, 0); return; }
    const extra = changed === 1 ? 'Du kannst schon viel! Die nächsten Aufgaben werden ein bisschen kniffliger.' : changed === -1 ? 'Wir machen mit etwas leichteren Aufgaben weiter.' : undefined;
    if (o === 'notyet') {
      const text = 'Das war knifflig. ' + (task.explain ?? 'Wir probieren gleich eine ähnliche Aufgabe.');
      setFb({ kind: 'learn', text, extra });
      void audio.speak(text + (extra ? ' ' + extra : ''));
    } else {
      const text = (task.kind === 'choice' && task.okText) || (task.kind === 'trace' ? (o === 'independent' ? 'Schön genau auf der Spur geblieben!' : 'Gut gemacht! Nächstes Mal noch ein bisschen näher an der Spur.') : pickText(PRAISE));
      setFb({ kind: 'good', text, extra });
      void (async () => { await audio.chime('ok'); await audio.speak(text + (extra ? ' ' + extra : '')); })();
    }
  }, [activity, task, advance]);

  const onHelp = () => {
    if (!task) return;
    const h = hint + 1;
    setHint(h);
    if (task.kind === 'open') {
      const s = h <= task.scaffolds.length ? task.scaffolds[h - 1] : task.model;
      void audio.speak(s);
    } else if (task.kind === 'choice') {
      if (h === 1) void audio.speak(task.prompt);
      else if (h === 2) void audio.speak('Ein paar Bilder kannst du schon weglassen. Schau dir die anderen genau an.');
      else if (h === 3) void audio.speak('Jetzt sind nur noch zwei Möglichkeiten übrig.');
      else void audio.speak('Schau, das ist die Lösung. ' + (task.explain ?? ''));
    } else if (task.kind === 'arrows') {
      void audio.speak('Schau, so kannst du anfangen.');
    } else if (task.kind === 'gonogo' || task.kind === 'trace') {
      void audio.speak(task.prompt);
    }
  };

  if (finished) {
    return (
      <div className="screen center end-screen">
        <Mascot size={120} />
        <h1>Geschafft!</h1>
        <p className="lead">Du hast {done} {done === 1 ? 'Aufgabe' : 'Aufgaben'} gemacht.</p>
        <p className="muted">{counts.independent} ganz allein · {counts.helped} mit Hilfe{counts.skipped ? ` · ${counts.skipped} übersprungen` : ''}</p>
        <div className="row-actions">
          <button className="btn primary big" onClick={() => { setFinished(false); setStepIdx(0); setN(0); setDone(0); setCounts({ independent: 0, helped: 0, notyet: 0, skipped: 0 }); setTask(null); setTimeout(newTask, 0); }}>Noch eine Runde</button>
          <button className="btn soft big" onClick={onExit}>Zurück</button>
        </div>
      </div>
    );
  }

  if (breakOpen) return <BreakScreen onDone={() => { setBreakOpen(false); setTaskKey((k) => k + '+'); }} embedded />;
  if (step && 'pause' in step) {
    return <BreakScreen onDone={() => { setStepIdx(stepIdx + 1); setN(0); }} embedded />;
  }
  if (!activity || !task) return <div className="screen center"><Mascot /></div>;

  const level = skillOf(activity.id, activity.levels).level;
  return (
    <div className="screen task-screen" data-reduce-motion={st.reduceMotion}>
      <header className="task-bar">
        <IconButton icon="back" label="Zurück" onClick={() => { audio.stop(); onExit(); }} />
        <div className="task-title">
          <span>{title ?? activity.title}</span>
          <span className="level-pill" title={`Stufe ${level}`}>Stufe {level} · {LEVEL_NAMES[level]}</span>
        </div>
        <div className="progress" aria-label={`Aufgabe ${done + 1} von ${total}`}>
          {Array.from({ length: total }, (_, i) => <span key={i} className={i < done ? 'on' : i === done ? 'cur' : ''} />)}
        </div>
      </header>
      <div className="prompt-row">
        <button className="icon-btn speaker big" aria-label="Aufgabe anhören" onClick={async () => { const r = await audio.speak(task.prompt); if (r === 'done' && task.kind === 'choice' && task.audio?.a === 'tones') void playStimulus(); }}>
          <svg viewBox="0 0 24 24" width={34} height={34} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round"><path d="M4 9 H8 L13 5 V19 L8 15 H4 Z M16 9 C17.5 10.5 17.5 13.5 16 15 M18.5 6.5 C21.5 9.5 21.5 14.5 18.5 17.5" /></svg>
        </button>
        <p className="prompt">{task.promptText ?? task.prompt}</p>
      </div>
      <main className="task-area">
        <SafeArea resetKey={taskKey} onSkip={() => onResult('skipped')}>
          {renderTask(task, { hint, onResult, playStimulus, stimPlayed }, taskKey)}
        </SafeArea>
      </main>
      <footer className="task-foot">
        <button className="foot-btn" onClick={onHelp}><Icon name="help" size={24} /> Hilfe</button>
        <button className="foot-btn" onClick={() => { audio.stop(); setPaused(true); }}><Icon name="pause" size={24} /> Pause</button>
        <button className="foot-btn" onClick={() => onResult('skipped')}><Icon name="skip" size={24} /> Überspringen</button>
      </footer>

      {fb && (
        <div className="overlay" role="dialog" aria-live="assertive">
          <div className={`fb-card ${fb.kind}`}>
            <Mascot size={86} mood={fb.kind === 'good' ? 'froh' : 'denkt'} />
            <p className="fb-text">{fb.text}</p>
            {fb.extra && <p className="fb-extra">{fb.extra}</p>}
            <button className="btn primary big" onClick={advance} autoFocus>Weiter →</button>
          </div>
        </div>
      )}
      {paused && (
        <div className="overlay" role="dialog">
          <div className="fb-card">
            <Mascot size={86} />
            <p className="fb-text">Pause. Möchtest du weitermachen?</p>
            <div className="row-actions col">
              <button className="btn primary big" onClick={() => setPaused(false)}>Weitermachen</button>
              <button className="btn soft big" onClick={() => { setPaused(false); setBreakOpen(true); }}>Bewegungspause</button>
              <button className="btn soft big" onClick={onExit}>Für heute aufhören</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function renderTask(task: Task, p: { hint: number; onResult: (o: Outcome) => void; playStimulus: () => Promise<unknown>; stimPlayed: boolean }, key: string) {
  switch (task.kind) {
    case 'choice': return <ChoiceView key={key} task={task} {...p} />;
    case 'open': return <OpenView key={key} task={task} {...p} />;
    case 'sequence': return <SequenceView key={key} task={task} {...p} />;
    case 'picmemory': return <PicMemoryView key={key} task={task} {...p} />;
    case 'audiospan': return <AudioSpanView key={key} task={task} {...p} />;
    case 'gonogo': return <GoNoGoView key={key} task={task} {...p} />;
    case 'trace': return <TraceView key={key} task={task} {...p} />;
    case 'arrows': return <ArrowView key={key} task={task} {...p} />;
  }
}
