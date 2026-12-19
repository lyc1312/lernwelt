import { useEffect, useRef, useState } from 'react';
import { audio } from '../audio/AudioManager';
import { Icon, Mascot } from './common';

/**
 * Freiwillige Bewegungs- und Beruhigungspausen. Bewegung ist Unterstützung, nie eine Belohnung.
 * Die Schritte laufen von selbst ab: vorlesen → Zeit zum Mitmachen → nächster Schritt.
 * So muss während der Übung niemand tippen. Anhalten geht jederzeit.
 */
interface Step { say: string; hold: number } // hold = Sekunden zum Mitmachen nach dem Vorlesen
interface Ex { id: string; title: string; emoji: string; steps: Step[] }
const s = (say: string, hold = 3): Step => ({ say, hold });

export const EXERCISES: Ex[] = [
  { id: 'blume', title: 'Blume & Kerze', emoji: '🌸', steps: [s('Stell dir vor, du hältst eine Blume.', 2), s('Riech ganz langsam an der Blume. Einatmen.', 4), s('Jetzt puste ganz langsam eine Kerze aus. Ausatmen.', 5), s('Noch einmal: Blume riechen …', 4), s('… und Kerze auspusten.', 5), s('Super. Wie fühlst du dich jetzt?', 2)] },
  { id: 'katze', title: 'Strecken wie eine Katze', emoji: '🐈', steps: [s('Geh auf alle viere, wie eine Katze.', 4), s('Mach einen runden Rücken, ganz hoch.', 4), s('Jetzt lass den Rücken nach unten sinken.', 4), s('Und jetzt streck dich ganz lang – wie eine Katze nach dem Schlafen.', 5)] },
  { id: 'frosch', title: 'Hüpfen wie ein Frosch', emoji: '🐸', steps: [s('Geh in die Hocke wie ein Frosch.', 3), s('Hüpf einmal nach vorne!', 3), s('Und noch einmal!', 3), s('Und noch dreimal: eins, zwei, drei!', 5), s('Jetzt setz dich kurz hin und schnauf durch.', 5)] },
  { id: 'schuetteln', title: 'Ausschütteln', emoji: '🤸', steps: [s('Steh auf.', 2), s('Schüttle deine Hände aus.', 4), s('Jetzt die Arme.', 4), s('Jetzt ein Bein … und das andere Bein.', 6), s('Und jetzt alles zusammen – wackel wie ein Pudding!', 6), s('Und stopp. Ganz still stehen.', 3)] },
  { id: 'zaehlen', title: 'Langsam bis fünf', emoji: '🖐️', steps: [s('Halte eine Hand hoch.', 2), s('Wir zählen ganz langsam und atmen dabei.', 2), s('Eins …', 2), s('Zwei …', 2), s('Drei …', 2), s('Vier …', 2), s('Fünf. Gut gemacht.', 2)] },
  { id: 'baum', title: 'Stehen wie ein Baum', emoji: '🌳', steps: [s('Steh ganz fest auf beiden Beinen.', 3), s('Deine Füße sind die Wurzeln.', 3), s('Streck die Arme hoch – das sind die Äste.', 4), s('Der Wind weht – wiege dich ganz sanft hin und her.', 6), s('Jetzt steht der Baum wieder ganz still.', 3)] },
];

/** Mindestdauer fürs Vorlesen, falls keine Stimme verfügbar ist (Text bleibt lesbar stehen). */
const readTime = (text: string) => 900 + text.length * 60;

export function BreakScreen({ onDone, embedded }: { onDone: () => void; embedded?: boolean }) {
  const [ex, setEx] = useState<Ex | null>(null);
  const [i, setI] = useState(0);
  const [running, setRunning] = useState(true);
  const [waitMs, setWaitMs] = useState<number | null>(null); // Zeit bis zum nächsten Schritt
  const [finished, setFinished] = useState(false);
  const [rep, setRep] = useState(0); // erzwingt Neustart des aktuellen Schritts
  const timer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => { if (!ex) void audio.speak('Bewegungspause. Such dir etwas aus.'); return () => audio.stop(); }, [ex]);

  // Automatischer Ablauf: vorlesen, Zeit zum Mitmachen, weiter.
  useEffect(() => {
    if (!ex || !running || finished) return;
    let alive = true;
    const step = ex.steps[i];
    setWaitMs(null);
    (async () => {
      const t0 = Date.now();
      await audio.speak(step.say);
      if (!alive) return;
      const rest = Math.max(0, readTime(step.say) - (Date.now() - t0));
      const wait = rest + step.hold * 1000;
      setWaitMs(wait);
      timer.current = setTimeout(() => {
        if (!alive) return;
        if (i >= ex.steps.length - 1) { setFinished(true); setWaitMs(null); }
        else setI(i + 1);
      }, wait);
    })();
    return () => { alive = false; clearTimeout(timer.current); audio.stop(); };
  }, [ex, i, running, finished, rep]);

  const start = (e: Ex) => { setEx(e); setI(0); setRunning(true); setFinished(false); setRep((r) => r + 1); };

  if (!ex) {
    return (
      <div className="screen break-screen">
        <header className="task-bar"><h2>Bewegungspause</h2><button className="btn soft" onClick={onDone}>{embedded ? 'Weiter lernen' : 'Zurück'}</button></header>
        <div className="ex-grid">
          {EXERCISES.map((e) => (
            <button key={e.id} className="tile" onClick={() => start(e)}>
              <span className="ex-emoji" aria-hidden>{e.emoji}</span>
              <span className="tile-title">{e.title}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const step = ex.steps[i];
  return (
    <div className="screen center break-screen">
      <div className={`breath ${ex.id === 'blume' ? 'on' : ''}`} aria-hidden><Mascot size={110} /></div>
      <h2>{ex.title}</h2>
      <div className="break-dots" aria-label={`Schritt ${i + 1} von ${ex.steps.length}`}>
        {ex.steps.map((_, k) => <span key={k} className={k < i || finished ? 'done' : k === i ? 'now' : ''} />)}
      </div>
      <p className="lead" aria-live="polite">{step.say}</p>
      {/* Ruhiger Balken: zeigt nur, dass es gleich weitergeht – kein Zeitdruck, jederzeit anhaltbar. */}
      <div className="hold-bar" aria-hidden>
        {waitMs !== null && running && !finished && <span key={`${i}-${rep}`} style={{ animationDuration: `${waitMs}ms` }} />}
      </div>
      {!finished ? (
        <div className="row-actions">
          <button className="btn soft big" onClick={() => { setRunning(true); setRep((r) => r + 1); }}><Icon name="replay" /> Nochmal hören</button>
          {running
            ? <button className="btn primary big" onClick={() => setRunning(false)}><Icon name="pause" /> Anhalten</button>
            : <button className="btn primary big" onClick={() => setRunning(true)}><Icon name="play" /> Weiter</button>}
        </div>
      ) : (
        <div className="row-actions">
          <button className="btn soft big" onClick={() => start(ex)}><Icon name="replay" /> Noch einmal</button>
          <button className="btn primary big" onClick={() => { setEx(null); onDone(); }}><Icon name="check" /> Fertig</button>
        </div>
      )}
      <button className="btn link" onClick={() => setEx(null)}>Andere Übung</button>
    </div>
  );
}
