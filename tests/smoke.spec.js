// @ts-check
const { test, expect } = require('@playwright/test');
const { unlockDemoVault, dismissOverlays } = require('./demo-unlock');

const DEMO_PIN = '123456';

async function enterPin(page, pin) {
  for (const digit of pin) {
    await page.locator(`#pgLock button.key[data-act="PIN.in('${digit}')"]`).click();
  }
}

async function openSettings(page) {
  await dismissOverlays(page);
  await page.evaluate(() => R.goto('settings'));
  await expect(page.locator('#pg-settings.on')).toBeVisible({ timeout: 10000 });
}

test.describe('VaultCap smoke', () => {
  test('loads welcome or lock screen', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');
    await expect(page.getByText('VaultCap').locator('visible=true').first()).toBeVisible({ timeout: 15000 });
    const screen = page.locator('#pgLock:visible, #pgHome:visible, #pgOnboard:visible, #app:visible').first();
    await expect(screen).toBeVisible();
  });

  test('demo vault unlocks with PIN 123456', async ({ page }) => {
    await unlockDemoVault(page);
    await expect(page.locator('#dashGreet')).not.toBeEmpty();
  });

  test('settings keeps bottom tabs visible (HIG: tabs never hidden)', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await unlockDemoVault(page);
    await openSettings(page);
    await expect(page.locator('body')).not.toHaveClass(/hide-btabs/);
    await expect(page.locator('.btabs')).toBeVisible();
    await expect(page.locator('#settBody')).toBeVisible();
  });

  test('navigates to banks after unlock', async ({ page }) => {
    await unlockDemoVault(page);
    await dismissOverlays(page);
    // Prefer programmatic nav — What's New modal can race after unlock
    await page.evaluate(() => {
      if (window.VER) localStorage.setItem('vos_wn_ver', window.VER);
      if (typeof Modal !== 'undefined') Modal.close();
      document.getElementById('overlay')?.classList.remove('on');
      R.goto('banks');
    });
    await expect(page.locator('#pg-banks.on')).toBeVisible({ timeout: 10000 });
    await expect(page.getByRole('heading', { name: 'Banks' })).toBeVisible();
  });

  test('opens security center page', async ({ page }) => {
    await unlockDemoVault(page);
    await page.evaluate(() => R.goto('security'));
    await expect(page.locator('#pg-security.on')).toBeVisible({ timeout: 10000 });
    await expect(page.getByRole('heading', { name: /Security Center/i })).toBeVisible();
  });

  test('dashboard shows net worth greeting after unlock', async ({ page }) => {
    await unlockDemoVault(page);
    await dismissOverlays(page);
    await page.evaluate(() => R.goto('dashboard'));
    await expect(page.locator('#pg-dashboard.on')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('#dashGreet')).not.toBeEmpty();
  });

  test('navigates to family module when enabled', async ({ page }) => {
    await unlockDemoVault(page);
    await page.locator('[data-pg="people-home"]').click(); // Family now sits under People
    await page.locator('[data-pg="family"]').click();
    await expect(page.locator('#pg-family.on')).toBeVisible({ timeout: 10000 });
    await expect(page.getByRole('heading', { name: /Family/i })).toBeVisible();
  });

  test('settings shows export backup buttons', async ({ page }) => {
    await unlockDemoVault(page);
    await openSettings(page);
    await page.evaluate(() => SettingsNav.show('backup'));
    await expect(page.getByRole('button', { name: /Export as CSV/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Export Encrypted Vault/i })).toBeVisible();
  });
});
