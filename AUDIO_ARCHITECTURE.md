# Audio-Architektur

Ein einziger `AudioManager` (`src/audio/AudioManager.ts`) für alles Hörbare.

## Ablauf
1. **Freigabe:** Der Knopf „Lernen starten“ ruft `unlock()` auf: AudioContext erzeugen/fortsetzen, eine stumme Äußerung an die Sprachsynthese (nötig für iOS Safari).
2. **Aufgabe erscheint:** `speak(prompt)`; bei Hörübungen danach `tones(...)`. Antworten werden bei Hörübungen erst nach vollständiger Wiedergabe aktiv.
3. **Jeder Aufruf stoppt zuerst alles** (`stop()`): `speechSynthesis.cancel()`, Oszillatoren ausblenden und stoppen, Timer löschen, **Token erhöhen**.
4. Ereignisse (`onend`, Timer) einer alten Wiedergabe werden über das Token verworfen → keine Überlappung, keine verspätete alte Anweisung.
5. **Seitenwechsel/Sperre:** `visibilitychange` (hidden) und `pagehide` stoppen alles. Kein automatisches Weiterspielen danach.
6. **Aufgabenwechsel/Unmount:** Cleanup in `TaskRunner` ruft `audio.stop()`.

## Sprachsynthese
- Stimmenwahl: nur `de-*`; Rangfolge de-AT > de-DE > andere de, lokale Stimmen bevorzugt; Auswahl im Elternbereich.
- Wartet auf `voiceschanged` (max. 1,2 s).
- **Keine deutsche Stimme → `unavailable`** (niemals englische Stimme).
- Sicherheits-Timeout: falls `onend` nie kommt, wird nach geschätzter Dauer + 4 s beendet (kein Hängen).
- Tempo 0,6–1,2, Lautstärke einstellbar. Kurze Sätze (Chrome bricht sehr lange Äußerungen ab).
- **Isolierte Laute (Phoneme) werden nie synthetisiert.** Buchstabenwelt spricht keine Laute.

## Töne (Web Audio API)
Sinus mit definierten Frequenzen und Dauern, 20 ms Ein-/30 ms Ausblendung (keine Klicks), Planung auf `ctx.currentTime` (nicht `setTimeout`), Knoten nach Ende getrennt. Rückmelde-Glockenton sehr leise und **vor** dem gesprochenen Lob, nie gleichzeitig.

## Lautstärken
Getrennt: Sprache, Töne (Hörübungen), Rückmeldetöne. Musik gibt es nicht.

## Fallbacks
Kein Speech-API / keine deutsche Stimme: Aufgabe wird angezeigt, Hinweis im Elternbereich (Stimme installieren, vorlesen). Aufnahme-Fallback vorbereitet über `AUDIO_MANIFEST.json` (Etappe 4).
