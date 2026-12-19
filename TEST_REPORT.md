# Testbericht

Stand: 19.12.2026 · Version 0.2 · Befehl: `npm run check` (Typprüfung + Unit-Tests + Build + End-to-End-Prüfung + Übersichtsbilder)

## Ergebnis
- **Typprüfung** (`tsc --noEmit`): ohne Fehler.
- **Unit-Tests** (`vitest run`): **209 Tests, alle bestanden**.
- **Build** (`vite build`): erfolgreich.
- **End-to-End** (`playwright test`): **130 Prüfungen bestanden, 0 fehlgeschlagen** – Chromium und WebKit, je 5 Bildschirmgrößen.
- ⚠ **Firefox: auf diesem Entwicklungsrechner NICHT geprüft.** Die von Playwright gelieferte Firefox-Version startet unter der hier installierten Windows-Vorabversion (Build 10.0.26300) nicht (Windows meldet „Side-by-Side-Konfiguration ungültig“, auch nach Neuinstallation). Die Prüfung erkennt das automatisch, überspringt Firefox und gibt eine deutliche Warnung aus. Auf einem anderen Gerät (normales Windows, macOS, Linux) läuft Firefox automatisch mit. **Offen.**

## Unit-Tests
| Datei | Inhalt |
|---|---|
| `tests/generators.test.ts` | jedes der 36 Spiele auf jeder Stufe mit 150 reproduzierbaren Seeds; Rechenlösungen, Mengen, Zahlenreihen, Matrizen (lateinische Quadrate), Muster, „Was passt nicht“, mentale Rotation, Zahlen-Detektiv, Pfeil-Programm, Bildbibliothek (Silben). **Neu:** Buchstabennamen – jeder Buchstabe der App hat einen Eintrag in der festen Tabelle; Ansagen, Antwortkarten-Lautsprecher und Rückmeldungen enthalten nur Namen aus der Tabelle, nie ein einzelnes Zeichen (außer wo der Name selbst ein Zeichen ist: A, E, I, O, U, Ä, Ö, Ü); jede Karte hat einen anderen Namen. |
| `tests/austrian.test.ts` | **Neu:** Österreichisches Standarddeutsch. Liest die Verbotsliste aus `OESTERREICHISCH.md` und prüft alle Zeichenketten und Bildschirmtexte in `src/`, alle erzeugten Aufgaben (Aufgabe, Hilfen, Modellsätze, Erklärungen, Elternhinweise), Wortbibliothek, Welten, Stufennamen, Rückmeldungen, `index.html` und Manifest. Gegenprobe gemacht: mit „Stuhl“ schlägt der Test an. Außerdem: Anlaut-Hinweiswörter beginnen wie das Bildwort. |
| `tests/adaptive.test.ts` | Stufenlogik (unverändert) |
| `tests/audio.test.ts` | Audio-Manager (unverändert), siehe `AUDIO_TEST_REPORT.md` |
| `tests/store.test.ts` | Speicherung (unverändert) |

## End-to-End-Prüfung (`tests/e2e/app.spec.ts`)
Öffnet Startseite, Bewegungspause, Elternbereich-Sperre, **jede Welt und jedes Spiel auf Stufe 1, 3 und 5** (bzw. der nächsten vorhandenen Stufe) bei 375×667, 390×844, 844×390, 820×1180 und 1366×768. Geprüft wird:
- keine Konsolenfehler und keine Programmfehler,
- kein waagrechtes Scrollen,
- keine Knöpfe, die seitlich aus dem Bildschirm ragen, abgeschnitten sind, überlappen oder kleiner als 44 px sind,
- auf Aufgabenbildschirmen: alle Knöpfe ohne Scrollen erreichbar, Fußleiste (Hilfe/Pause/Überspringen) vollständig sichtbar,
- Inhalte (Buchstaben, Zahlen, „?“, Bildfelder) passen in ihr Feld,
- nirgends das Wort „Knobel…“,
- Buchstabenwelt: Lautsprecher auf jeder Antwortkarte (≥ 48 px), Antippen liest nur vor und zählt nicht als Antwort.

Screenshots: `test-results/screens/<Browser-Größe>/`, Übersichtsbilder: `test-results/screens/_uebersicht/` (nicht im Git). Die Aufgaben sind zufällig – jeder Lauf prüft also andere Varianten.

## Gefundene und behobene Fehler (diese Sitzung)
1. **Querformat-Handy (844×390):** Bei offenen Sprachaufgaben („Was ist das?“, „Sätze bauen“, „Über Gefühle reden“) waren „Fertig“ und „So kann man es sagen“ nur durch Scrollen erreichbar; beim Pfeil-Programm alle Pfeiltasten und „Los!“; bei Leuchtfeldern, Stopp & Los, Silben, Suchen & Finden, Eins ist anders, Was gehört dazu, Was passt nicht ebenfalls Antworten. → Eigenes Querformat-Layout: Bild links, Antworten/Knöpfe rechts, kompaktere Kopfzeile.
2. **Querformat:** untere Reihe der 3×3-Bilder-Rätsel abgeschnitten; Bildreihen bei Muster und „Was passt dazu?“ ragten unten aus dem Feld; „?“ im leeren Feld zu groß. → behoben.
3. **Kleines Handy (375×667):** „Fertig“ bei Sprachaufgaben und „Los!“ beim Pfeil-Programm nur durch Scrollen erreichbar. → kleinere Bilder/Abstände bei wenig Höhe.
4. **Viele Antwortkarten (Suchen & Finden, Eins ist anders, Was gehört dazu):** auf Handy und Laptop mussten Karten gescrollt werden. → Raster füllt die freie Höhe.
5. **Laptop (1366×768):** Schreibwerkstatt – „Nochmal“/„Fertig“ teilweise verdeckt. → Zeichenfläche passt sich an.
6. **Wort und Bild:** Wortkarten ragten auf Handy und Tablet seitlich aus dem Bildschirm. → flache Wortkarten, zwei pro Reihe auf schmalen Geräten.
7. **Startseite:** Logikwelt-Symbol abgeschnitten, Sprachwelt-Symbol winzig, „Konzentrationswelt“ zu breit im Querformat. → behoben.
8. **Rechnen Stufe 5 („3 mal 4“):** Dinge auf den Tellern sehr klein und in einer Reihe. → kompakte Anordnung, deutlich größer.
9. **Eigene Zwischenfehler beim Umbau** (sofort wieder behoben): Buchstaben auf Antwortkarten kurz zu klein; Rechenaufgaben kurz zu groß. Die Prüfung wurde daraufhin um „Inhalt passt in sein Feld“ erweitert (Gegenprobe gemacht).

## Noch nicht geprüft
- Firefox (siehe oben), echte Geräte (iPad/iPhone/Android), Sprachausgabe auf Zielgeräten (Hörprüfung), Druck, Offline-Modus.
