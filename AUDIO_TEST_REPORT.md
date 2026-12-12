# Audio-Testbericht

## Automatisiert (Vitest, `tests/audio.test.ts`) – bestanden
| Prüfung | Ergebnis |
|---|---|
| de-AT wird vor de-DE gewählt; ohne deutsche Stimme keine Wiedergabe | ✅ |
| Englische Stimme wird nie für deutschen Text benutzt | ✅ |
| Neue Anweisung bricht alte ab; verspätetes `onend` der alten wird ignoriert | ✅ |
| `stop()` beendet Sprache, Status wieder „frei“ | ✅ |
| Sicherheits-Timeout, wenn Engine nie `onend` meldet | ✅ |
| Töne ohne freigegebenen AudioContext → „blockiert“-Status | ✅ |
| Hörübungen: abgespielte Reihenfolge = erwartete Lösung (Generator-Tests) | ✅ |

## Manuell – noch ausstehend
- [ ] Jede Aufgabenstellung auf iPad (Safari), iPhone, Android (Chrome, Samsung Internet), Windows (Edge/Chrome), Mac (Safari) anhören.
- [ ] Wiederholen per Lautsprecher, schnelles Mehrfachtippen, Aufgabenwechsel während Sprache, Bildschirmsperre, Tab-Wechsel, Rückkehr.
- [ ] Lautstärkeregler auf Mobilgeräten.
- [ ] Aussprache: Zahlen, Umlaute (Äpfel, Löffel, Zahnbürste), zusammengesetzte Wörter (Hundehütte, Regenschirm).
- [ ] Offline-Wiedergabe (Sprachsynthese ist lokal, wenn die Gerätestimme lokal ist).

**Nicht** geprüft: phonetische Korrektheit der Gerätestimmen. Automatische Tests können das nicht feststellen.
