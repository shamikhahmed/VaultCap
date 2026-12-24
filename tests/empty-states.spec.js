// @ts-check
const { test, expect } = require('@playwright/test');

const MODULE_PAGES = [
  'banks', 'cards', 'documents', 'investments', 'assets', 'cash', 'loans',
  'expenses', 'emails', 'digital', 'sims', 'friends', 'bonds', 'bc', 'vehicles',
  'alerts', 'timeline', 'reminders', 'trash', 'search', 'help', 'dashboard',
];

test.describe('Empty vault states', () => {
  test.use({ serviceWorkers: 'block' });

  test('every module page has empty UI without NaN/undefined', async ({ page }) => {
    await page.goto('./index.html');
    await page.waitForFunction(() => typeof Store !== 'undefined' && typeof R !== 'undefined', null, { timeout: 45000 });
    // Let the app finish starting. Unlocking before that is undone when the welcome screen arrives.
    await expect(page.getByRole('button', { name: 'Put your first card in' })).toBeVisible({ timeout: 15000 });

    await page.evaluate(() => {
      const empty = [];
      [
        'banks', 'cards', 'documents', 'investments', 'assets', 'cash', 'loans',
        'expenses', 'emails', 'digital', 'sims', 'friends', 'bonds', 'bc', 'vehicles',
        'gadgets', 'remits', 'giving', 'payids', 'activity', 'wallet', 'tags',
      ].forEach((k) => { S[k] = empty; });
      S.unlocked = true;
      S.decoy = false;
      S.user = S.user || {};
      S.user.name = 'Test User';
      S.user.currency = 'GBP';
      S.modules = Object.fromEntries(
        (typeof ALL_MODULES !== 'undefined' ? ALL_MODULES : []).map((m) => [m.id, true])
      );
      const app = document.getElementById('app');
      if (app) app.style.display = 'flex';
      ['pgLock', 'pgHome', 'pgOnboard'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.style.display = 'none';
      });
      Store.save();
    });

    for (const pg of MODULE_PAGES) {
      await page.evaluate((p) => { try { R.goto(p); } catch (e) {} }, pg);
      // The first page also loads the lazy app bundle, so wait for the screen itself, not a fixed time.
      await page.waitForFunction(() => !!document.querySelector('.empty-ios, .empty, .ei-title, [class*="empty"]'), null, { timeout: 8000 }).catch(() => {});
      await page.waitForTimeout(250);
      const check = await page.evaluate(() => {
        const text = document.body.innerText || '';
        const bad = /\bNaN\b|undefined|£0\.0K/.test(text);
        const empty = !!document.querySelector('.empty-ios, .empty, .ei-title, [class*="empty"]');
        return { bad, empty };
      });
      expect(check.bad, `page ${pg}`).toBe(false);
      expect(check.empty, `page ${pg} missing empty state`).toBe(true);
    }
  });
});