// Baut Übersichtsbilder ("Kontaktbögen") aus den Screenshots der End-to-End-Prüfung,
// damit man alle Bildschirme schnell selbst ansehen kann.
// Ergebnis: test-results/screens/_uebersicht/<Projekt>-<Nr>.png (je 24 Screenshots pro Bild).
import { chromium } from '@playwright/test';
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = resolve('test-results', 'screens');
const outDir = join(root, '_uebersicht');
if (!existsSync(root)) { console.log('Keine Screenshots gefunden.'); process.exit(0); }
rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

const PER_SHEET = 24;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1800, height: 1000 } });
let sheets = 0;
for (const project of readdirSync(root).filter((d) => d !== '_uebersicht').sort()) {
  const files = readdirSync(join(root, project)).filter((f) => f.endsWith('.png')).sort();
  for (let s = 0; s * PER_SHEET < files.length; s++) {
    const chunk = files.slice(s * PER_SHEET, (s + 1) * PER_SHEET);
    const html = `<!doctype html><meta charset="utf-8"><style>
      body{margin:8px;font:12px system-ui;background:#ddd} h1{font-size:16px;margin:4px}
      .g{display:grid;grid-template-columns:repeat(6,1fr);gap:8px}
      figure{margin:0;background:#fff;padding:4px} img{width:100%;display:block;border:1px solid #999}
      figcaption{word-break:break-all;margin-top:2px}</style>
      <h1>${project} – Bild ${s + 1}</h1><div class="g">${chunk.map((f) => `<figure><img src="${pathToFileURL(join(root, project, f)).href}"><figcaption>${f}</figcaption></figure>`).join('')}</div>`;
    const file = join(outDir, `_tmp.html`);
    writeFileSync(file, html);
    await page.goto(pathToFileURL(file).href);
    await page.waitForLoadState('load');
    await page.screenshot({ path: join(outDir, `${project}-${String(s + 1).padStart(2, '0')}.png`), fullPage: true });
    sheets++;
  }
}
rmSync(join(outDir, '_tmp.html'), { force: true });
await browser.close();
console.log(`${sheets} Übersichtsbilder in ${outDir}`);
