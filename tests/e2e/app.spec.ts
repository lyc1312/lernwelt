import { expect, test, type Page, type TestInfo } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Öffnet jede Welt und jedes Spiel auf Stufe 1, 3 und 5 (bzw. der nächsten vorhandenen Stufe)
 * und prüft: keine Konsolenfehler, kein waagrechtes Scrollen, keine abgeschnittenen,
 * zu kleinen oder überlappenden Knöpfe, Fußleiste sichtbar. Von jedem Bildschirm wird ein
 * Screenshot gespeichert (test-results/screens/<Projekt>/), damit man ihn ansehen kann.
 */

const WORLD_TITLES = ['Zahlenwelt', 'Sprachwelt', 'Buchstabenwelt', 'Logikwelt', 'Gedächtniswelt', 'Konzentrationswelt', 'Bilderwelt', 'Geräuschewelt', 'Schreibwerkstatt', 'Gefühlswelt', 'Rätselwelt'];
const TARGET_LEVELS = [1, 3, 5];
const MIN_TAP = 44; // px – Mindestgröße für Kinderfinger

function screensDir(info: TestInfo) {
  const dir = join('test-results', 'screens', info.project.name);
  mkdirSync(dir, { recursive: true });
  return dir;
}
const safe = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Collects console errors and uncaught exceptions for the whole page lifetime. */
function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  return errors;
}

/** Layout checks inside the page. Returns a list of human-readable problems. */
async function layoutProblems(page: Page, where: string, opts: { taskScreen: boolean }): Promise<string[]> {
  const problems = await page.evaluate(({ MIN_TAP, taskScreen }) => {
    const out: string[] = [];
    const vw = window.innerWidth, vh = window.innerHeight;
    const doc = document.documentElement;
    if (doc.scrollWidth > vw + 1) out.push(`waagrechtes Scrollen: Seite ${doc.scrollWidth}px breit bei ${vw}px Fenster`);

    const label = (el: Element) => (el.getAttribute('aria-label') || (el as HTMLElement).innerText || el.className || el.tagName).toString().trim().replace(/\s+/g, ' ').slice(0, 40);
    const visible = (el: Element) => {
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) return false;
      const closed = el.closest('details:not([open])');
      if (closed && !el.closest('summary')) return false; // content of a closed <details> is not shown
      const cs = getComputedStyle(el);
      return cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) > 0.05;
    };
    const buttons = [...document.querySelectorAll('button')].filter(visible) as HTMLElement[];

    for (const b of buttons) {
      const r = b.getBoundingClientRect();
      const name = label(b);
      if (r.left < -1 || r.right > vw + 1) out.push(`Knopf „${name}“ ragt seitlich aus dem Bildschirm (${Math.round(r.left)}–${Math.round(r.right)} von ${vw})`);
      if (Math.min(r.width, r.height) < MIN_TAP && !b.closest('details:not([open])')) out.push(`Knopf „${name}“ zu klein (${Math.round(r.width)}×${Math.round(r.height)}px)`);
      if (b.scrollWidth > b.clientWidth + 2) out.push(`Text im Knopf „${name}“ abgeschnitten (${b.scrollWidth} > ${b.clientWidth})`);
      // clipped by an ancestor that cannot be scrolled in that direction
      for (let p = b.parentElement; p && p !== document.body; p = p.parentElement) {
        const cs = getComputedStyle(p);
        const clipX = cs.overflowX !== 'visible', clipY = cs.overflowY !== 'visible';
        if (!clipX && !clipY) continue;
        const pr = p.getBoundingClientRect();
        const scrollX = /(auto|scroll)/.test(cs.overflowX) && p.scrollWidth > p.clientWidth;
        const scrollY = /(auto|scroll)/.test(cs.overflowY) && p.scrollHeight > p.clientHeight;
        if (clipX && !scrollX && (r.left < pr.left - 1 || r.right > pr.right + 1)) out.push(`Knopf „${name}“ seitlich abgeschnitten`);
        if (clipY && !scrollY && (r.top < pr.top - 1 || r.bottom > pr.bottom + 1)) out.push(`Knopf „${name}“ oben/unten abgeschnitten`);
        break;
      }
    }
    // Pictures, answer cards, feedback: content must fit inside its box (nothing spills over or is cut).
    for (const box of [...document.querySelectorAll('.stimulus, .option, .slot, .rule-card, .vis-cell')].filter(visible) as HTMLElement[]) {
      const br = box.getBoundingClientRect();
      for (const c of [...box.querySelectorAll(box.classList.contains('stimulus') ? '.vis-text, .vis-num, .q, .vis-cell' : '.vis-text, .vis-num, .q')] as HTMLElement[]) {
        const cr = c.getBoundingClientRect();
        if (cr.left < br.left - 2 || cr.right > br.right + 2 || cr.top < br.top - 2 || cr.bottom > br.bottom + 2) {
          out.push(`Inhalt „${(c.innerText || '').slice(0, 20)}“ ragt aus seinem Feld (${box.className.split(' ')[0]})`);
        }
      }
    }
    // Bilder in Tellern/Zellen dürfen nicht auf Punktgröße schrumpfen (Kind muss zählen können).
    for (const cell of [...document.querySelectorAll('.vis-cell')].filter(visible) as HTMLElement[]) {
      const svg = cell.querySelector(':scope > .vis-svg');
      if (!svg) continue;
      const cr = cell.getBoundingClientRect(), sr = svg.getBoundingClientRect();
      if (Math.min(sr.width, sr.height) < Math.min(cr.width, cr.height) * 0.5) {
        out.push(`Bild in Zelle viel zu klein (${Math.round(sr.width)}px in ${Math.round(cr.width)}px)`);
      }
    }
    /** Part of the element that is really visible (clipped by scroll/overflow containers). */
    const visRect = (el: Element) => {
      const r = el.getBoundingClientRect();
      let { left, top, right, bottom } = r;
      for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
        const cs = getComputedStyle(p);
        if (cs.overflowX === 'visible' && cs.overflowY === 'visible') continue;
        const pr = p.getBoundingClientRect();
        left = Math.max(left, pr.left); right = Math.min(right, pr.right);
        top = Math.max(top, pr.top); bottom = Math.min(bottom, pr.bottom);
      }
      return { left, top, right, bottom, full: right - left >= r.width - 1 && bottom - top >= r.height - 1 };
    };
    // On the task screen everything needed to answer must be visible without scrolling.
    if (taskScreen) {
      for (const b of buttons) {
        if (!b.closest('.task-area') || b.closest('details')) continue;
        if (!visRect(b).full) out.push(`Knopf „${label(b)}“ nur durch Scrollen erreichbar`);
      }
    }
    // overlapping buttons (ignoring nested ones), using the visible parts only
    for (let i = 0; i < buttons.length; i++) for (let j = i + 1; j < buttons.length; j++) {
      const a = buttons[i], b = buttons[j];
      if (a.contains(b) || b.contains(a)) continue;
      const ra = visRect(a), rb = visRect(b);
      const w = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left);
      const h = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
      if (w > 2 && h > 2) out.push(`Knöpfe überlappen: „${label(a)}“ und „${label(b)}“ (${Math.round(w)}×${Math.round(h)}px)`);
    }
    if (taskScreen) {
      const foot = document.querySelector('.task-foot');
      if (!foot || !visible(foot)) out.push('Fußleiste fehlt');
      else {
        const fr = foot.getBoundingClientRect();
        if (fr.top < 0 || fr.bottom > vh + 1) out.push(`Fußleiste nicht vollständig sichtbar (${Math.round(fr.top)}–${Math.round(fr.bottom)} bei Höhe ${vh})`);
        const fb = [...foot.querySelectorAll('button')];
        if (fb.length !== 3 || fb.some((x) => !visible(x))) out.push('Fußleiste: nicht alle drei Knöpfe sichtbar');
      }
      const area = document.querySelector('.task-area') as HTMLElement | null;
      if (!area || area.getBoundingClientRect().height < 80) out.push(`Aufgabenbereich zu klein (${Math.round(area?.getBoundingClientRect().height ?? 0)}px)`);
    }
    return out;
  }, { MIN_TAP, taskScreen: opts.taskScreen });
  return [...new Set(problems)].map((p) => `${where}: ${p}`);
}

async function startApp(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Lernen starten' }).click();
  await expect(page.locator('.world-grid')).toBeVisible();
}

/** Nearest available levels for 1, 3, 5 (without duplicates). */
function levelsToTest(enabled: number[]) {
  const out = new Set<number>();
  for (const t of TARGET_LEVELS) out.add(enabled.reduce((best, l) => (Math.abs(l - t) < Math.abs(best - t) ? l : best), enabled[0]));
  return [...out].sort();
}

test('Startseite, Elternbereich-Sperre und Bewegungspause', async ({ page }, info) => {
  const errors = watchErrors(page);
  const dir = screensDir(info);
  const problems: string[] = [];
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Lernen starten' })).toBeEnabled();
  problems.push(...(await layoutProblems(page, 'Start', { taskScreen: false })));
  await page.screenshot({ path: join(dir, '00-start.png') });
  await page.getByRole('button', { name: 'Lernen starten' }).click();
  await expect(page.locator('.world-grid')).toBeVisible();
  problems.push(...(await layoutProblems(page, 'Startseite', { taskScreen: false })));
  await page.screenshot({ path: join(dir, '01-home.png'), fullPage: true });
  await page.getByRole('button', { name: 'Bewegungspause' }).click();
  await expect(page.locator('.ex-grid')).toBeVisible();
  problems.push(...(await layoutProblems(page, 'Bewegungspause', { taskScreen: false })));
  await page.screenshot({ path: join(dir, '02-pause.png'), fullPage: true });
  await page.getByRole('button', { name: 'Zurück' }).click();
  await page.getByRole('button', { name: 'Elternbereich' }).click();
  await expect(page.getByText('Bitte lösen')).toBeVisible();
  problems.push(...(await layoutProblems(page, 'Elternbereich-Sperre', { taskScreen: false })));
  await page.screenshot({ path: join(dir, '03-gate.png') });
  expect(errors, 'Konsolenfehler').toEqual([]);
  expect(problems).toEqual([]);
});

for (const [wi, world] of WORLD_TITLES.entries()) {
  test(`${world}: jedes Spiel auf Stufe 1, 3, 5`, async ({ page }, info) => {
    const errors = watchErrors(page);
    const dir = screensDir(info);
    const problems: string[] = [];
    await startApp(page);
    await page.locator('.world-tile', { hasText: world }).click();
    await expect(page.locator('.act-list')).toBeVisible();
    // Der gesprochene Weltname darf nie "Knobel…" enthalten – sichtbar sowieso nicht.
    await expect(page.locator('body')).not.toContainText(/knobel/i);
    problems.push(...(await layoutProblems(page, `${world} (Übersicht)`, { taskScreen: false })));
    await page.screenshot({ path: join(dir, `${String(wi + 1).padStart(2, '0')}-${safe(world)}-00-uebersicht.png`), fullPage: true });

    const cards = page.locator('.act-card');
    const n = await cards.count();
    expect(n, 'Spiele in der Welt').toBeGreaterThan(0);
    for (let i = 0; i < n; i++) {
      const card = cards.nth(i);
      const title = (await card.locator('.act-text b').innerText()).trim();
      const enabled: number[] = [];
      for (let l = 1; l <= 5; l++) if (await card.locator('.ldot').nth(l - 1).isEnabled()) enabled.push(l);
      for (const level of levelsToTest(enabled)) {
        const where = `${world} › ${title} › Stufe ${level}`;
        await card.locator('.ldot').nth(level - 1).click();
        await card.locator('.act-main').click();
        await expect(page.locator('.task-screen')).toBeVisible();
        await expect(page.locator('.level-pill')).toContainText(`Stufe ${level}`);
        await expect(page.locator('.task-area > *').first()).toBeVisible();
        await page.waitForTimeout(150); // layout settles (fonts, ResizeObserver)
        await expect(page.locator('body')).not.toContainText(/knobel/i);
        problems.push(...(await layoutProblems(page, where, { taskScreen: true })));
        await page.screenshot({ path: join(dir, `${String(wi + 1).padStart(2, '0')}-${safe(world)}-${String(i + 1).padStart(2, '0')}-${safe(title)}-L${level}.png`) });
        await page.locator('.task-bar .icon-btn').first().click(); // Zurück
        await expect(page.locator('.act-list')).toBeVisible();
      }
    }
    expect(errors, 'Konsolenfehler').toEqual([]);
    expect(problems, 'Layout-Probleme').toEqual([]);
  });
}

test('Buchstabenwelt: Lautsprecher auf Antwortkarten liest nur vor und zählt nicht als Antwort', async ({ page }) => {
  const errors = watchErrors(page);
  await startApp(page);
  await page.locator('.world-tile', { hasText: 'Buchstabenwelt' }).click();
  for (const game of ['Gleicher Buchstabe', 'Groß und klein']) {
    const card = page.locator('.act-card', { hasText: game });
    await card.locator('.act-main').click();
    await expect(page.locator('.task-screen')).toBeVisible();
    const options = page.locator('.options .option');
    const speakers = page.locator('.options .opt-speaker');
    const count = await options.count();
    expect(await speakers.count()).toBe(count);
    for (let i = 0; i < count; i++) {
      const box = await speakers.nth(i).boundingBox();
      expect(Math.min(box!.width, box!.height)).toBeGreaterThanOrEqual(48);
      await expect(speakers.nth(i)).toHaveAttribute('aria-label', /^(großes |kleines )?[A-ZÄÖÜ][a-z]* anhören$/);
      await speakers.nth(i).click();
    }
    await page.waitForTimeout(400);
    await expect(page.locator('.fb-card')).toHaveCount(0); // keine Rückmeldung → nicht als Antwort gewertet
    await expect(page.locator('.option.right')).toHaveCount(0);
    await page.locator('.task-bar .icon-btn').first().click();
    await expect(page.locator('.act-list')).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test('Schreibwerkstatt: genau nachfahren wird gelobt, Kritzeln nicht', async ({ page }) => {
  const errors = watchErrors(page);
  await startApp(page);
  await page.locator('.world-tile', { hasText: 'Schreibwerkstatt' }).click();
  const card = page.locator('.act-card', { hasText: 'Schwungübungen' });
  await card.locator('.ldot').nth(0).click();
  await card.locator('.act-main').click();
  const canvas = page.locator('.trace-canvas');
  await expect(canvas).toBeVisible();
  const box = (await canvas.boundingBox())!;
  const toScreen = ([x, y]: [number, number]) => [box.x + (x / 300) * box.width, box.y + (y / 200) * box.height] as const;
  const stroke = async (pts: [number, number][]) => {
    const [sx, sy] = toScreen(pts[0]);
    await page.mouse.move(sx, sy); await page.mouse.down();
    for (const p of pts.slice(1)) { const [x, y] = toScreen(p); await page.mouse.move(x, y, { steps: 2 }); }
    await page.mouse.up();
  };

  // 1) Kritzeln über die ganze Fläche → keine Lob-Karte
  const scribble: [number, number][] = [];
  for (let y = 10; y < 200; y += 15) scribble.push([10, y], [290, y + 7]);
  await stroke(scribble);
  await page.locator('.trace .btn.primary').click();
  await page.waitForTimeout(400);
  await expect(page.locator('.fb-card')).toHaveCount(0);

  // 2) Genau entlang der Vorlage → Lob
  await page.locator('.trace .btn.soft').click(); // Nochmal (leert die Fläche)
  const guide: [number, number][] = await page.evaluate(() => {
    const p = document.querySelector('.trace-guide path') as SVGPathElement;
    const len = p.getTotalLength();
    return Array.from({ length: 80 }, (_, i) => { const q = p.getPointAtLength((len * i) / 79); return [q.x, q.y] as [number, number]; });
  });
  await stroke(guide);
  await page.locator('.trace .btn.primary').click();
  await expect(page.locator('.fb-card')).toBeVisible();
  await expect(page.locator('.fb-card')).toContainText('Spur');
  expect(errors).toEqual([]);
});

test('Bewegungspause läuft von selbst weiter und lässt sich anhalten', async ({ page }) => {
  test.setTimeout(60_000);
  const errors = watchErrors(page);
  await startApp(page);
  await page.locator('.quick-btn.move').click();
  await page.locator('.tile', { hasText: 'Ausschütteln' }).click();
  const dots = page.locator('.break-dots span');
  await expect(dots.nth(0)).toHaveClass(/now/);
  await expect(dots.nth(1)).toHaveClass(/now/, { timeout: 10_000 }); // ohne Tippen weiter
  await page.getByRole('button', { name: /Anhalten/ }).click();
  await page.waitForTimeout(7_000);
  await expect(dots.nth(1)).toHaveClass(/now/); // angehalten → bleibt stehen
  await page.getByRole('button', { name: /Weiter/ }).click();
  await expect(dots.nth(2)).toHaveClass(/now/, { timeout: 12_000 });
  expect(errors).toEqual([]);
});
