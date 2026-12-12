# Lernwelt – Kleine Schritte. Große Entdeckungen.

*Jedes Kind lernt anders. Jedes Kind darf wachsen.*

Kostenlose, werbefreie, nichtkommerzielle Lern-App (Progressive Web App) für Kinder von etwa 4 bis 8 Jahren – mit besonderem Blick auf Kinder mit ADHS und expressiven Sprachschwierigkeiten. Ergänzende pädagogische Unterstützung, **kein Ersatz** für Logopädie, psychologische Diagnostik, Ergotherapie oder medizinische Behandlung.

## Stand
Version 0.1 – erste funktionsfähige Version. Alle 11 Lernwelten haben echte, spielbare Aufgaben (32 Aufgabentypen, 5 Stufen). Was noch fehlt, steht ehrlich in [PROJECT_STATUS.md](PROJECT_STATUS.md).

## Starten (Entwicklung)
```bash
npm install
npm run dev        # http://localhost:5173
npm test           # 200 automatisierte Tests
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
