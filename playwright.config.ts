import { defineConfig, firefox, type Project } from '@playwright/test';
import { spawnSync } from 'node:child_process';

/**
 * End-to-End-Prüfung (siehe CLAUDE.md „Immer prüfen“).
 * Jede Kombination aus Browser × Bildschirmgröße ist ein eigenes Projekt.
 * Läuft gegen den fertigen Build (`npm run build` vorher – `npm run check` erledigt das).
 */

/**
 * Firefox lässt sich auf manchen Windows-Vorabversionen nicht starten (Fehler „Side-by-Side-Konfiguration
 * ungültig“, ein Problem von Windows, nicht der App). Dann wird Firefox übersprungen – mit deutlicher Warnung.
 * Auf allen anderen Geräten läuft die Firefox-Prüfung ganz normal mit.
 */
function firefoxStarts(): boolean {
  if (process.platform !== 'win32') return true;
  const r = spawnSync(firefox.executablePath(), ['-headless', '--version'], { timeout: 20_000, encoding: 'utf8' });
  return !r.error && r.status === 0;
}
const skipFirefox = !firefoxStarts();
if (skipFirefox && !process.env.E2E_QUIET) {
  console.warn('\n⚠⚠⚠ FIREFOX WIRD ÜBERSPRUNGEN: Firefox startet auf diesem Gerät nicht (Windows-Fehler „Side-by-Side-Konfiguration“).');
  console.warn('    Geprüft werden nur Chromium und WebKit. Die Firefox-Prüfung muss auf einem anderen Gerät nachgeholt werden.\n');
  process.env.E2E_QUIET = '1'; // worker processes load this file again – warn only once
}

const BROWSERS = (['chromium', 'firefox', 'webkit'] as const).filter((b) => !(b === 'firefox' && skipFirefox));
const SIZES = [
  { w: 375, h: 667 }, // kleines Handy hochkant
  { w: 390, h: 844 }, // Handy hochkant
  { w: 844, h: 390 }, // Handy quer
  { w: 820, h: 1180 }, // Tablet hochkant
  { w: 1366, h: 768 }, // Laptop
];

const projects: Project[] = BROWSERS.flatMap((browserName) =>
  SIZES.map(({ w, h }) => ({
    name: `${browserName}-${w}x${h}`,
    use: { browserName, viewport: { width: w, height: h } },
  })),
);

export default defineConfig({
  testDir: './tests/e2e',
  outputDir: './test-results/artifacts',
  timeout: 240_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  retries: 0,
  reporter: [['list'], ['json', { outputFile: 'test-results/e2e-results.json' }]],
  use: {
    baseURL: 'http://localhost:4173',
    serviceWorkers: 'block', // jede Prüfung startet ohne Offline-Cache
    locale: 'de-AT',
    reducedMotion: 'reduce',
    trace: 'off',
  },
  projects,
  webServer: {
    command: 'npx vite preview --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
