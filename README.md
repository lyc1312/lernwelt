# Lernwelt – Kleine Schritte. Große Entdeckungen.

*Jedes Kind lernt anders. Jedes Kind darf wachsen.*

Kostenlose, werbefreie, nichtkommerzielle Lern-App (Progressive Web App) für Kinder von etwa 4 bis 8 Jahren – mit besonderem Blick auf Kinder mit ADHS und expressiven Sprachschwierigkeiten. Ergänzende pädagogische Unterstützung, **kein Ersatz** für Logopädie, psychologische Diagnostik, Ergotherapie oder medizinische Behandlung.

## Was das Kind erlebt
Auf der Startseite wählt das Kind eine von **11 Lernwelten**:

- **Zahlenwelt** – Mengen, Zählen, erstes Rechnen
- **Sprachwelt** – Wörter, Bilder und Sätze verstehen
- **Buchstabenwelt** – Buchstaben erkennen, groß und klein zuordnen
- **Logikwelt** – Muster, Reihen und Regeln entdecken
- **Gedächtniswelt** – sich Bilder und Reihenfolgen merken
- **Konzentrationswelt** – aufmerksam bleiben, im richtigen Moment reagieren
- **Bilderwelt** – Formen, Puzzles, räumliches Denken
- **Geräuschewelt** – genau hinhören
- **Schreibwerkstatt** – Schwungübungen als Vorbereitung aufs Schreiben
- **Gefühlswelt** – Gefühle in Gesichtern erkennen
- **Rätselwelt** – knifflige Bilder-Rätsel für alle, die gern tüfteln

Aufgaben und Rückmeldungen werden auf Deutsch vorgelesen – das Kind muss noch nicht lesen können.

## Wächst mit dem Kind mit
Jedes Spiel hat **5 Stufen**: Entdecken (~4 J.) · Verstehen (~5) · Anwenden (~6) · Kombinieren (~7) · Rätseln (~8+). Die Altersangaben sind nur grobe Orientierung. Die App passt die Schwierigkeit selbst an, und jede Welt hat ihre eigene Stufe.

## Gestaltet für Kinder mit ADHS
- Immer nur **eine Aufgabe** pro Bildschirm
- **Kein Zeitdruck**, keine Minuspunkte, keine Ranglisten, keine Tages-Serien
- Freundliche Rückmeldungen, nie beschämend – Fehler sind erlaubt
- Große, klare Knöpfe und ruhige Bilder

## Sicher und privat
- **Kein Tracking, keine Werbung, keine fremden Dienste**
- Alle Daten bleiben **nur auf dem eigenen Gerät**
- Keine Diagnosen, keine Punktwerte, keine Angaben zum Entwicklungsalter
- Einstellungen und Name des Kindes in einem geschützten **Elternbereich**
- Funktioniert nach dem ersten Öffnen auch **ohne Internet** und lässt sich wie eine App installieren

Alle Texte sind in **österreichischem Standarddeutsch** (siehe [OESTERREICHISCH.md](OESTERREICHISCH.md)).

## Stand
Version 0.2. Alle 11 Lernwelten haben echte, spielbare Aufgaben (5 Stufen). Was noch fehlt, steht ehrlich in [PROJECT_STATUS.md](PROJECT_STATUS.md).

## Starten (Entwicklung)
```bash
npm install
npm run dev        # http://localhost:5173
npm test           # automatisierte Tests (Vitest)
npm run check      # alles: Typen, Tests, Build, End-to-End (Playwright)
npm run build      # Produktions-Build nach dist/ (PWA mit Offline-Modus)
npm run build:single  # eine einzige HTML-Datei nach dist-single/
```
Voraussetzung: Node.js 20 oder neuer.

## Aufbau
| Ordner | Inhalt |
|---|---|
| `src/core` | Typen (Aufgabenschema), reproduzierbarer Zufallsgenerator |
| `src/content` | Aufgaben-Generatoren pro Lernwelt (Aufgabenbibliothek) |
| `src/art` | Selbst gezeichnete SVG-Illustrationen + Wortdaten, Renderer |
| `src/audio` | Zentraler Audio-Manager (Sprachausgabe + Web-Audio-Töne) |
| `src/adaptive` | Transparentes, regelbasiertes adaptives System |
| `src/storage` | Lokale Speicherung (IndexedDB), Export/Import/Löschen |
| `src/ui` | Aufgaben-Bildschirme, Elternbereich, Arbeitsblätter, Pausen |
| `tests` | Vitest-Tests (Lösbarkeit, Eindeutigkeit, Audio, Adaptivität) |

Weitere Dokumente: [CLAUDE.md](CLAUDE.md) · [ANLEITUNG_WEITERENTWICKLUNG.md](ANLEITUNG_WEITERENTWICKLUNG.md) · [DEVELOPMENT_PLAN.md](DEVELOPMENT_PLAN.md) · [SCIENTIFIC_BASIS.md](SCIENTIFIC_BASIS.md) · [LEARNING_CURRICULUM.md](LEARNING_CURRICULUM.md) · [TASK_SCHEMA.md](TASK_SCHEMA.md) · [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) · [AUDIO_ARCHITECTURE.md](AUDIO_ARCHITECTURE.md) · [PRIVACY.md](PRIVACY.md) · [ACCESSIBILITY.md](ACCESSIBILITY.md) · [DEPLOYMENT.md](DEPLOYMENT.md)

## Lizenz der Inhalte
Code und Illustrationen selbst erstellt; siehe [CONTENT_LICENSES.md](CONTENT_LICENSES.md).
