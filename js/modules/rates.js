// VaultOS RatesEngine — © 2026 Shamikh Ahmed. Source-available. See LICENSE.
'use strict';

const RatesEngine = {
  _CACHE_KEY: 'vo_rates',
  _STALE_MS: 6 * 60 * 60 * 1000, // 6 hours

  _FX_FALLBACK: {
    USD: 1, PKR: 278.5, GBP: 0.7879, AED: 3.6725, EUR: 0.9198,
    SAR: 3.75, QAR: 3.64, CAD: 1.3631, AUD: 1.5287, SGD: 1.3421,
    INR: 83.47, CNY: 7.243, TRY: 32.15, OMR: 0.385, KWD: 0.307,
    BHD: 0.376, MYR: 4.71, NGN: 1580, EGP: 30.9,
    // Offline approximations so any home country starts in its own currency; live rates replace these.
    JPY: 150, KRW: 1380, HKD: 7.8, TWD: 31, IDR: 16300, PHP: 57, THB: 33, VND: 26000, BDT: 120, LKR: 300,
    NPR: 135, NZD: 1.7, CHF: 0.8, SEK: 10.5, NOK: 10.8, DKK: 6.6, PLN: 3.7, CZK: 22.5, HUF: 355, RON: 4.5,
    ILS: 3.7, JOD: 0.709, MAD: 9.2, ZAR: 18, KES: 129, GHS: 12, BRL: 5.4, MXN: 18, CLP: 950, COP: 4000, PEN: 3.7
  },

  _METAL_FALLBACK: {
    gold: 3713,   // USD per troy oz (XAU)
    silver: 43.4  // USD per troy oz (XAG)
  },

  _cache() {
    try { return JSON.parse(localStorage.getItem(this._CACHE_KEY) || 'null'); }
    catch(e) { return null; }
  },

  _save(data) {
    try { localStorage.setItem(this._CACHE_KEY, JSON.stringify({ ...data, fetchedAt: Date.now() })); }
    catch(e) {}
  },

  isStale() {
    const c = this._cache();
    return !c || !c.fetchedAt || (Date.now() - c.fetchedAt) > this._STALE_MS;
  },

  lastUpdated() {
    const c = this._cache();
    if (!c || !c.fetchedAt) return 'Never fetched — using estimates';
    const mins = Math.floor((Date.now() - c.fetchedAt) / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins} min${mins > 1 ? 's' : ''} ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs} hour${hrs > 1 ? 's' : ''} ago`;
    const days = Math.floor(hrs / 24);
    return `${days} day${days > 1 ? 's' : ''} ago`;
  },

  lastUpdatedBadge() {
    const stale = this.isStale();
    const color = stale ? 'var(--warn)' : 'var(--ok)';
    const icon = stale ? (typeof VC !== 'undefined' ? VC.icon('bell', 10) : '') : (typeof VC !== 'undefined' ? VC.icon('target', 10) : '');
    return `<span style="font-size:0.6875rem;color:${color};display:inline-flex;align-items:center;gap:4px">${icon} Rates: ${this.lastUpdated()}</span>`;
  },

  /** Manual overrides from the Currency page (units per 1 USD), applied on top of live/offline rates. */
  _manual() {
    try {
      const m = JSON.parse(localStorage.getItem('vo_currency_manual') || '{}');
      const out = {};
      Object.keys(m || {}).forEach(k => { const v = +m[k]; if (/^[A-Z]{3}$/.test(k) && v > 0 && isFinite(v)) out[k] = v; });
      return out;
    } catch (e) { return {}; }
  },

  getFX() {
    const c = this._cache();
    const base = c && c.fx ? { ...this._FX_FALLBACK, ...c.fx } : { ...this._FX_FALLBACK };
    return { ...base, ...this._manual(), USD: 1 };
  },

  /** Rates without manual overrides, so the Currency page can show what an override replaced. */
  getMarketFX() {
    const c = this._cache();
    return c && c.fx ? { ...this._FX_FALLBACK, ...c.fx } : { ...this._FX_FALLBACK };
  },

  /** True when this currency has a live (fetched) rate rather than an offline estimate. */
  hasLive(code) {
    const c = this._cache();
    return !!(c && c.fx && c.fx[code]);
  },

  convert(amount, from, to) {
    if (!amount || from === to) return amount || 0;
    const fx = this.getFX();
    // Rates are USD-based (1 USD = X currency)
    const inUSD = from === 'USD' ? amount : amount / (fx[from] || 1);
    return inUSD * (fx[to] || 1);
  },

  getGold() {
    const c = this._cache();
    const perOz = (c && c.metals && c.metals.gold) ? c.metals.gold : this._METAL_FALLBACK.gold;
    const perGram = perOz / 31.1035;
    const perTola = perGram * 11.6638; // 1 tola = 11.6638g (standard)
    return {
      perOz:   +perOz.toFixed(4),
      perGram: +perGram.toFixed(4),
      perTola: +perTola.toFixed(4),
      per10g:  +(perGram * 10).toFixed(4),
      currency: 'USD',
    };
  },

  getSilver() {
    const c = this._cache();
    const perOz = (c && c.metals && c.metals.silver) ? c.metals.silver : this._METAL_FALLBACK.silver;
    const perGram = perOz / 31.1035;
    const perTola = perGram * 11.6638;
    return {
      perOz:   +perOz.toFixed(4),
      perGram: +perGram.toFixed(4),
      perTola: +perTola.toFixed(4),
      currency: 'USD',
    };
  },

  goldInCurrency(currency = 'USD', unit = 'gram') {
    const g = this.getGold();
    const base = unit === 'oz' ? g.perOz : unit === 'tola' ? g.perTola : unit === '10g' ? g.per10g : g.perGram;
    return +this.convert(base, 'USD', currency).toFixed(2);
  },

  silverInCurrency(currency = 'USD', unit = 'gram') {
    const s = this.getSilver();
    const base = unit === 'oz' ? s.perOz : unit === 'tola' ? s.perTola : s.perGram;
    return +this.convert(base, 'USD', currency).toFixed(2);
  },

  // Nisab thresholds in a given currency
  /** Share of pure metal, read from what people type: 22K, 22K (916), 999 Fine, 925 Sterling. */
  metalPurity(purity) {
    const t = String(purity || '').toLowerCase();
    const k = t.match(/(\d{1,2}(?:\.\d+)?)\s*(?:k|ct|carat|karat)/);
    if (k && +k[1] > 0 && +k[1] <= 24) return +k[1] / 24;
    const f = t.match(/\b(\d{3,4})(?:\.\d+)?\b/);
    if (f) { const n = +f[1] / (f[1].length === 4 ? 10000 : 1000); if (n > 0.3 && n <= 1) return n; }
    return 1;
  },

  metalGrams(item) {
    let grams = parseFloat(item.weight) || 0;
    const unit = String(item.unit || item.weightUnit || 'g').toLowerCase();
    if (unit === 'tola') grams *= 11.6638;
    else if (unit === 'oz' || unit === 'troy oz') grams *= 31.1035;
    else if (unit === 'kg') grams *= 1000;
    else if (unit === 'lbs') grams *= 453.592;
    return grams;
  },

  /** Value at today's price for gold and silver. null = no market price here (platinum and others): use the typed value. */
  metalValue(item, currency = 'PKR') {
    const metal = String(item.metal || item.metalType || 'gold').toLowerCase();
    if (metal !== 'gold' && metal !== 'silver') return null;
    const price = metal === 'silver' ? this.silverInCurrency(currency, 'gram') : this.goldInCurrency(currency, 'gram');
    return this.metalGrams(item) * this.metalPurity(item.purity) * price;
  },

  nisab(type = 'silver', currency = 'PKR') {
    // Gold nisab: 87.48g (7.5 tola)
    // Silver nisab: 612.36g (52.5 tola)
    if (type === 'gold') {
      return Math.round(this.goldInCurrency(currency, 'gram') * 87.48);
    } else {
      return Math.round(this.silverInCurrency(currency, 'gram') * 612.36);
    }
  },

  formatPrice(usdAmount, currency = 'USD', decimals = 2) {
    const converted = this.convert(usdAmount, 'USD', currency);
    return converted.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: decimals });
  },

  networkAllowed() {
    try {
      if (typeof S !== 'undefined' && S.user && S.user.ratesNetworkEnabled === true) return true;
      return localStorage.getItem('vo_rates_network') === '1';
    } catch (e) { return false; }
  },

  setNetworkAllowed(on) {
    try {
      localStorage.setItem('vo_rates_network', on ? '1' : '0');
      if (typeof S !== 'undefined' && S.user) {
        S.user.ratesNetworkEnabled = !!on;
        if (typeof Store !== 'undefined') Store.save();
      }
    } catch (e) {}
  },

  async fetch() {
    if (!this.networkAllowed()) return false;
    try {
      const fxRes = await Promise.race([
        fetch('https://open.er-api.com/v6/latest/USD'),
        new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 6000))
      ]);

      let fx = null;
      if (fxRes.ok) {
        const fxData = await fxRes.json();
        if (fxData && fxData.rates) {
          fx = fxData.rates;
        }
      }

      let metals = null;
      const metalSources = [
        'https://api.metals.live/v1/spot',
        'https://data-asg.goldprice.org/dbXRates/USD',
      ];
      for (const src of metalSources) {
        try {
          const mRes = await Promise.race([
            fetch(src),
            new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 6000))
          ]);
          if (!mRes.ok) continue;
          const mData = await mRes.json();
          if (Array.isArray(mData)) {
            metals = {};
            mData.forEach(m => { if (m.metal && m.price) metals[m.metal] = m.price; });
          } else if (mData && mData.items && mData.items[0]) {
            // goldprice.org shape
            const item = mData.items[0];
            metals = {
              gold: item.xauPrice || item.currencies?.find?.(c => c.curr === 'USD')?.xauPrice,
              silver: item.xagPrice || item.currencies?.find?.(c => c.curr === 'USD')?.xagPrice,
            };
            if (!metals.gold && !metals.silver) metals = null;
          } else if (mData && typeof mData === 'object') {
            metals = mData;
          }
          if (metals && (metals.gold || metals.silver || metals.xau || metals.XAU)) {
            if (metals.xau && !metals.gold) metals.gold = metals.xau;
            if (metals.XAU && !metals.gold) metals.gold = metals.XAU;
            if (metals.xag && !metals.silver) metals.silver = metals.xag;
            break;
          }
          metals = null;
        } catch (e) {
          metals = null;
        }
      }

      const existing = this._cache() || {};
      const mergedMetals = metals || existing.metals || { ...this._METAL_FALLBACK };
      if (fx || mergedMetals) {
        this._save({
          fx: fx || existing.fx || null,
          metals: mergedMetals,
        });
        return true;
      }
    } catch(e) {
      // Network error — keep existing cache
    }
    return false;
  },

  async init() {
    if (this.isStale()) {
      await this.fetch();
    }
    if (typeof window !== 'undefined') {
      window._ratesEngineReady = true;
    }
  },
};

window.RatesEngine = RatesEngine;
