import { useEffect, useState } from 'react';
import { audio } from '../audio/AudioManager';
import { Mascot } from './common';

/** Voluntary movement & calming breaks. Movement is support, never a reward to be earned. */
interface Ex { id: string; title: string; emoji: string; steps: string[] }
const EXERCISES: Ex[] = [
  { id: 'blume', title: 'Blume & Kerze', emoji: '🌸', steps: ['Stell dir vor, du hältst eine Blume.', 'Riech ganz langsam an der Blume. Einatmen.', 'Jetzt puste ganz langsam eine Kerze aus. Ausatmen.', 'Noch einmal: Blume riechen …', '… und Kerze auspusten.', 'Super. Wie fühlst du dich jetzt?'] },
  { id: 'katze', title: 'Strecken wie eine Katze', emoji: '🐈', steps: ['Geh auf alle viere, wie eine Katze.', 'Mach einen runden Rücken, ganz hoch.', 'Jetzt lass den Rücken nach unten sinken.', 'Und jetzt streck dich ganz lang – wie eine Katze nach dem Schlafen.'] },
  { id: 'frosch', title: 'Hüpfen wie ein Frosch', emoji: '🐸', steps: ['Geh in die Hocke wie ein Frosch.', 'Hüpf einmal nach vorne!', 'Und noch einmal!', 'Und noch dreimal: eins, zwei, drei!', 'Jetzt setz dich kurz hin und schnauf durch.'] },
  { id: 'schuetteln', title: 'Ausschütteln', emoji: '🤸', steps: ['Steh auf.', 'Schüttle deine Hände aus.', 'Jetzt die Arme.', 'Jetzt ein Bein … und das andere Bein.', 'Und jetzt alles zusammen – wackel wie ein Pudding!', 'Und stopp. Ganz still stehen.'] },
  { id: 'zaehlen', title: 'Langsam bis fünf', emoji: '🖐️', steps: ['Halte eine Hand hoch.', 'Wir zählen ganz langsam und atmen dabei.', 'Eins …', 'Zwei …', 'Drei …', 'Vier …', 'Fünf. Gut gemacht.'] },
  { id: 'baum', title: 'Stehen wie ein Baum', emoji: '🌳', steps: ['Steh ganz fest auf beiden Beinen.', 'Deine Füße sind die Wurzeln.', 'Streck die Arme hoch – das sind die Äste.', 'Der Wind weht – wiege dich ganz sanft hin und her.', 'Jetzt steht der Baum wieder ganz still.'] },
];

export function BreakScreen({ onDone, embedded }: { onDone: () => void; embedded?: boolean }) {
  const [ex, setEx] = useState<Ex | null>(null);
  const [i, setI] = useState(0);
  useEffect(() => { if (!ex) void audio.speak('Bewegungspause. Such dir etwas aus.'); return () => audio.stop(); }, [ex]);
  useEffect(() => { if (ex) void audio.speak(ex.steps[i]); }, [ex, i]);
  if (!ex) {
    return (
      <div className="screen break-screen">
        <header className="task-bar"><h2>Bewegungspause</h2><button className="btn soft" onClick={onDone}>{embedded ? 'Weiter lernen' : 'Zurück'}</button></header>
        <div className="ex-grid">
          {EXERCISES.map((e) => (
            <button key={e.id} className="tile" onClick={() => { setEx(e); setI(0); }}>
              <span className="ex-emoji" aria-hidden>{e.emoji}</span>
              <span className="tile-title">{e.title}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }
  const last = i >= ex.steps.length - 1;
  return (
    <div className="screen center break-screen">
      <div className={`breath ${ex.id === 'blume' ? 'on' : ''}`} aria-hidden><Mascot size={110} /></div>
      <h2>{ex.title}</h2>
      <p className="lead" aria-live="polite">{ex.steps[i]}</p>
      <div className="row-actions">
        <button className="btn soft big" onClick={() => void audio.speak(ex.steps[i])}>Nochmal hören</button>
        {!last ? <button className="btn primary big" onClick={() => setI(i + 1)}>Weiter →</button>
          : <button className="btn primary big" onClick={() => { setEx(null); onDone(); }}>Fertig</button>}
      </div>
      <button className="btn link" onClick={() => setEx(null)}>Andere Übung</button>
    </div>
  );
}
