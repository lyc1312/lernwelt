# Designsystem

## Farben (`src/styles.css`, `:root`)
| Token | Wert | Verwendung |
|---|---|---|
| `--bg` | #f8f3ec | warmer Cremehintergrund |
| `--surface` | #fffdf9 | Karten, Antworten |
| `--ink` | #3d3349 | Text (Kontrast > 10:1 auf Hintergrund) |
| `--muted` | #6f6680 | Nebentext (≥ 4.5:1) |
| `--lav` / `--lav-d` | #8f74c9 / #6c52a8 | Hauptaktion, Stufen |
| `--pink`, `--blue`, `--cream` | Pastellflächen | Welt-Kacheln, Lautsprecher, Hilfen |
| `--ok` | #3f9b62 | richtige Antwort (immer zusätzlich Rahmen/Häkchen, nie nur Farbe) |
Lernfarben (Formen): rot #e05a5a, blau #4f86d9, gelb #f2c230, grün #4caf6e, lila #9b6fd0 – mit dunkler Kontur.

## Typografie
System-Schrift mit runden Varianten (`ui-rounded`, Segoe UI …), keine externen Webfonts (Datenschutz/offline). Basis 18 px (Handy 16 px), Aufgabenstellung bis 1,35 rem fett, Zahlen 1,8–3 rem.

## Formen & Abstände
Radius 20 px (Karten), 12 px (klein), Buttons pill-förmig; Mindest-Berührungsfläche 48 px, typisch 56–64 px.

## Komponenten
Kachel (Welt), Spielkarte mit Stufenpunkten 1–5, Aufgabenleiste (Zurück · Titel/Stufe · Fortschrittspunkte), Aufgabenzeile mit großem Lautsprecher, Antwortkarten, Fußleiste (Hilfe · Pause · Überspringen), Rückmeldekarte mit Begleitfigur „Lumi“ (Eule, statisch).

## Bewegung
Nur kurze Rückmeldungen (sanftes Wackeln bei falsch, 0,4 s), Atemkreis bei „Blume & Kerze“. Alles aus bei „Animationen reduzieren“ oder `prefers-reduced-motion`.

## Illustrationen
Flache, eigene SVGs, dunkle Kontur, eindeutig erkennbar. Regel: Ein Bild darf nicht mit einem anderen Wort verwechselbar sein (Prüfliste in `PROJECT_STATUS.md`).
