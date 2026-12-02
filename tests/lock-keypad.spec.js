// Keyboard digits must not leak to the lock-screen PIN while a sheet is open (e.g. Forgot PIN recovery).
const { test, expect } = require('@playwright/test');

test.describe('lock screen keyboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/?demo=1');
    await page.waitForFunction(() => window.__APP_READY__ === true && typeof R !== 'undefined' && typeof PIN !== 'undefined', null, { timeout: 45000 });
    await page.evaluate(() => { try { R.showLock(); } catch (e) {} });
    await page.waitForFunction(() => { const l = document.getElementById('pgLock'); return l && l.style.display !== 'none'; }, null, { timeout: 10000 });
  });

  const filledDots = (page) => page.evaluate(() => document.querySelectorAll('#pgLock .on, #pgLock .filled, #pgLock .pin-dot.on').length);

  test('digits typed into a sheet field stay in the field', async ({ page }) => {
    const before = await filledDots(page);
    await page.evaluate(() => Modal.open('Recovery test', '<input id="rkTest" inputmode="numeric">'));
    await page.locator('#rkTest').click();
    await page.keyboard.type('123456');
    await expect(page.locator('#rkTest')).toHaveValue('123456');
    expect(await filledDots(page)).toBe(before);
  });

  test('with a sheet open, digits do not reach the PIN even outside a field', async ({ page }) => {
    const before = await filledDots(page);
    await page.evaluate(() => Modal.open('Recovery test', '<p>no field</p>'));
    await page.evaluate(() => document.activeElement && document.activeElement.blur());
    await page.keyboard.type('12');
    expect(await filledDots(page)).toBe(before);
  });

  test('with no sheet open, keyboard still enters the PIN', async ({ page }) => {
    const before = await filledDots(page);
    await page.keyboard.type('12');
    expect(await filledDots(page)).toBeGreaterThan(before);
  });
});
