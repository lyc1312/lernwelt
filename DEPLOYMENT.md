# Veröffentlichung über GitHub Pages (nur mit Zustimmung)

1. Auf github.com ein Repository anlegen (z. B. `lernwelt`, öffentlich oder privat mit Pages-Berechtigung).
2. Projekt hochladen (in Claude Code: „Lade das Projekt in mein GitHub-Repository hoch“). Der Ordner `privat/` wird durch `.gitignore` ausgeschlossen – vorher prüfen!
3. Repository → Settings → Pages → Source: **GitHub Actions**.
4. Actions → „Build, test & deploy to GitHub Pages“ → **Run workflow** (startet nur manuell).
5. Die Adresse erscheint im Workflow (z. B. `https://<name>.github.io/lernwelt/`). Die App nutzt relative Pfade (`base: './'`) und funktioniert daher in Unterordnern.

Updates: Bei jeder neuen Version die `VERSION` in `public/sw.js` erhöhen, damit Geräte die neue Version laden (Lernfortschritt bleibt erhalten).
