# Projektstatus

**Version 0.2.2 · Stand: 19.12.2026 · Commit siehe `git log`**

## Neu in Version 0.2.2 (19.12.2026)
- **Nachspuren wird echt bewertet** (`src/core/trace.ts`): Spur muss weitgehend abgefahren sein (Abdeckung) **und** das Gezeichnete muss großteils auf der Spur liegen (Genauigkeit). Wildes Kritzeln zählt nicht mehr. Freundlicher Tipp statt Lob; nach 3 Versuchen „Das war knifflig“ statt endlosem Wiederholen. Gilt für Schwungübungen und Zahlen & Buchstaben (Vorlage als Maske aus derselben Schrift). Schreibrichtung wird weiterhin nicht geprüft. Nachspuren von Buchstaben/Zahlen im Browser noch nicht automatisch getestet (nur Schwungübungen).
- **Bewegungspause läuft automatisch:** vorlesen → Zeit zum Mitmachen (ruhiger Balken) → nächster Schritt. Anhalten/Weiter und „Nochmal hören“ jederzeit; am Ende „Fertig“ oder „Noch einmal“.

## Neu in Version 0.2.1 (19.12.2026)
- **Zahlen vorlesen:** Jede Zahlen-Antwortkarte hat einen Lautsprecher, der nur die Zahl vorliest („drei“) – verrät nie die Lösung. Automatisch für alle Aufgaben mit Zahlenkarten (`choice()` in `src/content/helpers.ts`), Test in `tests/generators.test.ts`.
- **Fehler behoben (Malrechnen):** Obst auf den Tellern war am kleinen Handy nur punktgroß (Prozent-Abstand bezog sich auf die ganze Zeile); bei nur 2 Tellern fehlten die Teller ganz (3 + 3 sah aus wie 4 + 2). End-to-End-Prüfung meldet jetzt zu kleine Bilder in Zellen.
- App ist auf GitHub (lyc1312/lernwelt, öffentlich) und als Webseite online: https://lyc1312.github.io/lernwelt/ – Aktualisierung nur durch manuellen Start des Workflows.

## Neu in Version 0.2 (19.12.2026)
- **Österreichisches Standarddeutsch** verbindlich: Wortliste `OESTERREICHISCH.md` („nicht verwenden → stattdessen“), automatischer Test `tests/austrian.test.ts` prüft alle Texte. Ersetzt: Anlaut-Hinweiswort beim Stern „Stuhl“ → „Stein“, Schwungübung „Treppe“ → „Stiege“, „Kleiderschrank“ → „Kleiderkasten“.
- **Knobelwelt heißt Rätselwelt**, „Knifflige Matrizen“ → „Knifflige Bilder-Rätsel“, Stufe 5 „Knobeln“ → „Rätseln“. Interne Kennung `knobeln` bleibt (Lernfortschritt bleibt erhalten).
- **Buchstabennamen vorlesen** („Gleicher Buchstabe“, „Groß und klein“): feste Tabelle `src/content/letters.ts` (A, Be, Ze … Eszett; „großes Be“/„kleines Be“), Lautsprecher (48 px) auf jeder Antwortkarte, zählt nicht als Antwort; Rückmeldung „Richtig, das ist das Be.“ Einzellaute bleiben gesperrt. Hörprüfung der Namen auf Zielgeräten **ausstehend**.
- **Dauerhafte Prüfung:** `npm run check` (Typprüfung, 209 Unit-Tests, Build, Playwright-End-to-End in Chromium/Firefox/WebKit × 5 Bildschirmgrößen, Übersichtsbilder). Viele Layoutfehler gefunden und behoben – v. a. Querformat-Handy (siehe `TEST_REPORT.md`).
- ⚠ **Firefox konnte auf dem Entwicklungsrechner nicht geprüft werden** (Windows-Vorabversion startet Playwright-Firefox nicht); wird automatisch übersprungen, mit Warnung.

## Fertig und funktionsfähig
- **11 Lernwelten mit 36 Spielen**, je mit eigenen Stufen (172 Spiel-Stufen-Kombinationen), alle Aufgaben prozedural erzeugt und automatisch auf Lösbarkeit/Eindeutigkeit geprüft. Übersicht: `LEARNING_CURRICULUM.md`.
- **Aufgaben-Engine** mit 8 Formaten: Auswahl (einfach/mehrfach/„mehrere richtig“), offene Sprachaufgabe mit Satzanfängen, Leuchtfelder (räumliches Arbeitsgedächtnis, auch rückwärts), Bilderfolgen merken, Zahlen hören, Stopp & Los (Go/No-Go), Nachfahren (Pointer Events, Canvas), Pfeil-Programm.
- **Abgestufte Hilfen:** Auswahl: wiederholen → Möglichkeiten reduzieren → zwei übrig → Lösung erklären. Sprache: Kategorie → Funktion → Anlaut über ein **ganzes Wort** („fängt so an wie Affe“) → Modellsatz. Nie automatisch vorgesagt.
- **Zentraler Audio-Manager:** nur deutsche Stimmen (bevorzugt de-AT, lokal), Abbruch bei Aufgabenwechsel, Token-Schutz gegen verspätete Ereignisse, Stopp bei Bildschirmsperre/Tab-Wechsel, Sicherheits-Timeout, Web-Audio-Töne mit Fades und Audio-Clock-Planung, getrennte Lautstärken, keine Musik.
- **Adaptives System** pro Spiel, transparent und einstellbar (Fenster 6, höher ab 5 selbstständig, leichter ab 4× „noch nicht“, Überspringen neutral), manuelle Stufenwahl durch Kind und Eltern.
- **Elternbereich** (Rechenfrage als Sperre): Lernübersicht mit beschreibenden Formulierungen, Stufen setzen, Druck/PDF, Einstellungen (Name nur lokal, Stimme, Tempo, Lautstärken, Rundenlänge, Regeln, Animationen, Spiele ausblenden), Datensicherung Export/Import, vollständiges Löschen, technische Hinweise.
- **Arbeitsblätter:** 7 Arten × 5 Stufen × beliebig viele Varianten, A4, druckfreundlich, optionale Lösungsseite.
- **Lernreise** (ca. 15 Min.: Sprache → Zahlen → Bewegungspause → Logik/Gedächtnis/Konzentration), **Bewegungspausen** (6 Übungen), Pause jederzeit, Überspringen ohne Folgen.
- **PWA:** Manifest, Icons, Service Worker (Offline-App-Shell, versionierte Caches); Einzeldatei-Build für einfaches Teilen.
- **209 automatisierte Tests + 130 End-to-End-Prüfungen** (alle bestanden; Firefox nicht geprüft), Lighthouse auf Startseite (siehe `PERFORMANCE_REPORT.md`).

## Noch offen (ehrlich)
- **Aufgabenbibliothek:** Statt 500 handverfasster Grundaufgaben gibt es derzeit 36 Generatoren mit validierten Varianten plus kuratierte Inhalte (28 Bilder mit Wortdaten, 7 Szenen, 6 Gefühlssituationen, 8 Schwungpfade …). Ziel ≥500 ist **nicht** erreicht.
- **Arbeitsblätter:** Ziel ≥100 eigenständige Blätter – derzeit 35 Art/Stufe-Kombinationen (mit Varianten), Verteilung laut §27 noch nicht vollständig (z. B. Gefühle, Lesen fehlen).
- **Phonologische Lautübungen** (Anlaut, Endlaut, Reime, Lautsynthese) und **Geräusch-/Tieraufnahmen**: bewusst nicht enthalten, bis fachlich geprüfte Aufnahmen vorliegen.
- Fehlende Inhalte aus §9–§20: Uhrzeit, Geld, Lagebegriffe-Welt, Bildergeschichten sortieren, Grammatikübungen, Leseverständnis, Labyrinthe, Sudoku, Tangram, Turm-Aufgaben, Regelwechsel-Spiel, Planungsaufgaben, soziale Situationen, Schulvorbereitung.
- Lernreise noch nicht durch Eltern konfigurierbar; Offline-Download pro Welt mit Speicheranzeige fehlt (aktuell: ganze App wird offline gecacht).
- Illustrationen: einfache, eigene SVGs; noch keine Menschen-/Kinderfiguren (Diversität kommt mit Etappe 3). Bewegungspausen nutzen vorläufig Emoji-Symbole.
- Im geteilten Claude-Artifact funktionieren Drucken und Datei-Download nicht (Einschränkung der Vorschau) – in der echten Web-Version schon.

## Technische Entscheidungen
- React 18 + TypeScript + Vite; **eigenes CSS statt Tailwind** (weniger Abhängigkeiten, volle Kontrolle über Print/Safe-Areas).
- Aufgaben als **Generatoren mit reproduzierbarem Zufall** statt statischer Listen → Tests über tausende Varianten.
- Keine Mikrofonfunktion (Datenschutz, §39); offene Sprachaufgaben werden von Kind/Eltern bestätigt.
- Gesamtes JS ≈ 92 KB gzip – Code-Splitting derzeit nicht nötig, bei Wachstum pro Welt einführen.

## Bekannte Fehler / Einschränkungen
- Sprachausgabe hängt von installierten Gerätestimmen ab; ohne deutsche Stimme bleibt die App stumm (Hinweis im Elternbereich).
- Go/No-Go ist zeitbasiert (großzügig, ohne Wertung) – mit Fachperson abstimmen.
- Auf sehr kleinen Handys (320 px, nicht automatisch geprüft) müssen 3×3-Bilder-Rätsel evtl. gescrollt werden.
- Firefox-Prüfung auf einem anderen Gerät nachholen.

## Durchgeführte Tests
Siehe `TEST_REPORT.md`, `PERFORMANCE_REPORT.md`, `DEVICE_COMPATIBILITY_REPORT.md`, `AUDIO_TEST_REPORT.md`. **Keine Tests auf echten Geräten** bisher.

## Notwendige fachliche Prüfungen (vor öffentlicher Freigabe)
1. Logopädie: Bildbenennung, Anlaut-Hinweiswörter, Satzmodelle, Silbentrennung, Aufbau der Hilfen.
2. Kinderpsychologie/Pädagogik: Gefühlsgesichter und Situationen, Go/No-Go-Einsatz, Rückmeldetexte.
3. Mathematikdidaktik: Stufenzuordnung, Darstellungen (Zehnerfeld, Zehnerstäbe).
4. Hörprüfung aller Sprachsynthese-Wörter auf Zielgeräten – inkl. Buchstabennamen („Be“, „Ypsilon“, „Eszett“, „großes A“ …).
5. Österreichisches Deutsch: Wortliste `OESTERREICHISCH.md` gegenlesen lassen.

## Nächste Schritte
Etappe 2 im `DEVELOPMENT_PLAN.md`: echte Geräte testen, dann Sprachwelt ausbauen.
