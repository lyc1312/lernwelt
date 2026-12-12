# Performance-Bericht

## Gemessen (12.12.2026)
Testbedingungen: Produktions-Build (`vite preview`), Lighthouse 12, Mobil-Profil (simulierte Drosselung), Headless Chrome in einer Linux-Cloud-Umgebung. **Gemessen wurde nur die Startseite.**

| Wert | Ergebnis | Ziel |
|---|---|---|
| Performance-Score | 99 | ≥ 90 |
| Accessibility-Score | 100 | ≥ 95 |
| Best Practices | 100 | – |
| First Contentful Paint | 1,4 s | – |
| Largest Contentful Paint | 1,6 s | ≤ 2,5 s |
| Total Blocking Time | 0 ms | – |
| Cumulative Layout Shift | 0 | ≤ 0,1 |

Bundle: JS 278 KB (≈ 92 KB gzip), CSS 19 KB (≈ 5 KB gzip), keine Bilder-/Audiodateien (alles SVG bzw. erzeugt).

## Umgesetzte Maßnahmen
SVG statt Bitmaps; keine externen Schriften/Bibliotheken; `memo` für Visual-Renderer; Speicherung entprellt (400 ms) und nie während einer Interaktion; Zeichnen mit Canvas + `getCoalescedEvents`, ohne React-Re-Render pro Bewegung; Timer-Abläufe mit Abbruch beim Verlassen (keine Lecks); Audio-Knoten werden getrennt.

## Nicht gemessen (offen)
INP auf echten Geräten, Speicherverbrauch über lange Sitzungen, Zeichnen auf günstigem Android-Tablet, Lighthouse für Aufgabenseiten. Code-Splitting pro Welt erst nötig, wenn das Bundle deutlich wächst.
