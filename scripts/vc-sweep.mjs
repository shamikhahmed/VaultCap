#!/usr/bin/env node
/** Quick navigation sweep — console + layout errors per theme. */
import { chromium } from 'playwright';

const theme = process.argv[2] || 'dark';
const BASE = `http://127.0.0.1:${process.env.VAULTCAP_PORT || '8765'}`;
const PAGES = ['dashboard', 'banks', 'cards', 'documents', 'investments', 'assets', 'settings', 'help'];
const PIN = '123456';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e.message || e)));

await page.goto(`${BASE}/?demo=1`);
await page.waitForFunction(() => window.__APP_READY__, null, { timeout: 45000 }).catch(() => {});
await page.evaluate((t) => { if (typeof ThemeEngine !== 'undefined') ThemeEngine.apply(t); }, theme === 'light' ? 'light' : 'dark');

const lock = await page.locator('#pgLock').isVisible().catch(() => false);
if (lock) {
  for (const d of PIN) await page.locator(`#pgLock button.key[data-act="PIN.in('${d}')"]`).click();
  await page.waitForFunction(() => document.getElementById('app')?.style.display === 'flex', null, { timeout: 15000 }).catch(() => {});
}

for (const pg of PAGES) {
  await page.evaluate((p) => { try { R.goto(p); } catch (e) {} }, pg);
  await page.waitForTimeout(350);
  const bad = await page.evaluate(() => {
    const t = document.body.innerText || '';
    return (/\bNaN\b|undefined|£0\.0K/.test(t)) ? 'bad-copy' : null;
  });
  if (bad) errors.push(`${pg}:${bad}`);
}

await browser.close();
console.log(JSON.stringify({ theme, errors }));
if (errors.length) process.exit(1);