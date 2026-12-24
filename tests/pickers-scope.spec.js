// @ts-check
/** Pickers hold only the countries the person chose, never anyone else's; records from elsewhere keep their value. */
const { test, expect } = require('@playwright/test');
const { unlockDemoVault } = require('./demo-unlock');

test.describe('pickers follow the chosen countries', () => {
  test.beforeEach(async ({ page }) => {
    await unlockDemoVault(page);
    await page.evaluate(async () => {
      S.user.country = 'GB';
      S.user.secondaryCountries = ['PK'];
      await Promise.all([WorldBanks, WorldCards, WorldBrokers, WorldSubs, WorldCarriers].map((w) => w.load()));
    });
  });

  test('every kind is limited to home, secondary and global entries', async ({ page }) => {
    const r = await page.evaluate(() => Object.fromEntries(['bank', 'card', 'broker', 'sub', 'dig', 'net'].map((k) => {
      const own = U.pickRows(k), all = U.pickRows(k, 'ALL');
      return [k, { countries: [...new Set(own.map((x) => x.c))], own: own.length, all: all.length }];
    })));
    for (const [kind, v] of Object.entries(r)) {
      expect(v.countries.filter((c) => !['GB', 'PK', 'OTHER'].includes(c)), kind).toEqual([]);
      expect(v.countries, kind).toContain('GB');
      expect(v.all, kind).toBeGreaterThan(v.own);
    }
    const opts = await page.evaluate(() => ({ bank: U.bankOpts(), card: U.cardOpts(), broker: U.brokerOpts(), sub: U.subOpts(), dig: U.digOpts() }));
    expect(opts.bank).toContain('Barclays');
    expect(opts.bank).toContain('Meezan Bank');
    expect(opts.bank).not.toContain('Equity Bank');
    for (const [kind, html] of Object.entries(opts)) expect(html.length, kind).toBeGreaterThan(100);
  });

  test('the last row adds a country instead of showing everyone else’s names', async ({ page }) => {
    await page.evaluate(() => { R.goto('expenses', true); Exp.openAdd(); });
    await page.locator('#ef-name').click();
    const scope = page.locator('.vc-combo-scope');
    await expect(scope).toContainText('Add a country');
    await expect(scope).toContainText('Showing United Kingdom, Pakistan');
    await scope.click();
    await page.locator('#wlCountry input').fill('kenya');
    await page.locator('#wlCountry [data-c=KE]').click();
    await expect(scope).toContainText('Kenya');
    expect(await page.evaluate(() => S.user.secondaryCountries)).toEqual(['PK', 'KE']);
  });

  test('the country menu shows chosen countries; another one is for that record only', async ({ page }) => {
    await page.evaluate(() => { R.goto('banks', true); Banks.openAdd(); });
    const sel = page.locator('#bf-cc');
    expect(await sel.locator('option').allTextContents()).toEqual(['United Kingdom', 'Pakistan', 'Another country…']);
    await sel.selectOption('__all__');
    await expect(sel).toHaveValue('GB');
    await page.locator('#wlCountry [data-c=JP]').click();
    await expect(sel).toHaveValue('JP');
    await expect(page.locator('#bankDL')).toHaveAttribute('data-cc', 'JP');
    expect(await page.evaluate(() => S.user.secondaryCountries)).toEqual(['PK']);
  });

  test('a record from another country still shows its value, and saving keeps it', async ({ page }) => {
    const r = await page.evaluate(async () => {
      S.banks = [{ id: 'jp1', bankName: 'MUFG Bank', country: 'JP', currency: 'USD', balance: 10, last4: '1234' }];
      Banks.edit('jp1');
      await new Promise((ok) => setTimeout(ok, 300));
      const shown = { cc: document.getElementById('bf-cc').value, name: document.getElementById('bf-name').value, cur: document.getElementById('bf-cur').value };
      const keys = Object.keys(S.user).sort();
      await Banks.save('jp1');
      return { shown, saved: S.banks[0], same: JSON.stringify(keys) === JSON.stringify(Object.keys(S.user).sort()) };
    });
    expect(r.shown).toEqual({ cc: 'JP', name: 'MUFG Bank', cur: 'USD' });
    expect(r.saved.country).toBe('JP');
    expect(r.saved.currency).toBe('USD');
    expect(r.same).toBe(true);
  });
});
