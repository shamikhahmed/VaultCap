// @ts-check
const { test, expect } = require('@playwright/test');
const { unlockDemoVault, dismissOverlays } = require('./demo-unlock');

const VIEWPORTS = [
  { label: 'iPhone SE', width: 375, height: 667, shot: 'ios-se' },
  { label: 'iPhone 15 Pro', width: 393, height: 659, shot: 'ios-15-pro' },
  { label: 'iPhone 15 Pro Max', width: 430, height: 932, shot: 'ios-15-pro-max' },
];

test.describe('iPhone fit', () => {
  for (const vp of VIEWPORTS) {
    test(`${vp.label}: lock fits, install clear of keypad`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('./?demo=1');
      await page.waitForFunction(() => typeof R !== 'undefined' && window.__APP_READY__, null, { timeout: 45000 });
      await page.evaluate(() => { try { R.showLock(); } catch (e) {} });
      await page.waitForSelector('#pgLock', { state: 'visible' });
      await page.evaluate(() => { if (typeof InstallPrompt !== 'undefined') InstallPrompt._forceShow(); });
      const overKeypad = await page.evaluate(() => {
        const b = document.getElementById('vaultInstallBanner');
        if (!b || b.offsetParent === null) return false;
        return getComputedStyle(b).position === 'fixed';
      });
      expect(overKeypad).toBe(false);
      const metrics = await page.evaluate(() => {
        const lock = document.getElementById('pgLock');
        const key0 = document.querySelector('#pgLock button.key[data-act="PIN.in(\'0\')"]');
        const r = key0?.getBoundingClientRect();
        return {
          lockScroll: lock ? lock.scrollHeight <= lock.clientHeight + 1 : true,
          key0Visible: r ? r.bottom <= window.innerHeight && r.top >= 0 : false,
        };
      });
      expect(metrics.lockScroll).toBe(true);
      expect(metrics.key0Visible).toBe(true);
      if (vp.shot === 'ios-se' || vp.shot === 'ios-15-pro') {
        await page.screenshot({ path: `build/qa/${vp.shot}-lock.png` });
      }
    });
  }

  test('sheet focus + scroll restore (iPhone SE)', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await unlockDemoVault(page);
    await dismissOverlays(page);
    await page.evaluate(() => window.scrollTo(0, 120));
    const before = await page.evaluate(() => ({
      bodyTop: document.body.getBoundingClientRect().top,
      scrollY: window.ScrollLock ? ScrollLock.currentY() : window.scrollY,
    }));
    await page.evaluate(() => Banks.openAdd());
    await expect(page.locator('#overlay.on')).toBeVisible();
    await page.waitForTimeout(600);
    const sheetTopBefore = await page.locator('#modal').evaluate((el) => el.getBoundingClientRect().top);
    await page.locator('#modal input.inp').first().tap();
    await page.waitForTimeout(400);
    const sheetTopAfter = await page.locator('#modal').evaluate((el) => el.getBoundingClientRect().top);
    expect(Math.abs(sheetTopAfter - sheetTopBefore)).toBeLessThan(48);
    await page.screenshot({ path: 'build/qa/ios-se-add-bank-focus.png' });
    await page.evaluate(() => Modal.close());
    await page.waitForTimeout(300);
    const after = await page.evaluate(() => ({
      bodyTop: document.body.getBoundingClientRect().top,
      scrollY: window.ScrollLock ? ScrollLock.currentY() : window.scrollY,
    }));
    expect(Math.abs(after.bodyTop - before.bodyTop)).toBeLessThan(2);
    expect(Math.abs(after.scrollY - before.scrollY)).toBeLessThan(3);
  });
});