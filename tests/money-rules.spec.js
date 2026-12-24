// @ts-check
/* Money rules checked against published 2026-27 rates (FBR Finance Act 2026, GOV.UK). */
const { test, expect } = require('@playwright/test');
const { unlockDemoVault } = require('./demo-unlock');

async function go(page, pg) {
  await page.evaluate((p) => R.goto(p, true), pg);
  await expect(page.locator('#pg-' + pg + '.on')).toBeVisible({ timeout: 10000 });
  await page.waitForFunction((p) => (p === 'tax' ? typeof Tax : typeof Zakat) !== 'undefined', pg, { timeout: 10000 });
}

test('income tax totals match the published rates', async ({ page }) => {
  await unlockDemoVault(page);
  await go(page, 'tax');
  const cases = [
    ['PK', 'salaried', '2026-27', 2400000, '156,000'],
    ['PK', 'salaried', '2026-27', 5000000, '802,000'],
    ['PK', 'salaried', '2026-27', 12000000, '3,174,000'],
    ['PK', 'salaried', '2025-26', 12000000, '3,685,290'],
    ['PK', 'business', '2026-27', 2400000, '410,000'],
    ['PK', 'business', '2026-27', 12000000, '4,939,000'],
    ['GB', 'selfemployed', '2026-27', 30000, '1,046'],
    ['GB', 'employed', '2026-27', 110000, '33,432'],
  ];
  for (const [cc, filing, year, income, want] of cases) {
    const text = await page.evaluate(([c, f, y, n]) => {
      Tax._country = c; Tax._filing = f; Tax._taxYear = y; Tax.render();
      document.getElementById('tax-income').value = String(n);
      Tax.calculate();
      return document.getElementById('tax-result').innerText;
    }, [cc, filing, year, income]);
    expect(text, `${cc} ${filing} ${year} ${income}`).toContain(want);
  }
});

test('UK stamp duty and inheritance home allowance', async ({ page }) => {
  await unlockDemoVault(page);
  await go(page, 'tax');
  const r = await page.evaluate(() => {
    const cfg = Tax.config.GB.filings.stampduty;
    const base = cfg.slabs.reduce((t, b) => t + Math.max(0, Math.min(300000, b.max) - b.min) * b.rate, 0);
    Tax._country = 'GB'; Tax._filing = 'iht'; Tax.render();
    document.getElementById('iht-estate').value = '1000000';
    document.getElementById('iht-home').value = '200000';
    document.getElementById('iht-spouse').value = 'yes';
    Tax.calculateIHT();
    return { base, withExtra: base + 300000 * cfg.additionalPropertySurcharge, iht: document.getElementById('tax-result').innerText };
  });
  expect(r.base).toBe(5000);
  expect(r.withExtra).toBe(20000);
  expect(r.iht).toContain('60,000'); // (1,000,000 - 650,000 - 200,000) x 40%
});

test('loans count only what is still owed, and gold follows its purity', async ({ page }) => {
  await unlockDemoVault(page);
  await go(page, 'zakat');
  const r = await page.evaluate(() => {
    const keep = { loans: S.loans, assets: S.assets };
    S.loans = [
      { type: 'lent', amount: 1000, currency: 'PKR', status: 'Settled' },
      { type: 'lent', amount: 1000, currency: 'PKR', status: 'Active', payments: [{ amount: 600 }] },
    ];
    const lent = Zakat._vaultLoansGiven('PKR');
    const gram = RatesEngine.goldInCurrency('PKR', 'gram');
    const item = (x) => ({ assetType: 'precious_metals', metal: 'gold', weight: 10, unit: 'g', ...x });
    S.assets = [item({ purity: '22K (916)' })];
    const k22 = Zakat._vaultGold('PKR') / (10 * gram);
    S.assets = [{ assetType: 'precious', metalType: 'Gold', weight: 10, weightUnit: 'g', purity: '18K (750)' }];
    const older = Zakat._vaultGold('PKR') / (10 * gram);
    S.assets = [item({ name: 'Wedding necklace' })];
    const was = Zakat._includeJewellery;
    Zakat._includeJewellery = false;
    const off = Zakat._vaultGold('PKR');
    Zakat._includeJewellery = was;
    Object.assign(S, keep);
    return { lent, k22, older, off, platinum: RatesEngine.metalValue(item({ metal: 'platinum' }), 'PKR') };
  });
  expect(r.lent).toBe(400);
  expect(r.k22).toBeCloseTo(22 / 24, 3);
  expect(r.older).toBeCloseTo(0.75, 3);
  expect(r.off).toBe(0);
  expect(r.platinum).toBeNull();
});
