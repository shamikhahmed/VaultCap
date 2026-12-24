'use strict';
/* Ledger — the parts of the private-ledger look that need markup rather than CSS (css/ledger.css):
 *  - U.money / U.fmtCur give exact figures; here they are set in type (smaller pence)
 *  - every page header: plain title, then the exact figure, then one line of context
 *  - the amount column of a row, and one "more" button in place of a line of icons
 *  - the desktop inspector column, which also holds record details instead of a dialog
 * Reads S only. Nothing here is stored. */

const Ledger = (() => {
  const esc = (s) => escHtml(s);
  const cur = () => (S.user && S.user.currency) || 'PKR';
  const list = (k) => {
    const all = Array.isArray(S[k]) ? S[k] : [];
    return typeof ContextSwitcher !== 'undefined' && ['banks', 'cards', 'cash', 'investments', 'assets', 'loans'].includes(k) ? ContextSwitcher.filter(all) : all;
  };
  const inCur = (n, c) => CurrencyEngine.convert(+n || 0, c || cur(), cur());
  const sum = (arr, f, c) => arr.reduce((a, x) => a + inCur(f(x), c ? c(x) : x.currency), 0);
  const many = (n, one, plural) => n + ' ' + (n === 1 ? one : (plural || one + 's'));

  /** Exact figure with the pence set smaller. */
  function fig(n, c) {
    const t = U.money(n, c || cur()), i = t.lastIndexOf('.');
    return i > 0 && t.length - i === 3 ? esc(t.slice(0, i)) + '<small>' + t.slice(i) + '</small>' : esc(t);
  }

  /** A stored YYYY-MM-DD as the reader's own words. */
  function day(d) {
    const x = new Date(String(d || '').slice(0, 10) + 'T12:00:00');
    return isNaN(x) ? esc(d || '') : x.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  /** Initials in a plain circle, for a person. */
  function mono(name, size) {
    const p = String(name || '').trim().split(/\s+/).filter(Boolean);
    const t = !p.length ? '?' : p.length === 1 ? p[0].slice(0, 2) : p[0][0] + p[p.length - 1][0];
    return `<div class="fam-av" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.36)}px">${esc(t.toUpperCase())}</div>`;
  }

  const star = (on) => (on ? ' <span class="lg-star" role="img" aria-label="Favourite">' + VC.icon('star', 12) + '</span>' : '');

  /** Amount column of a record row: own currency, and the display currency below when it differs. */
  function amt(n, c, note) {
    if (n === '' || n == null || isNaN(+n)) return '';
    const own = (c || cur()).toUpperCase();
    const sub = note != null ? note : own !== cur() ? '≈ ' + U.money(inCur(n, own), cur()) : '';
    return '<div class="entry-amt"><span class="sens">' + esc(U.money(+n, own)) + '</span>' + (sub ? '<small class="sens">' + sub + '</small>' : '') + '</div>';
  }

  /* ── Page figures ── */
  const byKey = (arr, key, f) => {
    const m = {};
    arr.forEach((x) => { const k = key(x) || 'Other'; m[k] = (m[k] || 0) + f(x); });
    return Object.entries(m).filter((e) => e[1]).sort((a, b) => b[1] - a[1]);
  };
  const loanLeft = (type) => sum(list('loans').filter((l) => l.type === type), (l) => CurrencyEngine.loanRemaining(l));
  const assetVal = (a) => CurrencyEngine.convert(CurrencyEngine.assetValuePKR(a), 'PKR', cur());
  const counted = (n, one, plural) => ({ note: n ? many(n, one, plural) : '' });
  const PAGES = {
    banks() {
      const d = list('banks');
      return { n: d.length ? sum(d, (b) => b.balance) : null, note: d.length ? many(d.length, 'account') : '', lines: byKey(d, (b) => U.cname(b.country), (b) => inCur(b.balance, b.currency)) };
    },
    cash() {
      const d = list('cash');
      return { n: d.length ? sum(d, (c) => c.amount) : null, note: d.length ? 'On hand in ' + many(d.length, 'place') : '', lines: byKey(d, (c) => c.location, (c) => inCur(c.amount, c.currency)) };
    },
    investments() {
      const d = list('investments'), now = sum(d, (i) => i.currentValue);
      return { n: d.length ? now : null, note: d.length ? 'Current value of ' + many(d.length, 'holding') : '', lines: byKey(d, (i) => i.type, (i) => inCur(i.currentValue, i.currency)) };
    },
    bonds() {
      const d = list('bonds'), f = (b) => (b.quantity || 1) * (b.faceValue || b.amount || 0);
      return { n: d.length ? sum(d, f) : null, note: d.length ? 'Face value of ' + many(d.length, 'holding') : '', lines: byKey(d, (b) => b.name, (b) => inCur(f(b), b.currency)) };
    },
    assets() {
      const d = list('assets');
      return { n: d.length ? d.reduce((a, x) => a + assetVal(x), 0) : null, note: d.length ? many(d.length, 'item') : '', lines: byKey(d, (x) => (typeof ASSET_TYPES_MAP !== 'undefined' && ASSET_TYPES_MAP[x.assetType] || {}).label, assetVal) };
    },
    loans() {
      const lent = loanLeft('lent'), owe = loanLeft('borrowed'), d = list('loans');
      return { n: d.length ? lent - owe : null, note: !d.length ? '' : lent >= owe ? 'Net owed to you' : 'Net you owe', lines: [['Owed to you', lent], ['You owe', -owe]].filter((x) => x[1]) };
    },
    expenses() {
      const d = list('expenses').filter((e) => e.active !== false);
      const m = (e) => inCur(typeof Bills !== 'undefined' ? Bills._monthlyAmount(e) : e.amount, e.currency);
      const t = d.reduce((a, e) => a + m(e), 0);
      return { n: list('expenses').length ? t : null, note: 'A month across ' + many(d.length, 'active payment'), lines: byKey(d, (e) => e.category, m) };
    },
    cards() {
      const d = list('cards').filter((c) => !c.archived), w = d.filter((c) => (S.wallet || []).includes(c.id)).length;
      return { note: d.length ? many(d.length, 'card') + (w ? ', ' + w + ' with you today' : '') : '' };
    },
    'assets-home'() {
      const i = list('investments'), a = list('assets'), b = list('bonds');
      return { n: i.length + a.length + b.length ? (PAGES.investments().n || 0) + (PAGES.assets().n || 0) + (PAGES.bonds().n || 0) : null, note: 'Investments, bonds and property' };
    },
    documents: () => counted(list('documents').length, 'document'),
    sims: () => counted(list('sims').length, 'SIM'),
    emails: () => counted(list('emails').length, 'address', 'addresses'),
    digital: () => counted(list('digital').length, 'account'),
    friends: () => counted(list('friends').length, 'contact'),
    payids: () => counted(list('payids').length, 'handle'),
    bc: () => counted(list('bc').length, 'circle'),
    remits() {
      const y = String(new Date().getFullYear()), d = list('remits').filter((r) => String(r.date || '').startsWith(y));
      return { n: list('remits').length ? sum(d, (r) => r.sent, (r) => r.sentCur) : null, note: 'Sent in ' + y + ' over ' + many(d.length, 'transfer') };
    },
    giving() {
      const y = String(new Date().getFullYear()), d = list('giving').filter((g) => g.status !== 'pledged' && String(g.date || '').startsWith(y));
      return { n: list('giving').length ? sum(d, (g) => g.amount) : null, note: 'Given in ' + y };
    },
  };
  const info = (pg) => { try { return PAGES[pg] ? PAGES[pg]() : null; } catch (e) { return null; } };

  /** Writes the figure under the title bar of the open page. */
  function head() {
    const page = document.getElementById('pg-' + S.currentPage), bar = page && page.querySelector(':scope > .ph');
    if (!bar || S.currentPage === 'dashboard') return;
    const i = info(S.currentPage);
    let el = page.querySelector(':scope > .lg-fig');
    const html = i ? (i.n != null ? '<span class="lg-fig__n sens">' + fig(i.n) + '</span>' : '') + (i.note ? '<span class="lg-fig__note">' + esc(i.note) + '</span>' : '') : '';
    if (!html) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('div'); el.className = 'lg-fig'; bar.after(el); }
    if (el.innerHTML !== html) el.innerHTML = html;
  }

  /* ── Coming up: bills, renewals, expiries, alerts and reminders in one list ── */
  function due(days) {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const left = (d) => { const x = new Date(d); if (isNaN(x)) return null; x.setHours(0, 0, 0, 0); return Math.round((x - today) / 86400000); };
    const out = [];
    if (typeof Bills !== 'undefined') Bills._collectUpcoming(days).forEach((b) => out.push({ ic: b.icon, t: b.name, s: b.category, d: left(b.due), a: U.money(b.amount, b.currency), act: b.source === 'bill' ? "Bills.edit('" + U.actId(b.id) + "')" : "R.goto('expenses')" }));
    list('cards').forEach((c) => {
      const p = String(c.expiry || '').split('/');
      if (p.length !== 2 || c.archived) return;
      out.push({ ic: 'card', t: c.cardName || 'Card', s: 'Card expires', d: left(new Date(2000 + (+p[1] % 100), +p[0], 0)), act: "Dash.openExpiring('card','" + U.actId(c.id) + "')" });
    });
    (S.documents || []).forEach((x) => {
      const e = typeof docExpiry === 'function' ? docExpiry(x) : (x.expiryDate || x.expiry);
      const sc = typeof DOC_SCHEMAS !== 'undefined' && DOC_SCHEMAS[x.docType];
      if (e) out.push({ ic: 'id-card', t: (sc && sc.label) || x.title || 'Document', s: (x.holderName ? x.holderName + ', ' : '') + 'expires', d: left(e), act: "Dash.openExpiring('doc','" + U.actId(x.id) + "')" });
    });
    (S.alerts || []).filter((a) => !a.dismissed && a.dueDate).forEach((a) => out.push({ ic: 'bell', t: a.title || a.name || 'Alert', s: 'Alert', d: left(a.dueDate), act: "R.goto('alerts')" }));
    (S.reminders || []).filter((r) => !r.done && r.dueDate).forEach((r) => out.push({ ic: 'bell', t: r.title || r.name || 'Reminder', s: 'Reminder', d: left(r.dueDate), act: "R.goto('reminders')" }));
    return out.filter((x) => x.d != null && x.d <= days && x.d >= -30).sort((a, b) => a.d - b.d);
  }
  const when = (d) => (d < 0 ? many(-d, 'day') + ' overdue' : d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : 'In ' + d + ' days');

  function dueRow(x) {
    return '<button type="button" class="lg-row" data-act="' + x.act + '"><span class="lg-row__ic" aria-hidden="true">' + VC.iconKey(x.ic || 'calendar', 18) + '</span>' +
      '<span class="lg-row__b"><b>' + esc(x.t) + '</b><small>' + esc(x.s || '') + '</small></span>' +
      '<span class="lg-row__v">' + (x.a ? '<span class="sens">' + esc(x.a) + '</span>' : '') + '<small class="' + (x.d <= 7 ? 'is-soon' : '') + '">' + when(x.d) + '</small></span></button>';
  }

  /** Plain ruled row: title, optional second line, value on the right. */
  function row({ ic, t, s, v, act, sens, cls }) {
    const inner = (ic ? '<span class="lg-row__ic" aria-hidden="true">' + VC.icon(ic, 18) + '</span>' : '') +
      '<span class="lg-row__b"><b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</span>' +
      (v != null && v !== '' ? '<span class="lg-row__v"><span' + (sens ? ' class="sens"' : '') + '>' + v + '</span></span>' : '') +
      (act ? '<i class="lg-chev" aria-hidden="true"></i>' : '');
    return act ? '<button type="button" class="lg-row ' + (cls || '') + '" data-act="' + act + '">' + inner + '</button>' : '<div class="lg-row ' + (cls || '') + '">' + inner + '</div>';
  }
  const section = (title, body, link) => '<section class="lg-sec"><div class="lg-sec__h"><h2>' + title + '</h2>' + (link || '') + '</div>' + body + '</section>';
  const defs = (rows) => '<dl class="lg-defs">' + rows.map(([k, v]) => '<div><dt>' + esc(k) + '</dt><dd class="sens">' + esc(U.money(v, cur())) + '</dd></div>').join('') + '</dl>';

  /* ── Inspector column (1180px and up) ── */
  const wide = window.matchMedia('(min-width:1180px)');
  function inspector() {
    const el = document.getElementById('lgInspector');
    if (!el) return;
    if (!wide.matches || !S.unlocked) { el.innerHTML = ''; return; }
    const pg = S.currentPage, i = info(pg), soon = due(60);
    let h = '';
    if (i && i.lines && i.lines.length) h += section('Breakdown', defs(i.lines.slice(0, 8)));
    if (pg !== 'dashboard' && soon.length) h += section('Coming up', soon.slice(0, 5).map(dueRow).join(''));
    const act = (S.activity || []).slice(0, pg === 'dashboard' ? 8 : 5);
    if (act.length) h += section('Recent activity', '<ol class="lg-log">' + act.map((a) => '<li><span>' + esc(a.a || 'Activity') + '</span><time>' + esc(Activity.ago(a.t)) + '</time></li>').join('') + '</ol>', '<button type="button" class="lg-link" data-act="R.goto(\'timeline\')">All</button>');
    const hp = typeof VaultHealth !== 'undefined' ? VaultHealth.score() : null;
    if (hp != null && !['security', 'dashboard'].includes(pg)) h += section('Vault', row({ t: 'Security', v: hp + '%', act: "R.goto('security')" }) + row({ t: 'Last backup', v: S.user && S.user.lastBackup ? new Date(S.user.lastBackup).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Never', act: "ActHelpers.gotoSettingsTab('backup')" }));
    if (el.innerHTML !== h) el.innerHTML = h;
  }

  /** A record's details open in the inspector column on a wide screen; forms stay sheets. */
  function dock(modal, overlay) {
    const body = document.getElementById('mBody');
    const on = wide.matches && !!S.unlocked && !!body.querySelector('.dr') && !body.querySelector('input,select,textarea');
    overlay.classList.toggle('lg-docked', on);
    modal.setAttribute('aria-modal', on ? 'false' : 'true');
    document.body.classList.toggle('lg-has-dock', on);
    return on;
  }

  /** The visible "more" button of a row: a menu made from the row's own actions. */
  function more() { return '<button type="button" class="icb lg-more" aria-label="More actions" aria-haspopup="menu" data-act="Ledger.menu(this)">' + VC.icon('more', 18) + '</button>'; }
  function menu(btn) {
    const items = [...btn.parentElement.querySelectorAll('.icb:not(.lg-more)')].map((b) => ({
      label: b.getAttribute('aria-label') || b.title || (b.classList.contains('fav') ? 'Favourite' : 'Open'),
      html: (b.querySelector('svg') || { outerHTML: '' }).outerHTML, destructive: b.classList.contains('del'), action: () => b.click(),
    }));
    const r = btn.getBoundingClientRect();
    showContextMenu(r.right - 224, r.bottom + 4, items);
  }

  let queued = 0;
  /** now: write the figure straight away (a page is opening), so nothing below it moves a frame later. */
  function sync(now) {
    if (now && S.unlocked) head();
    if (queued) return;
    queued = requestAnimationFrame(() => { queued = 0; if (S.unlocked) { head(); inspector(); } });
  }
  wide.addEventListener('change', () => { const o = document.getElementById('overlay'); if (o && o.classList.contains('lg-docked')) Modal.close(); sync(); });
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('.entry-body');
    if (!b || e.target.closest('[data-act],button,a,input,label,summary')) return;
    const first = b.closest('.entry-main')?.querySelector('.entry-acts .icb:not(.lg-more):not(.fav):not(.del)');
    if (first && /\.(detail|openDetail|edit)\(|_editEntity\(/.test(first.dataset.act || '')) first.click();
  });

  /** A stored photo, full screen above any open sheet. Closes on a tap or Escape. */
  function photo(b64, alt) {
    const back = document.activeElement, v = document.createElement('div');
    v.className = 'lg-photo';
    v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('aria-label', alt);
    const img = document.createElement('img'); img.src = 'data:image/jpeg;base64,' + b64; img.alt = alt;
    const x = document.createElement('button'); x.type = 'button'; x.className = 'lg-photo__x'; x.textContent = 'Close';
    v.append(img, x);
    const shut = () => { window.removeEventListener('keydown', key, true); v.remove(); if (back && back.focus) back.focus({ preventScroll: true }); };
    const key = (e) => {
      if (!v.isConnected) { window.removeEventListener('keydown', key, true); return; }
      if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); shut(); } else if (e.key === 'Tab') { e.preventDefault(); x.focus(); }
    };
    v.addEventListener('click', shut); window.addEventListener('keydown', key, true);
    document.body.appendChild(v); x.focus({ preventScroll: true });
  }

  return { photo, fig, amt, star, day, mono, info, head, due, dueRow, row, section, defs, inspector, dock, more, menu, sync, many, when };
})();
window.Ledger = Ledger;
