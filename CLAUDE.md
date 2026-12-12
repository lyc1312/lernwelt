# CLAUDE.md – Arbeitsregeln für dieses Projekt

Lies zu Beginn jeder Sitzung: `PROJECT_STATUS.md` (was fertig/offen ist) und `DEVELOPMENT_PLAN.md` (Reihenfolge der Phasen). Der vollständige Auftrag (Masterprompt) liegt – falls vorhanden – im Ordner `privat/`. Dieser Ordner ist in `.gitignore` und wird **nie** veröffentlicht, weil er persönliche Informationen enthält.

## Nicht verhandelbar
1. **Kinderschutz & Datenschutz zuerst.** Keine externen Dienste, kein Tracking, keine CDNs, kein Mikrofon ohne ausdrücklichen Auftrag, keine Diagnosen/Scores/IQ/Entwicklungsalter. Keine persönlichen Daten des Kindes im Code oder in Beispieldaten (der Name wird nur lokal im Elternbereich eingegeben).
2. **Fachliche Korrektheit.** Jeder neue Generator braucht Tests in `tests/generators.test.ts`: lösbar, eindeutig (bei Einzellösung), keine doppelten Antwortoptionen.
3. **Audio:** Alles läuft über `src/audio/AudioManager.ts`. Niemals englische Stimme. **Keine isolierten Phoneme per Sprachsynthese** – solche Aufgaben erst mit fachlich geprüften Aufnahmen (siehe `AUDIO_MANIFEST.json`, Status `pending`).
4. **Ehrlichkeit:** Nichts als fertig/getestet bezeichnen, was nicht implementiert/getestet ist. Keine erfundenen Quellen oder Messwerte.
5. Keine Veröffentlichung (GitHub Pages) ohne Zustimmung der Mutter. Der Workflow startet nur manuell.

## Arbeitsweise
- Kleine, überprüfbare Schritte; nach jedem Schritt `npm test` und `npm run build`.
- Git-Commit pro Abschnitt mit verständlicher Nachricht.
- `PROJECT_STATUS.md` am Ende jeder Sitzung aktualisieren.
- UI-Texte: österreichisches Standarddeutsch, kurz, freundlich, nie beschämend.
- ADHS-Regeln: eine Aufgabe pro Bildschirm, keine Pflicht-Timer, keine Ranglisten, keine Minuspunkte, keine Streaks.

## Neue Aufgabe hinzufügen
1. Generator als `Activity` in der passenden Datei in `src/content/` (siehe `TASK_SCHEMA.md`).
2. In die Export-Liste der Datei eintragen (wird über `src/content/index.ts` registriert).
3. Neue Bilder in `src/art/pictures.tsx` (mit Wortdaten: Artikel, Plural, Silben, Anlaut-Hinweiswort).
4. Tests ergänzen, `npm test`.
