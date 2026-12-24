// @ts-check
/** The wallet: pulling a card, the keyboard, reduced motion, the lock, real logos only, and one country's names. */
const { test, expect } = require('@playwright/test');
const { unlockDemoVault, dismissOverlays } = require('./demo-unlock');

const card = '.wt-item--card:last-child';
const obj = `${card} .wt-obj`;
/** Wait until every spring has come to rest. */
const settle = async (page) => { await page.evaluate(() => { /** @type {any} */ (window).__was = ''; }); await page.waitForTimeout(60); await page.waitForFunction(() => {
  const now = [...document.querySelectorAll('.wt-item')].map((e) => /** @type {HTMLElement} */ (e).style.transform).join();
  const was = /** @type {any} */ (window).__was;
  /** @type {any} */ (window).__was = now;
  return now === was;
}, null, { polling: 120 }); };

test.describe('the pile', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await unlockDemoVault(page);
    await dismissOverlays(page);
    await page.evaluate(() => { document.getElementById('vaultInstallBanner')?.remove(); R.goto('dashboard', true); });
    await settle(page);
  });

  test('objects keep their real proportions', async ({ page }) => {
    const r = await page.evaluate(() => Object.fromEntries(['card', 'sim', 'passport', 'paper'].map((k) => {
      const e = /** @type {HTMLElement} */ (document.querySelector('.wt-item--' + k + ' .wt-obj'));
      return [k, e.offsetWidth / e.offsetHeight];
    })));
    expect(r.card).toBeCloseTo(85.6 / 53.98, 1);
    expect(r.sim).toBeCloseTo(85.6 / 53.98, 1);
    expect(r.passport).toBeCloseTo(88 / 125, 1);
    expect(r.paper).toBeCloseTo(105 / 148, 1);
  });

  test('a tap opens an object in place, moves the ones in front, and a second tap closes it', async ({ page }) => {
    const mid = page.locator('.wt-item--passport .wt-obj');
    const at = async (/** @type {string} */ s) => page.evaluate((q) => new DOMMatrix(getComputedStyle(/** @type {Element} */ (document.querySelector(q))).transform).m42, s);
    const [y0, f0] = [await at('.wt-item--passport'), await at(card)];
    await mid.click({ position: { x: 60, y: 20 } });
    await expect(mid).toHaveAttribute('aria-expanded', 'true');
    await settle(page);
    expect(Math.abs((await at('.wt-item--passport')) - y0)).toBeLessThan(2);
    expect((await at(card)) - f0).toBeGreaterThan(200);
    await expect(page.locator('.wt-item--passport .wt-more')).not.toHaveAttribute('inert', '');
    await mid.click({ position: { x: 60, y: 20 } });
    await expect(mid).toHaveAttribute('aria-expanded', 'false');
    await settle(page);
    expect(Math.abs((await at(card)) - f0)).toBeLessThan(2);
  });

  test('dragging a card up pulls it out, dragging it down puts it back', async ({ page }) => {
    const pull = async (/** @type {number} */ dy) => {
      const b = /** @type {{x:number,y:number}} */ (await page.locator(obj).boundingBox());
      await page.mouse.move(b.x + 90, b.y + 30);
      await page.mouse.down();
      await page.mouse.move(b.x + 90, b.y + 30 + dy / 2, { steps: 4 });
      await page.mouse.move(b.x + 90, b.y + 30 + dy, { steps: 4 });
      await page.mouse.up();
    };
    await pull(-80);
    await expect(page.locator(obj)).toHaveAttribute('aria-expanded', 'true');
    await settle(page);
    await pull(80);
    await expect(page.locator(obj)).toHaveAttribute('aria-expanded', 'false');
  });

  test('a move can be interrupted: it turns round from where it is, without a jump', async ({ page }) => {
    const r = await page.evaluate(async (q) => {
      const el = /** @type {HTMLElement} */ (document.querySelector(q));
      const b = /** @type {HTMLElement} */ (document.querySelector('.wt-item--passport .wt-obj'));
      const y = () => new DOMMatrix(getComputedStyle(el).transform).m42;
      const seen = [y()];
      const frame = () => new Promise((ok) => requestAnimationFrame(() => { seen.push(y()); ok(0); }));
      b.click();
      for (let i = 0; i < 9; i++) await frame();
      const mid = y();
      b.click();
      for (let i = 0; i < 80; i++) await frame();
      return { start: seen[0], mid, end: y(), step: Math.max(...seen.slice(1).map((v, i) => Math.abs(v - seen[i]))), far: Math.max(...seen) };
    }, card);
    expect(r.mid).toBeGreaterThan(r.start + 5);
    expect(Math.abs(r.end - r.start)).toBeLessThan(3);
    expect(r.step).toBeLessThan(r.far - r.start + 1);
  });

  test('keyboard: arrows move, Enter opens, Escape closes and keeps the place', async ({ page }) => {
    await page.locator('#wlQ').focus();
    await page.keyboard.press('ArrowDown');
    await expect(page.locator('.wt-obj').first()).toBeFocused();
    await page.keyboard.press('End');
    await expect(page.locator(obj)).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator(obj)).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Tab');
    await expect(page.locator(`${card} .wt-act`).first()).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.locator(obj)).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator(obj)).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(page.locator(obj)).not.toBeFocused();
  });

  test('search looks through the deck as well as the pile', async ({ page }) => {
    await page.locator('#wlQ').fill('emirates');
    const n = await page.evaluate(() => S.cards.filter((c) => /emirates|enbd/i.test(JSON.stringify([c.cardName, c.linkedBank]))).length);
    expect(n).toBeGreaterThan(0);
    await expect(page.locator('.wt-item--card')).toHaveCount(n);
    await page.locator('#wlQ').fill('');
    await expect(page.locator('.wt-item--deck').first()).toBeVisible();
  });

  test('every logo shown is one of the checked files, and an unknown bank gets none', async ({ page }) => {
    const r = await page.evaluate(() => ({
      shown: [...document.querySelectorAll('img.wt-logo')].map((i) => i.getAttribute('src') || ''),
      real: ['HBL', 'HBL Gold Mastercard', 'Bank Alfalah', 'SadaPay', 'Barclays', 'Riyad Bank', 'State Bank of India', 'Kuwait Finance House'].map((n) => BankLogos.url(n)),
      none: ['Zindigi', 'Invest Bank', 'United Arab Bank', 'Some Village Bank'].map((n) => BankLogos.url(n)),
      wrong: BankLogos.url('Bank of Nowhere'),
    }));
    expect(r.shown.length).toBeGreaterThan(1);
    for (const s of r.shown) expect(s).toMatch(/^assets\/banks\/[a-z0-9-]+\.(png|svg)$/);
    expect(r.wrong).toBeFalsy();
    expect(r.none.filter(Boolean)).toEqual([]);
    const bad = await page.evaluate((l) => Promise.all(l.map((u) => new Promise((ok) => {
      const i = new Image(); i.onload = () => ok(i.naturalWidth >= 16 ? '' : u); i.onerror = () => ok(u || 'missing'); i.src = u;
    }))), r.real);
    expect(bad.filter(Boolean)).toEqual([]);
  });

  test('a wide logo has a wide tile, and the name still reads whole', async ({ page }) => {
    const r = await page.evaluate(async () => {
      const li = [...document.querySelectorAll('.wt-item--card')].find((x) => x.querySelector('.wt-logo--wide'));
      const i = li.querySelector('.wt-logo--wide'), b = li.querySelector('.wt-top b');
      i.loading = 'eager'; await i.decode();
      return { w: i.offsetWidth, h: i.offsetHeight, ratio: i.naturalWidth / i.naturalHeight, full: b.textContent, seen: b.lastChild.textContent };
    });
    expect(r.w).toBeGreaterThan(r.h * 1.6);
    expect(r.ratio).toBeGreaterThan(3);
    expect(r.full).toMatch(/^HBL /);
    expect(r.seen).not.toMatch(/HBL/);
  });

  test('locking clears the pile from the page', async ({ page }) => {
    await page.evaluate(() => R.lock());
    await expect(page.locator('#pgLock')).toBeVisible();
    await expect(page.locator('.wt-item')).toHaveCount(0);
  });
});

test('reduced motion: an object is simply open', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await unlockDemoVault(page);
  const same = await page.evaluate(async () => {
    const it = [...document.querySelectorAll('.wt-item--card')].pop();
    const b = /** @type {HTMLElement} */ (it && it.firstElementChild);
    b.click();
    const a = [...document.querySelectorAll('.wt-item')].map((e) => /** @type {HTMLElement} */ (e).style.transform).join();
    await new Promise((ok) => setTimeout(ok, 200));
    return a === [...document.querySelectorAll('.wt-item')].map((e) => /** @type {HTMLElement} */ (e).style.transform).join();
  });
  expect(same).toBe(true);
});

test('each digit lifts one blank card out of the wallet', async ({ page }) => {
  await unlockDemoVault(page);
  await page.evaluate(() => R.lock());
  await page.waitForTimeout(700);
  const y = (/** @type {number} */ n) => page.evaluate((i) => new DOMMatrix(getComputedStyle(/** @type {Element} */ (document.getElementById('pd' + i))).transform).m42, n);
  await page.evaluate(() => { PIN.in('1'); PIN.in('2'); });
  await expect.poll(() => y(1)).toBeLessThan(-10);
  expect(await y(2)).toBe(0);
  expect(await page.locator('#pdots').textContent()).toMatch(/^\s*$/);
});

test('the net worth line can be read with the keyboard', async ({ page }) => {
  await unlockDemoVault(page);
  await page.evaluate(() => { S.user.nwHistory = [{ d: '2026-01-01', v: 1000, base: 'PKR' }, { d: '2026-06-01', v: 5000, base: 'PKR' }]; R.goto('finance-home', true); });
  const c = page.locator('#wlChart');
  await c.focus();
  await page.keyboard.press('Home');
  await expect(c).toHaveAttribute('aria-valuetext', /1 Jan 2026/);
  await expect(page.locator('#wlSumK')).toHaveText('1 Jan 2026');
  await c.blur();
  await expect(page.locator('#wlSumK')).toHaveText('Net worth');
});

test('a new person sees one country’s banks, puts a card in, sets a PIN and lands on it', async ({ page }) => {
  await page.goto('./index.html');
  await page.getByRole('button', { name: 'Put your first card in' }).click();
  await page.locator('#obQ').fill('pakistan');
  await page.locator('#obL [data-cc=PK]').click();
  await expect(page.locator('#obL [data-bank]').first()).toBeVisible();
  const names = await page.locator('#obL [data-bank]').evaluateAll((els) => els.map((e) => e.getAttribute('data-bank')));
  expect(names).toContain('Meezan Bank');
  expect(names).not.toContain('Barclays');
  await page.locator('#obQ').fill('meezan');
  await page.locator('#obL [data-bank="Meezan Bank"]').click();
  await page.locator('#obL4').fill('12');
  await page.getByRole('button', { name: 'Put it in' }).click();
  await expect(page.locator('#obErr')).toContainText('all four');
  await page.locator('#obL4').fill('1234');
  await page.locator('#obEx').fill('1229');
  await expect(page.locator('#obEx')).toHaveValue('12/29');
  await page.getByRole('button', { name: 'Put it in' }).click();
  await page.locator('#ob-pin').fill('271828');
  await page.locator('#ob-pin2').fill('271828');
  await page.getByRole('button', { name: 'Close the wallet' }).click();
  await expect(page.locator('#ob-recovery-key')).toHaveText(/^[A-Z0-9]{4,}-/, { timeout: 20000 });
  await page.getByRole('button', { name: 'I\'ve saved it' }).click();
  await expect(page.locator('.wt-item--card')).toHaveCount(1);
  await expect(page.locator('.wt-item--card .wt-obj')).toHaveAttribute('aria-label', /Meezan Bank, ending 1234/);
  expect(await page.evaluate(() => [S.user.country, S.user.currency])).toEqual(['PK', 'PKR']);
});

test('with no country chosen, forms ask for it first', async ({ page }) => {
  await unlockDemoVault(page);
  await page.evaluate(() => { S.user.country = ''; S.user.secondaryCountries = []; Banks.openAdd(); });
  await expect(page.locator('#wlCountry')).toBeVisible();
  await expect(page.locator('#overlay.on')).toHaveCount(0);
  await page.locator('#wlCountry input').fill('united arab');
  await page.keyboard.press('Enter');
  await expect(page.locator('#overlay.on #bf-name')).toBeVisible();
  await expect(page.locator('#bf-cc')).toHaveValue('AE');
});

test('SIM networks follow the chosen countries', async ({ page }) => {
  await unlockDemoVault(page);
  const n = await page.evaluate(async () => {
    S.user.country = 'PK'; S.user.secondaryCountries = [];
    await WorldCarriers.load();
    Sims.openAdd();
    return [...(/** @type {HTMLDataListElement} */ (document.getElementById('netDL'))).options].map((o) => o.value);
  });
  expect(n).toContain('Jazz');
  expect(n).not.toContain('Vodafone');
  expect(n).not.toContain('EE');
});
