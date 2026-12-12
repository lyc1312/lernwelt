# Aufgabenschema

Definiert in `src/core/types.ts`. Eine **Activity** (Spiel) erzeugt pro Stufe beliebig viele **Tasks** über `generate(level, rng)`. Der Zufall ist reproduzierbar (`makeRng(seed)`), dadurch prüfen die Tests tausende Varianten.

## Activity
| Feld | Bedeutung |
|---|---|
| `id` | eindeutige ID, z. B. `zahlen.zaehlen` |
| `world` | Lernwelt |
| `title` | Name für Kinder |
| `dimension` | Förderdimension (beschreibend) |
| `goal` | Lernziel |
| `icon` | Visual für die Kachel |
| `levels` | verfügbare Stufen 1–5 |
| `generate` | erzeugt eine Aufgabe |
| `reviewNote` | was fachlich zu prüfen ist |
| `ttsSensitive` | nutzt Sprachsynthese für sprachlich sensible Inhalte |

## Task (gemeinsame Felder)
`prompt` (gesprochene + angezeigte Aufgabenstellung), `promptText` (kürzere Anzeige), `explain` (Lösungserklärung, letzte Hilfestufe), `parentNote` (Hinweis für Eltern).

## Formate (`kind`)
| kind | Felder | Lösung/Bewertung |
|---|---|---|
| `choice` | `stimulus`, `options[]`, `correct[]`, `multi`, `anyOf`, `audio`, `waitForAudio`, `optionLabels` | einfach: genau 1 richtig; `multi`: alle finden; `anyOf`: jede passende Antwort zählt (offene Aufgabe) |
| `open` | `stimulus`, `scaffolds[]`, `model` | keine automatische Bewertung; Kind/Eltern bestätigen |
| `sequence` | `grid`, `sequence[]`, `backwards` | Reihenfolge exakt |
| `picmemory` | `sequence[]`, `pool[]` | Reihenfolge exakt |
| `audiospan` | `digits[]` | Reihenfolge exakt |
| `gonogo` | `trials[]`, `showMs`, Regelbilder | Anteil richtiger Reaktionen, keine Reaktionszeiten |
| `trace` | `path` oder `glyph` | Abdeckung der Linie (≥50 % nötig, ≥80 % selbstständig) |
| `arrows` | `size`, `start`, `goal`, `walls`, `optimal` | Ziel erreicht |

## Ergebnis (`Outcome`)
`independent` (selbstständig) · `helped` (mit Hilfe/zweiter Versuch) · `notyet` (Lösung gezeigt) · `skipped` (neutral).

## Visuals
`pic`, `group`, `shape`, `dots`, `tens`, `num`, `text`, `row`, `matrix`, `poly`, `scene`, `face`, `place`, `claps`, `tone` – gerendert in `src/art/Visual.tsx`.

## Validierungsregeln (Tests)
Prompt ohne `undefined/NaN`; ≥2 Optionen; Einzellösung eindeutig; keine doppelten Optionen (außer Such-/„Eins ist anders“-Gitter); Rechenergebnisse nachgerechnet; Zahlenreihen konstant; Matrizen: lateinische Quadrate; Muster: ≥2 volle Perioden sichtbar; „Was passt nicht“: genau ein Merkmal trennt genau ein Bild; Rotation: Formen chiral, Ablenker nie Drehungen; Zahlen-Detektiv: genau eine Option erfüllt alle Hinweise; Pfeil-Programm: Lösung existiert (BFS).
