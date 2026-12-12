# Barrierefreiheit (Ziel: WCAG 2.2 AA, wo sinnvoll)

Umgesetzt: Berührungsflächen ≥ 48 px (meist 56–64 px); Kontraste Text ≥ 4,5:1; richtige Antworten mit Rahmen + Farbe (nicht nur Farbe); vollständig per Tastatur bedienbar (echte Buttons, sichtbarer Fokus); `aria-label` für Bildantworten (Wortbezeichnung) und Bedienelemente; Live-Regionen für Fortschritt/Rückmeldungen; reduzierbare Animationen (Einstellung + `prefers-reduced-motion`); keine Pflicht-Zeitlimits (Ausnahme: Stopp & Los, großzügig, ohne Wertung); getrennte Lautstärken; Alternativen zu Sprache (Antippen, Zeigen, Ordnen); keine Hover-Funktionen; Drag-and-drop wird derzeit nicht verwendet (alle Zuordnungen per Antippen).

Gemessen: Lighthouse Accessibility 100 (Startseite). Offen: axe-Tests aller Aufgabenseiten, Screenreader-Test (VoiceOver/TalkBack), Farbsehschwäche-Prüfung der Farbmuster (Formen tragen meist zusätzlich die Information, reine Farbmuster in Stufe 1 der „Muster“ kombinieren Farbe und Form).
