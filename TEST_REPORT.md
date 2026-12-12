# Testbericht

`npm test` → **200 Tests, alle bestanden** (Vitest 2, jsdom), Stand 12.12.2026.

| Datei | Inhalt |
|---|---|
| `tests/generators.test.ts` | jedes der 36 Spiele auf jeder Stufe mit 150 reproduzierbaren Seeds (≈ 25 800 Aufgaben); Rechenlösungen, Mengen, Zahlenreihen, Mengenvergleich (je 300–1500 Varianten); Matrizen (lateinische Quadrate), Muster, „Was passt nicht“ (genau ein trennendes Merkmal), mentale Rotation (Chiralität), Zahlen-Detektiv (eindeutig), Pfeil-Programm (lösbar), Bildbibliothek (Silben = Trennung) |
| `tests/adaptive.test.ts` | keine Änderung nach Einzelantwort, Stufenwechsel um max. 1, Überspringen neutral, Abschaltbarkeit, Grenzen 1–5 |
| `tests/audio.test.ts` | siehe `AUDIO_TEST_REPORT.md` |
| `tests/store.test.ts` | beschädigte Daten abgelehnt, Defaults, Export/Import, keine Diagnosefelder |

Gefundene und behobene Fehler durch Tests: doppelte Antwortoptionen bei „Was passt nicht?“ (Stufen 3–5).

Zusätzlich: automatischer UI-Durchlauf aller Spiele (Playwright/Chromium, 103 Screens, 0 Konsolenfehler) – siehe `DEVICE_COMPATIBILITY_REPORT.md`. Danach behoben: abgeschnittene Matrizen oben, Schattenbilder Haus/Hundehütte zu ähnlich, Rechen-Gruppen ohne Teller.

Offen: End-to-End-Tests als dauerhafte Playwright-Suite im Repo (inkl. Firefox/WebKit), Tests für Druck und Offline.
