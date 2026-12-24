'use strict';
/* NetWorthHistory — daily net-worth snapshots + trend line */

const NetWorthHistory = (() => {
  const MAX_ENTRIES = 365;

  function _today() {
    return new Date().toISOString().slice(0, 10);
  }

  function _normalizeEntry(h) {
    if (!h) return null;
    const date = h.d || h.date;
    const value = typeof h.v === 'number' ? h.v : (typeof h.value === 'number' ? h.value : NaN);
    if (!date || isNaN(value)) return null;
    return { d: date, v: value, base: h.base || 'PKR' };
  }

  function _history() {
    if (!S.user) S.user = {};
    if (!Array.isArray(S.user.nwHistory)) S.user.nwHistory = [];
    return S.user.nwHistory;
  }

  function _currentValue() {
    try {
      if (typeof CurrencyEngine !== 'undefined' && CurrencyEngine.computeNetWorthPKR) {
        return CurrencyEngine.computeNetWorthPKR().nwPKR;
      }
    } catch (e) { /* fall through */ }
    return Number(S.user?.netWorth) || 0;
  }

  function record() {
    if (typeof S === 'undefined' || !S.unlocked) return null;
    const hist = _history();
    const today = _today();
    const value = _currentValue();
    const last = hist.length ? _normalizeEntry(hist[hist.length - 1]) : null;

    if (last && last.d === today) {
      hist[hist.length - 1] = { v: value, d: today, base: 'PKR' };
    } else {
      hist.push({ v: value, d: today, base: 'PKR' });
    }

    while (hist.length > MAX_ENTRIES) hist.shift();

    if (typeof Store !== 'undefined') Store.save();
    return { date: today, value };
  }

  function onUnlock() {
    try { record(); } catch (e) { console.warn('[NetWorthHistory] onUnlock', e); }
  }

  function _sortedPoints() {
    return _history()
      .map(_normalizeEntry)
      .filter(Boolean)
      .sort((a, b) => a.d.localeCompare(b.d));
  }

  /** One quiet line, first day to today; the figures beside it carry the meaning. */
  function chartHtml() {
    const pts = _sortedPoints();
    if (pts.length < 2) return '';
    const vals = pts.map(p => p.v);
    const min = Math.min(...vals), range = Math.max(...vals) - min || 1;
    const line = pts.map((p, i) => ((i / (pts.length - 1)) * 600).toFixed(1) + ',' + (52 - ((p.v - min) / range) * 48).toFixed(1)).join(' ');
    return '<svg class="lg-trend" viewBox="0 0 600 56" preserveAspectRatio="none" role="img" aria-label="Net worth over ' + pts.length + ' days"><polyline points="' + line + '" fill="none" vector-effect="non-scaling-stroke"/></svg>';
  }

  return {
    record,
    onUnlock,
    chartHtml,
    MAX_ENTRIES,
  };
})();

window.NetWorthHistory = NetWorthHistory;
