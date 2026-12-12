# Anleitung: So geht es mit Claude Code weiter

Diese Anleitung ist für dich als Mutter – ohne Programmierkenntnisse. Du machst die Schritte 1–4 **einmal**, danach nur noch Schritt 5 für jede neue Etappe.

## 1. Programme installieren (einmalig)
1. **Claude Desktop-App** installieren (claude.ai/download) und anmelden. Für den Bereich „Code“ braucht es ein bezahltes Abo (Pro, Max, Team oder Enterprise).
2. **Node.js** (Version „LTS“) von nodejs.org installieren – damit kann die App gebaut und getestet werden.
3. Nur unter **Windows**: zusätzlich **Git for Windows** (git-scm.com) installieren und die Claude-App danach neu starten.

## 2. Projekt ablegen (einmalig)
1. Die Datei `lernwelt.zip` herunterladen.
2. Entpacken, zum Beispiel nach `Dokumente/lernwelt`.
3. Im Ordner `lernwelt` einen Unterordner **`privat`** anlegen und deinen Masterprompt dort als `MASTERPROMPT.md` speichern.
   (Der Ordner `privat` wird nie veröffentlicht – dort darf der Name deiner Tochter und der Befund stehen.)

## 3. Claude Code öffnen
1. Claude Desktop-App öffnen → oben auf **Code** klicken.
2. **Local** auswählen → **Select folder** → den Ordner `lernwelt` wählen.

## 4. Erster Start (einmalig) – diesen Text hineinkopieren
```
Lies CLAUDE.md, PROJECT_STATUS.md, DEVELOPMENT_PLAN.md und privat/MASTERPROMPT.md.
Führe dann "npm install", "npm test" und "npm run build" aus und sag mir auf Deutsch,
ob alles funktioniert. Starte danach die App mit "npm run dev" in der Vorschau,
damit ich sie ansehen kann. Noch nichts Neues programmieren.
```

## 5. Jede weitere Etappe – diesen Text hineinkopieren
```
Lies CLAUDE.md und PROJECT_STATUS.md. Setze die nächste offene Etappe aus
DEVELOPMENT_PLAN.md um (nur diese eine Etappe). Halte dich an alle Regeln in
CLAUDE.md und privat/MASTERPROMPT.md. Schreibe für alles Neue Tests, führe
"npm test" und "npm run build" aus, behebe Fehler, mache einen Git-Commit und
aktualisiere PROJECT_STATUS.md. Erkläre mir am Ende auf Deutsch in 5 Sätzen,
was neu ist und was ich ausprobieren soll.
```
Tipp: Eine Etappe pro Sitzung. Lieber öfter kurz als einmal riesig – so bleibt die Qualität hoch.

## 6. App am Handy/Tablet ausprobieren
Sag in Claude Code: *„Starte die App so, dass ich sie im gleichen WLAN am iPad öffnen kann, und nenne mir die Adresse.“*

## 7. Veröffentlichen (erst wenn du willst)
Sag: *„Bereite die Veröffentlichung über GitHub Pages vor und erkläre mir jeden Schritt.“* – siehe auch `DEPLOYMENT.md`. Ohne deine Zustimmung wird nichts veröffentlicht.

## Was Menschen übernehmen müssen (nicht Claude)
- Laut-, Anlaut- und Reimaufnahmen: von einer Logopädin oder deutlich sprechenden Person aufnehmen und fachlich prüfen lassen (siehe `AUDIO_MANIFEST.json`).
- Fachliche Durchsicht der Sprachaufgaben (Logopädie) und Gefühlsaufgaben (Pädagogik/Psychologie) – Liste in `PROJECT_STATUS.md`.
- Ausprobieren auf euren echten Geräten (Checkliste in `DEVICE_COMPATIBILITY_REPORT.md`).
