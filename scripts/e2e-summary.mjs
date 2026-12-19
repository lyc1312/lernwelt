// Kurze Zusammenfassung der End-to-End-Ergebnisse (test-results/e2e-results.json):
// zählt Probleme nach Art und listet betroffene Spiele/Größen. Nur zur Auswertung.
import { readFileSync } from 'node:fs';

const r = JSON.parse(readFileSync('test-results/e2e-results.json', 'utf8'));
const strip = (s) => s.replace(/\x1b\[[0-9;]*m/g, '');
const lines = [];
let passed = 0, failed = 0;
const walk = (s) => {
  (s.suites ?? []).forEach(walk);
  for (const sp of s.specs ?? []) for (const t of sp.tests) for (const res of t.results) {
    if (res.status === 'passed') { passed++; continue; }
    failed++;
    for (const e of res.errors ?? []) {
      const msg = strip(e.message ?? '');
      const items = msg.split('\n').filter((l) => l.startsWith('+   "')).map((l) => l.slice(5, -2));
      if (items.length) items.forEach((i) => lines.push(`[${t.projectName}] ${i}`));
      else lines.push(`[${t.projectName}] ${sp.title}: ${msg.split('\n').slice(0, 3).join(' ')}`);
    }
  }
};
r.suites.forEach(walk);
console.log(`Tests bestanden: ${passed}, fehlgeschlagen: ${failed}`);
const filter = process.argv[2];
for (const l of lines) if (!filter || l.includes(filter)) console.log(l);
