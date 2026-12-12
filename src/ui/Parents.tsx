import { useMemo, useRef, useState } from 'react';
import { HYPOTHESIS_TEXT, hypothesis } from '../adaptive/adaptive';
import { audio } from '../audio/AudioManager';
import { ACTIVITIES, WORLDS, activitiesOf } from '../content';
import { LEVEL_NAMES, type Level } from '../core/types';
import { chooseLevel, deleteAll, exportJson, getLastError, importJson, skillOf, update, useAppState } from '../storage/store';
import { errorLog } from './common';
import { Worksheets } from './Worksheets';

/** Parent gate: an adult arithmetic question (not solvable by a typical 4–6-year-old). */
export function ParentGate({ onOk, onCancel }: { onOk: () => void; onCancel: () => void }) {
  const q = useMemo(() => { const a = 6 + Math.floor(Math.random() * 7), b = 6 + Math.floor(Math.random() * 7); return { a, b }; }, []);
  const [v, setV] = useState('');
  const [err, setErr] = useState(false);
  return (
    <div className="screen center gate">
      <h2>Elternbereich</h2>
      <p>Bitte lösen: Wie viel ist {q.a} × {q.b}?</p>
      <form onSubmit={(e) => { e.preventDefault(); if (+v === q.a * q.b) onOk(); else { setErr(true); setV(''); } }}>
        <input inputMode="numeric" pattern="[0-9]*" value={v} onChange={(e) => setV(e.target.value)} aria-label="Ergebnis" autoFocus />
        <button className="btn primary" type="submit">Öffnen</button>
      </form>
      {err && <p className="muted">Das stimmt leider nicht.</p>}
      <button className="btn link" onClick={onCancel}>Zurück zur Lernwelt</button>
    </div>
  );
}

type Tab = 'overview' | 'settings' | 'sheets' | 'data' | 'about';

export function Parents({ onExit }: { onExit: () => void }) {
  const [tab, setTab] = useState<Tab>('overview');
  return (
    <div className="screen parents">
      <header className="parents-head no-print">
        <h1>Elternbereich</h1>
        <button className="btn soft" onClick={onExit}>Zur Lernwelt</button>
      </header>
      <nav className="tabs no-print" role="tablist">
        {([['overview', 'Lernübersicht'], ['settings', 'Einstellungen'], ['sheets', 'Arbeitsblätter'], ['data', 'Daten'], ['about', 'Hinweise']] as [Tab, string][]).map(([id, l]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>{l}</button>
        ))}
      </nav>
      <div className="parents-body">
        {tab === 'overview' && <Overview />}
        {tab === 'settings' && <Settings />}
        {tab === 'sheets' && <Worksheets />}
        {tab === 'data' && <Data />}
        {tab === 'about' && <About />}
      </div>
    </div>
  );
}

function Overview() {
  const st = useAppState();
  const total = Object.values(st.skills).reduce((s, k) => s + k.total, 0);
  return (
    <div className="print-area overview">
      <div className="row-between">
        <p>Bearbeitete Aufgaben insgesamt: <b>{total}</b>. Jeder Bereich hat eine eigene Stufe – es gibt keine Gesamteinstufung.</p>
        <button className="btn soft no-print" onClick={() => window.print()}>Lernübersicht drucken / PDF</button>
      </div>
      {WORLDS.map((w) => (
        <section key={w.id} className="ov-world">
          <h3>{w.title}</h3>
          <table>
            <thead><tr><th>Bereich</th><th>Stufe</th><th>Aufgaben</th><th>selbstständig</th><th>mit Hilfe</th><th>noch nicht</th><th>Beobachtung</th></tr></thead>
            <tbody>
              {activitiesOf(w.id).map((a) => {
                const s = st.skills[a.id] ?? skillOf(a.id, a.levels);
                const h = hypothesis(s, st.rules);
                return (
                  <tr key={a.id}>
                    <td><b>{a.title}</b><br /><small>{a.dimension}</small>{a.reviewNote && <><br /><small className="review">⚑ {a.reviewNote}</small></>}</td>
                    <td>
                      <select className="no-print" value={s.level} onChange={(e) => chooseLevel(a.id, a.levels, +e.target.value as Level)} aria-label={`Stufe für ${a.title}`}>
                        {a.levels.map((l) => <option key={l} value={l}>{l} – {LEVEL_NAMES[l]}</option>)}
                      </select>
                      <span className="print-only">{s.level}</span>
                    </td>
                    <td>{s.total}</td><td>{s.independent}</td><td>{s.helped}</td><td>{s.notyet}</td>
                    <td><small>{s.total === 0 ? 'Noch nicht ausprobiert.' : HYPOTHESIS_TEXT[h]}{s.highestTried > s.level ? ' Anspruchsvollere Aufgaben wurden bereits ausprobiert.' : ''}</small></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      ))}
      <p className="muted">Diese Übersicht beschreibt nur, was in der App geübt wurde. Sie ist keine Diagnose und erlaubt keine Aussagen über Intelligenz, Entwicklungsalter oder ADHS. Sie kann helfen, Beobachtungen mit Fachpersonen (z. B. Logopädie, Kinderpsychologie, Pädagogik) zu besprechen.</p>
    </div>
  );
}

function Settings() {
  const st = useAppState();
  const voices = audio.germanVoices();
  const set = (patch: Partial<typeof st>) => update((s) => ({ ...s, ...patch }));
  const setAudio = (patch: Partial<typeof st.audio>) => { update((s) => ({ ...s, audio: { ...s.audio, ...patch } })); audio.applySettings(patch); };
  return (
    <div className="settings">
      <fieldset>
        <legend>Kind</legend>
        <label>Vorname (optional, bleibt nur auf diesem Gerät)
          <input value={st.childName} maxLength={20} onChange={(e) => set({ childName: e.target.value })} placeholder="z. B. für den Titel" />
        </label>
      </fieldset>
      <fieldset>
        <legend>Sprachausgabe</legend>
        {!audio.speechAvailable && <p className="warn">Dieser Browser unterstützt keine Sprachausgabe.</p>}
        {audio.speechAvailable && voices.length === 0 && <p className="warn">Auf diesem Gerät wurde keine deutsche Stimme gefunden. Bitte in den Systemeinstellungen eine deutsche Stimme installieren (siehe Anleitung). Englische Stimmen werden absichtlich nicht verwendet.</p>}
        {voices.length > 0 && (
          <label>Stimme
            <select value={st.audio.voiceURI ?? ''} onChange={(e) => setAudio({ voiceURI: e.target.value || undefined })}>
              <option value="">Automatisch (bevorzugt Österreich)</option>
              {voices.map((v) => <option key={v.voiceURI} value={v.voiceURI}>{v.name} – {v.lang}{v.localService ? ' (lokal)' : ' (online)'}</option>)}
            </select>
          </label>
        )}
        <label>Sprechtempo: {st.audio.speechRate.toFixed(2)}
          <input type="range" min={0.6} max={1.2} step={0.05} value={st.audio.speechRate} onChange={(e) => setAudio({ speechRate: +e.target.value })} />
        </label>
        <label>Lautstärke Sprache <input type="range" min={0} max={1} step={0.1} value={st.audio.speechVolume} onChange={(e) => setAudio({ speechVolume: +e.target.value })} /></label>
        <label>Lautstärke Töne (Hörübungen) <input type="range" min={0} max={1} step={0.1} value={st.audio.toneVolume} onChange={(e) => setAudio({ toneVolume: +e.target.value })} /></label>
        <label>Lautstärke Rückmeldetöne <input type="range" min={0} max={1} step={0.1} value={st.audio.sfxVolume} onChange={(e) => setAudio({ sfxVolume: +e.target.value })} /></label>
        <p className="muted">Hintergrundmusik gibt es nicht. Aktuelle Stimme: {audio.voiceName ?? '–'}</p>
        <div className="row-actions"><button className="btn soft" onClick={() => audio.speak('Hallo! Das ist ein Test der Sprachausgabe. Drei Äpfel, zwölf Bälle, die Zahnbürste.')}>Stimme testen</button>
          <button className="btn soft" onClick={() => audio.tones([{ f: 440, d: 0.4 }, { f: 660, d: 0.4 }], 0.3)}>Töne testen</button></div>
      </fieldset>
      <fieldset>
        <legend>Lernen</legend>
        <label>Aufgaben pro Runde
          <select value={st.roundLength} onChange={(e) => set({ roundLength: +e.target.value })}>{[3, 4, 5, 6, 8, 10].map((n) => <option key={n}>{n}</option>)}</select>
        </label>
        <label className="check"><input type="checkbox" checked={st.rules.enabled} onChange={(e) => set({ rules: { ...st.rules, enabled: e.target.checked } })} /> Schwierigkeit automatisch anpassen</label>
        <p className="muted">Regel: Betrachtet werden die letzten {st.rules.windowSize} vergleichbaren Aufgaben eines Bereichs (Überspringen zählt nicht). Bei mindestens {st.rules.upIndependent} selbstständigen Lösungen geht es eine Stufe höher, bei mindestens {st.rules.downNotYet} × „noch nicht“ eine Stufe leichter. Nie mehr als eine Stufe auf einmal. Stufen können jederzeit in der Lernübersicht manuell gesetzt werden.</p>
        <div className="grid2">
          <label>Fenster <input type="number" min={3} max={12} value={st.rules.windowSize} onChange={(e) => set({ rules: { ...st.rules, windowSize: Math.max(3, Math.min(12, +e.target.value)) } })} /></label>
          <label>Höher ab <input type="number" min={2} max={12} value={st.rules.upIndependent} onChange={(e) => set({ rules: { ...st.rules, upIndependent: +e.target.value } })} /></label>
          <label>Leichter ab <input type="number" min={2} max={12} value={st.rules.downNotYet} onChange={(e) => set({ rules: { ...st.rules, downNotYet: +e.target.value } })} /></label>
        </div>
        <label className="check"><input type="checkbox" checked={st.reduceMotion} onChange={(e) => set({ reduceMotion: e.target.checked })} /> Animationen reduzieren</label>
      </fieldset>
      <fieldset>
        <legend>Bereiche ein-/ausblenden</legend>
        <div className="act-toggles">
          {ACTIVITIES.map((a) => (
            <label key={a.id} className="check"><input type="checkbox" checked={!st.disabledActivities.includes(a.id)}
              onChange={(e) => set({ disabledActivities: e.target.checked ? st.disabledActivities.filter((x) => x !== a.id) : [...st.disabledActivities, a.id] })} /> {WORLDS.find((w) => w.id === a.world)?.title}: {a.title}</label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}

function Data() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<string | null>(getLastError());
  const [confirm, setConfirm] = useState(0);
  const download = () => {
    const blob = new Blob([exportJson()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `lernwelt-sicherung-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  return (
    <div className="data">
      <p>Alle Daten bleiben auf diesem Gerät (IndexedDB des Browsers). Es gibt kein Konto, keinen Server, kein Tracking. Browser können lokale Daten in seltenen Fällen löschen – darum regelmäßig sichern.</p>
      <div className="row-actions">
        <button className="btn primary" onClick={download}>Datensicherung herunterladen</button>
        <button className="btn soft" onClick={() => fileRef.current?.click()}>Datensicherung einspielen</button>
        <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={async (e) => {
          const f = e.target.files?.[0]; if (!f) return;
          setMsg(importJson(await f.text()) ? 'Sicherung wurde eingespielt.' : 'Diese Datei konnte nicht gelesen werden.');
          e.target.value = '';
        }} />
      </div>
      <div className="danger">
        <h3>Alle Daten löschen</h3>
        <p>Löscht Lernfortschritt und Einstellungen auf diesem Gerät vollständig.</p>
        {confirm === 0 && <button className="btn danger-btn" onClick={() => setConfirm(1)}>Alle Daten löschen …</button>}
        {confirm === 1 && <><p><b>Wirklich alles löschen?</b> Das kann nicht rückgängig gemacht werden.</p><button className="btn danger-btn" onClick={async () => { await deleteAll(); setConfirm(0); setMsg('Alle Daten wurden gelöscht.'); }}>Ja, endgültig löschen</button> <button className="btn soft" onClick={() => setConfirm(0)}>Abbrechen</button></>}
      </div>
      {msg && <p className="note" role="status">{msg}</p>}
      <details>
        <summary>Technische Hinweise</summary>
        <p>Offline-Modus: {'serviceWorker' in navigator ? (navigator.serviceWorker.controller ? 'aktiv – die App funktioniert ohne Internet.' : 'wird beim nächsten Laden aktiviert (nur bei Aufruf über https).') : 'von diesem Browser nicht unterstützt.'}</p>
        <p>Sprachausgabe: {audio.speechAvailable ? 'verfügbar' : 'nicht verfügbar'} · Deutsche Stimmen: {audio.germanVoices().length}</p>
        {errorLog.length > 0 ? <pre className="log">{errorLog.map((e) => `${e.at} ${e.msg}`).join('\n\n')}</pre> : <p>Keine Fehler protokolliert.</p>}
      </details>
    </div>
  );
}

function About() {
  return (
    <div className="about">
      <h3>Wichtig</h3>
      <p>Diese Lernwelt ist eine ergänzende, spielerische Unterstützung. Sie ersetzt keine Logopädie, psychologische Diagnostik, Ergotherapie oder medizinische Behandlung. Fortschritte in einem Spiel bedeuten nicht automatisch Verbesserungen von Aufmerksamkeit, Intelligenz oder Schulleistung.</p>
      <h3>So hilft die App am besten</h3>
      <ul>
        <li>Kurze Einheiten (3–5 Minuten) – lieber öfter als lange.</li>
        <li>Bei Sprachaufgaben: Zeit lassen, nicht drängen, Antworten natürlich erweitern statt korrigieren („Ja, der Hund schläft auf dem Boden.“).</li>
        <li>Logik-, Mengen- und Raumaufgaben brauchen keine Sprache: Zeigen und Antippen zählt.</li>
        <li>Offline gemeinsam weitermachen: Vorlesen, echte Gegenstände zählen, Bewegungsspiele, im Alltag erzählen.</li>
      </ul>
      <h3>Noch nicht freigegeben</h3>
      <p>Übungen mit einzelnen Lauten (Phonemen), Anlauten und Reimen sind bewusst noch nicht enthalten: Dafür braucht es fachlich geprüfte Audioaufnahmen. Synthetische Stimmen sprechen Einzellaute oft falsch (z. B. „Em“ statt /m/).</p>
      <h3>Datenschutz</h3>
      <p>Keine Registrierung, keine Werbung, kein Tracking, keine externen Dienste, kein Mikrofon. Alle Daten bleiben lokal.</p>
    </div>
  );
}
