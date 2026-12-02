#!/usr/bin/env node
/**
 * Audit known weak VaultCap text surfaces (sub-labels, placeholders, section caps) in light + dark.
 * Usage: node scripts/contrast-audit.mjs [baseURL]
 */
import { chromium } from 'playwright';

const BASE = process.argv[2] || `http://127.0.0.1:${process.env.VAULTCAP_PORT || '8765'}`;
const DEMO_PIN = '123456';
const PAGES = ['dashboard', 'banks', 'cards', 'documents', 'investments', 'assets', 'cash', 'settings', 'help'];

const TARGETS = [
  '.entry-sub', '.vc-ix-3', '.csec-h', '.fl', '.fh', '.field-hint',
  '.ui-eyebrow', '.dk', '.lk-sub', '.home-pill', '.vc-backup-gate-label',
];

function lum(rgb) {
  const [r, g, b] = rgb.map((c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(fg, bg) {
  const L1 = lum(fg);
  const L2 = lum(bg);
  const hi = Math.max(L1, L2);
  const lo = Math.min(L1, L2);
  return (hi + 0.05) / (lo + 0.05);
}

function parseRgb(str) {
  const m = (str || '').match(/rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)/i);
  return m ? [+m[1], +m[2], +m[3]] : null;
}

async function unlock(page) {
  await page.goto(`${BASE}/?demo=1`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__APP_READY__ === true, null, { timeout: 45000 });
  await page.evaluate(() => { const h = document.getElementById('pgHome'); if (h) h.style.display = 'none'; });
  if (await page.locator('#pgLock').isVisible().catch(() => false)) {
    for (const d of DEMO_PIN) await page.locator(`#pgLock button.key[data-act="PIN.in('${d}')"]`).click();
    await page.waitForFunction(() => document.getElementById('app')?.style.display === 'flex', null, { timeout: 25000 }).catch(() => {});
  }
  await page.evaluate(() => {
    if (typeof Modal !== 'undefined') Modal.close();
    document.getElementById('vaultInstallBanner')?.remove();
  });
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await unlock(page);

const failures = [];

for (const theme of ['dark', 'light']) {
  await page.evaluate((t) => {
    if (typeof ThemeEngine !== 'undefined') ThemeEngine.apply(t);
    else document.body.classList.toggle('light', t === 'light');
  }, theme);

  for (const pg of PAGES) {
    await page.evaluate((p) => { try { R.goto(p); } catch (e) {} }, pg);
    await page.waitForTimeout(350);

    const pageFails = await page.evaluate((selectors) => {
      function parseRgba(str) {
        const m = (str || '').match(/rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\s*\)/i);
        if (!m) return null;
        return { rgb: [+m[1], +m[2], +m[3]], a: m[4] == null ? 1 : +m[4] };
      }
      function effectiveBg(el) {
        let node = el;
        while (node && node !== document.documentElement) {
          const bg = getComputedStyle(node).backgroundColor;
          const p = parseRgba(bg);
          if (p && p.a > 0.08) return bg;
          node = node.parentElement;
        }
        return getComputedStyle(document.body).backgroundColor;
      }
      const out = [];
      selectors.forEach((sel) => {
        document.querySelectorAll(sel).forEach((el) => {
          if (!el.offsetParent && sel !== '.fl') return;
          const cs = getComputedStyle(el);
          const fs = parseFloat(cs.fontSize) || 14;
          const fw = parseInt(cs.fontWeight, 10) || 400;
          const large = fs >= 18 || (fs >= 14 && fw >= 600);
          const fg = parseRgba(cs.color);
          const bg = parseRgba(effectiveBg(el));
          if (!fg || !bg) return;
          out.push({ sel, text: (el.textContent || '').trim().slice(0, 32), fg: cs.color, bg: effectiveBg(el), large });
        });
      });
      document.querySelectorAll('input.inp, textarea.inp').forEach((el) => {
        const ph = el.getAttribute('placeholder');
        if (!ph) return;
        const cs = getComputedStyle(el);
        const fg = parseRgba(cs.color);
        const bg = parseRgba(effectiveBg(el));
        if (!fg || !bg) return;
        out.push({ sel: 'placeholder', text: ph.slice(0, 32), fg: cs.color, bg: effectiveBg(el), large: false, placeholder: true });
      });
      return out;
    }, TARGETS);

    for (const h of pageFails) {
      const fg = parseRgb(h.fg);
      const bg = parseRgb(h.bg);
      if (!fg || !bg) continue;
      const ratio = contrast(fg, bg);
      const need = h.large ? 3 : 4.5;
      if (ratio + 0.02 < need) failures.push({ theme, page: pg, ratio: +ratio.toFixed(2), need, ...h });
    }
  }
}

await browser.close();

if (failures.length) {
  console.error(`Contrast failures: ${failures.length}`);
  for (const f of failures) {
    console.error(`  [${f.theme}] ${f.page} ${f.ratio}:1 (need ${f.need}) ${f.sel} "${f.text}"`);
  }
  process.exit(1);
}
console.log('Contrast failures: 0 (dark + light)');
process.exit(0);