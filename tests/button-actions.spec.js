// @ts-check
const fs = require('fs');
const path = require('path');
const { test, expect } = require('@playwright/test');

/**
 * Buttons carry their action as text, and act-delegate.js reads a small subset of JavaScript.
 * Anything outside it only logs a warning, so the button looks fine and does nothing.
 * That is how Exit and the emergency lock were dead.
 */
test('no button uses an action the reader cannot understand', () => {
  const root = path.join(__dirname, '..');
  const files = ['index.html'];
  (function walk(dir) {
    for (const f of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
      if (f.isDirectory()) walk(path.join(dir, f.name));
      else if (f.name.endsWith('.js')) files.push(path.join(dir, f.name));
    }
  })('js');
  const bad = [];
  for (const f of files) {
    const text = fs.readFileSync(path.join(root, f), 'utf8');
    for (const m of text.matchAll(/data-act(?:-\w+)?="([^"]*)"/g)) {
      const code = m[1].replace(/\$\{[^}]*\}/g, '');
      if (/\btypeof\b|&&/.test(code)) bad.push(`${f}: ${m[1]}`);
    }
  }
  expect(bad).toEqual([]);
});

// These open the page as a person does. unlockDemoVault() forces the sample vault again on every load.
test('Exit leaves the sample vault, also when it was opened from a ?demo=1 link', async ({ page }) => {
  await page.goto('/?demo=1');
  await page.locator('.demo-banner-exit').click();
  await expect.poll(() => page.evaluate(() => localStorage.getItem('vo_active_profile')).catch(() => null), { timeout: 15000 }).toBe('personal');
  await expect(page.locator('#demoBanner')).toBeHidden();
  expect(new URL(page.url()).searchParams.has('demo')).toBe(false);
});

test('the emergency lock answers on the lock screen', async ({ page }) => {
  await page.goto('/?demo=1');
  await page.waitForFunction(() => typeof R !== 'undefined' && document.getElementById('pgHome').style.display !== 'none', null, { timeout: 15000 });
  await page.evaluate(() => R.showLock());
  await page.locator('.lk-emergency').click();
  await expect(page.getByText('PANIC LOCK', { exact: false }).first()).toBeVisible();
});
