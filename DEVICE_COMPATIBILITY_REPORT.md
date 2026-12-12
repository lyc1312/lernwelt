# Geräte- und Browser-Kompatibilität

## Durchgeführt (nur Emulation in Chromium – keine echten Geräte!)
Automatischer Durchlauf aller 36 Spiele (Stufen 1/3/5, 103 Screenshots) mit Touch-Emulation, ohne JavaScript-Fehler, ohne horizontales Scrollen:
| Viewport | Ergebnis |
|---|---|
| 320 × 568 | ok; 3×3-Matrizen und große Suchgitter erfordern leichtes Scrollen im Aufgabenbereich |
| 375 × 667 | ok |
| 390 × 844 | ok (einige 3×3-Matrizen scrollen leicht) |
| 844 × 390 (Handy quer) | ok, eigenes Querformat-Layout |
| 820 × 1180 (iPad hoch) | ok |
| 1366 × 768 | ok |

**Nicht** durchgeführt: Firefox, WebKit/Safari (Playwright-Browser in dieser Umgebung nicht installiert), echte Geräte.

## Checkliste für echte Geräte (bitte abhaken)
Für jedes Gerät: Windows-PC · Android-Handy · Android-Tablet · iPhone · iPad · Mac
- [ ] Seite lädt, „Lernen starten“ aktiviert Sprache
- [ ] Deutsche Stimme vorhanden (Elternbereich → Einstellungen → Stimme testen)
- [ ] Aufgabe wechseln während gesprochen wird → alte Anweisung stoppt
- [ ] Bildschirm sperren → Ton stoppt; zurück → nichts spielt von selbst
- [ ] Hoch-/Querformat drehen, keine abgeschnittenen Knöpfe
- [ ] Nachfahren mit Finger/Stift flüssig, Seite verschiebt/zoomt nicht
- [ ] Pfeil-Programm, Leuchtfelder, Stopp & Los bedienbar
- [ ] „Zum Home-Bildschirm hinzufügen“ / Installieren; danach im Flugmodus starten
- [ ] Datensicherung herunterladen und wieder einspielen
- [ ] Arbeitsblatt drucken bzw. als PDF speichern

Hinweise: iOS installiert PWAs über „Teilen → Zum Home-Bildschirm“. Firefox am Desktop installiert keine PWAs, die Website funktioniert dort trotzdem.
