# Österreichisches Standarddeutsch

Die Lernwelt ist für Kinder in Österreich. **Alle Texte** – Aufgaben, Ansagen, Hilfen, Modellsätze,
Wortbibliothek, Anlaut-Hinweiswörter, Rückmeldungen, Arbeitsblätter, Bewegungspausen und Elternbereich –
sind in österreichischem Standarddeutsch geschrieben.

Wörter, die in Österreich gleich verwendet werden, bleiben unverändert (z. B. Apfel, Karotte, Hut, Kiste, Becher).

## So wird geprüft

Der Test `tests/austrian.test.ts` liest die linke Spalte der Tabelle unten und durchsucht damit
alle Texte im Ordner `src/` (Zeichenketten und Bildschirmtexte), alle erzeugten Aufgaben
(Aufgabenstellung, Hilfen, Modellsätze, Erklärungen) sowie `index.html` und das App-Manifest.

- Groß-/Kleinschreibung ist egal.
- Gefunden wird das Wort auch **innerhalb** eines längeren Wortes (z. B. „Schrank“ in „Kleiderschrank“).
- Mehrere Wörter in einer Zelle sind durch Komma getrennt. Ein „…“ am Ende bedeutet „und alle Formen“
  (z. B. „Knobel…“ findet „Knobelwelt“, „knobeln“).
- Einzige Ausnahme: die interne Kennung `knobeln` (z. B. `knobeln.pfeile`). Sie bleibt im Code,
  damit gespeicherter Lernfortschritt erhalten bleibt. Kinder und Eltern sehen sie nie.

Neue Wörter einfach als neue Zeile ergänzen – der Test übernimmt sie automatisch.

## Nicht verwenden → stattdessen

| nicht verwenden | stattdessen |
|---|---|
| Stuhl | Sessel |
| Treppe | Stiege |
| Schrank, Kleiderschrank | Kasten, Kleiderkasten |
| Junge, Jungs | Bub, Buben |
| Tüte | Sackerl |
| Mütze | Haube |
| Kartoffel | Erdapfel |
| Tomate | Paradeiser |
| Brötchen | Semmel |
| Sahne | Schlagobers |
| Quark | Topfen |
| Aprikose | Marille |
| Januar | Jänner |
| Pfannkuchen | Palatschinke |
| Mülleimer, Eimer | Mistkübel, Kübel |
| Hackfleisch | Faschiertes |
| Schornstein | Rauchfang |
| Grundschule | Volksschule |
| Klassenarbeit | Schularbeit |
| Kita | Kindergarten |
| Tschüss, Tschüs | Baba, Servus |
| gucken, guck | schauen, schau |
| Knobel… | Rätsel…, rätseln |
| Möhre, Mohrrübe | Karotte |
| Blumenkohl | Karfiol |
| Rosenkohl | Kohlsprossen |
| Rotkohl | Rotkraut |
| Meerrettich | Kren |
| Pflaume | Zwetschke |
| Johannisbeere | Ribisel |
| Aubergine | Melanzani |
| Pfifferling | Eierschwammerl |
| Frikadelle, Bulette | Fleischlaberl |
| Hähnchen | Hendl |
| Bonbon | Zuckerl |
| Plätzchen | Kekse |
| Hefe | Germ |
| lecker | gut, fein |
| Sonnabend | Samstag |
| Bürgersteig | Gehsteig |
| Pfütze | Lacke |
| Postbote | Briefträger |
| fegen | kehren |
| Schulranzen, Ranzen | Schultasche |
| Mäppchen | Federpennal |
| Metzger, Fleischer | Fleischhauer |
| Klempner | Installateur |
| Abitur | Matura |
