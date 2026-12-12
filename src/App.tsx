import { useEffect, useState } from 'react';
import { audio } from './audio/AudioManager';
import { WORLDS, activitiesOf, type World } from './content';
import { VisualView } from './art/Visual';
import { LEVEL_NAMES, type Level, type WorldId } from './core/types';
import { chooseLevel, loadState, skillOf, useAppState } from './storage/store';
import { Icon, IconButton, Mascot, SafeArea } from './ui/common';
import { TaskRunner, type PlanStep } from './ui/TaskRunner';
import { BreakScreen } from './ui/BreakScreen';
import { ParentGate, Parents } from './ui/Parents';

type Screen =
  | { s: 'start' } | { s: 'home' } | { s: 'world'; id: WorldId }
  | { s: 'play'; plan: PlanStep[]; back: Screen; title?: string }
  | { s: 'break' } | { s: 'gate' } | { s: 'parents' };

export default function App() {
  const st = useAppState();
  const [screen, setScreen] = useState<Screen>({ s: 'start' });
  const [ready, setReady] = useState(false);

  useEffect(() => { loadState().then((s) => { audio.applySettings(s.audio); setReady(true); }); }, []);
  useEffect(() => { audio.applySettings(st.audio); }, [st.audio]);
  useEffect(() => { audio.stop(); window.scrollTo(0, 0); }, [screen]);

  const title = st.childName.trim() ? `${st.childName.trim()}${/[sßxz]$/i.test(st.childName.trim()) ? '’' : 's'} Lernwelt` : 'Meine Lernwelt';

  let content;
  switch (screen.s) {
    case 'start':
      content = <Start title={title} ready={ready} onStart={async () => { await audio.unlock(); setScreen({ s: 'home' }); void audio.speak('Hallo! Schön, dass du da bist. Wohin möchtest du heute?'); }} />;
      break;
    case 'home':
      content = <Home title={title} go={setScreen} />;
      break;
    case 'world':
      content = <WorldScreen id={screen.id} go={setScreen} />;
      break;
    case 'play':
      content = <TaskRunner key={JSON.stringify(screen.plan)} plan={screen.plan} title={screen.title} onExit={() => setScreen(screen.back)} />;
      break;
    case 'break':
      content = <BreakScreen onDone={() => setScreen({ s: 'home' })} />;
      break;
    case 'gate':
      content = <ParentGate onOk={() => setScreen({ s: 'parents' })} onCancel={() => setScreen({ s: 'home' })} />;
      break;
    case 'parents':
      content = <Parents onExit={() => setScreen({ s: 'home' })} />;
      break;
  }
  return <div className={`app ${st.reduceMotion ? 'reduce-motion' : ''}`}><SafeArea resetKey={screen.s} onSkip={() => setScreen({ s: 'home' })}>{content}</SafeArea></div>;
}

function Start({ title, ready, onStart }: { title: string; ready: boolean; onStart: () => void }) {
  return (
    <div className="screen center start">
      <Mascot size={140} />
      <h1 className="brand">{title}</h1>
      <p className="tagline">Kleine Schritte. Große Entdeckungen.</p>
      <button className="btn primary huge" onClick={onStart} disabled={!ready}>Lernen starten</button>
      <p className="muted small">Jedes Kind lernt anders. Jedes Kind darf wachsen.</p>
    </div>
  );
}

function Home({ title, go }: { title: string; go: (s: Screen) => void }) {
  const st = useAppState();
  const n = st.roundLength;
  const journey: PlanStep[] = [
    { activity: 'sprache.saetze', count: 2 }, { activity: 'sprache.benennen', count: 2 },
    { activity: 'zahlen.zaehlen', count: 2 }, { activity: 'zahlen.reihe', count: 1 },
    { pause: true },
    { activity: 'logik.muster', count: 2 }, { activity: 'gedaechtnis.felder', count: 1 }, { activity: 'konzentration.suchen', count: 1 },
  ].filter((p) => 'pause' in p || !st.disabledActivities.includes(p.activity)) as PlanStep[];
  return (
    <div className="screen home">
      <header className="home-head">
        <Mascot size={64} />
        <div><h1 className="brand">{title}</h1><p className="tagline">Wohin möchtest du heute?</p></div>
        <button className="parent-btn" onClick={() => go({ s: 'gate' })} aria-label="Elternbereich"><Icon name="lock" size={22} /><span>Eltern</span></button>
      </header>
      <div className="quick">
        <button className="quick-btn journey" onClick={() => go({ s: 'play', plan: journey, back: { s: 'home' }, title: 'Lernreise' })}><Icon name="star" /> Lernreise <small>ca. 15 Min.</small></button>
        <button className="quick-btn move" onClick={() => go({ s: 'break' })}><Icon name="move" /> Bewegungspause</button>
      </div>
      <div className="world-grid">
        {WORLDS.map((w) => <WorldTile key={w.id} w={w} onOpen={() => { void audio.speak(w.spoken); go({ s: 'world', id: w.id }); }} />)}
      </div>
      <p className="muted small center-text">Runde: {n} Aufgaben · jederzeit Pause möglich</p>
    </div>
  );
}

function WorldTile({ w, onOpen }: { w: World; onOpen: () => void }) {
  return (
    <button className="tile world-tile" style={{ background: w.tint }} onClick={onOpen}>
      <span className="tile-icon"><VisualView v={w.icon} /></span>
      <span className="tile-title">{w.title}</span>
    </button>
  );
}

function WorldScreen({ id, go }: { id: WorldId; go: (s: Screen) => void }) {
  const st = useAppState();
  const w = WORLDS.find((x) => x.id === id)!;
  const acts = activitiesOf(id).filter((a) => !st.disabledActivities.includes(a.id));
  return (
    <div className="screen world" style={{ ['--tint' as any]: w.tint }}>
      <header className="task-bar">
        <IconButton icon="home" label="Startseite" onClick={() => go({ s: 'home' })} />
        <h2>{w.title}</h2>
        <button className="icon-btn speaker" aria-label="Vorlesen" onClick={() => audio.speak(`${w.spoken}. Tippe auf ein Spiel. Mit den Punkten darunter kannst du leichter oder schwieriger wählen.`)}><Icon name="speaker" /></button>
      </header>
      {id === 'knobeln' && <p className="world-note">Die Knobelwelt ist für alle offen. Probier ruhig die schweren Stufen aus – Fehler sind hier ganz normal.</p>}
      <div className="act-list">
        {acts.map((a) => {
          const s = st.skills[a.id] ?? skillOf(a.id, a.levels);
          return (
            <div key={a.id} className="act-card">
              <button className="act-main" onClick={() => go({ s: 'play', plan: [{ activity: a.id, count: st.roundLength }], back: { s: 'world', id } })}
                onFocus={() => {}} aria-label={`${a.title} spielen`}>
                <span className="act-icon"><VisualView v={a.icon} /></span>
                <span className="act-text"><b>{a.title}</b><small>{LEVEL_NAMES[s.level]}</small></span>
                <span className="play-badge"><Icon name="next" /></span>
              </button>
              <div className="level-dots" role="radiogroup" aria-label="Stufe wählen">
                {([1, 2, 3, 4, 5] as Level[]).map((l) => (
                  <button key={l} role="radio" aria-checked={s.level === l} disabled={!a.levels.includes(l)} className={`ldot ${s.level >= l ? 'on' : ''}`}
                    onClick={() => { chooseLevel(a.id, a.levels, l); void audio.speak(`Stufe ${l}: ${LEVEL_NAMES[l]}`); }} aria-label={`Stufe ${l} ${LEVEL_NAMES[l]}`}>{l}</button>
                ))}
              </div>
            </div>
          );
        })}
        {acts.length === 0 && <p className="muted">In dieser Welt sind gerade alle Spiele ausgeblendet (Elternbereich).</p>}
      </div>
    </div>
  );
}

