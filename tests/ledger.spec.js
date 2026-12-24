// @ts-check
/** The ledger look: exact figures, a statement that adds up, docked details, one name for savings circles. */
const { test, expect } = require('@playwright/test');
const { unlockDemoVault, dismissOverlays } = require('./demo-unlock');

test('the statement lines add up to the net worth shown', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); // the figure is shown at once, not counted up
  await unlockDemoVault(page);
  const r = await page.evaluate(() => {
    R.goto('finance-home', true);
    const num = (e) => Number(e.textContent.replace(/−/g, '-').replace(/[^\d.-]/g, ''));
    const lines = [...document.querySelectorAll('.lg-statement .ui-widget__value')].map(num);
    return { sum: lines.reduce((a, b) => a + b, 0), total: num(document.querySelector('.lg-statement__sum .sens')), top: num(document.querySelector('.wt-sum__n')) };
  });
  expect(Math.abs(r.sum - r.total)).toBeLessThan(0.05);
  expect(r.top).toBe(r.total);
});

test('details dock beside the list on a wide screen and leave it usable', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await unlockDemoVault(page);
  await page.evaluate(() => { R.goto('banks', true); Banks.detail(S.banks[0].id); });
  await expect(page.locator('#overlay.lg-docked')).toBeVisible();
  const box = await page.locator('#overlay').boundingBox();
  const list = await page.locator('#bItems').boundingBox();
  expect(box && list && box.x >= list.x + list.width - 1).toBe(true);
  await page.locator('#bItems .entry-body').nth(1).click();
  await expect(page.locator('#mTitle')).toHaveText(await page.evaluate(() => document.querySelectorAll('#bItems .entry-name')[1].firstChild.textContent.trim()));
  await page.keyboard.press('Escape');
  await expect(page.locator('#overlay.on')).toHaveCount(0);
});

test('the row menu offers the same actions as the row', async ({ page }) => {
  await unlockDemoVault(page);
  await page.evaluate(() => R.goto('banks', true));
  await page.locator('#bItems .lg-more').first().click();
  const items = page.locator('.ctx-menu [role=menuitem]');
  await expect(items.first()).toBeVisible();
  expect((await items.allTextContents()).join(' ')).toMatch(/Edit/);
  await page.keyboard.press('Escape');
  await expect(page.locator('.ctx-menu')).toHaveCount(0);
});

test('a document photo opens above the detail sheet and Escape closes only the photo', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await unlockDemoVault(page);
  await dismissOverlays(page);
  await page.evaluate(() => {
    const c = document.createElement('canvas'); c.width = 90; c.height = 60;
    S.documents[0].frontPhoto = c.toDataURL('image/jpeg').split(',')[1];
    R.goto('documents', true);
  });
  await page.waitForFunction(() => typeof DocsModule !== 'undefined');
  await page.evaluate(() => DocsModule.openDetail(S.documents[0].id));
  await page.locator('img[alt="Document front"]').click();
  const onTop = () => page.evaluate(() => !!document.elementFromPoint(195, 600).closest('.lg-photo'));
  await expect.poll(onTop).toBe(true);
  await page.keyboard.press('Escape');
  await expect(page.locator('.lg-photo')).toHaveCount(0);
  await expect(page.locator('#overlay')).toHaveClass(/\bon\b/);
});
