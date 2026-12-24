'use strict';
/* U (utils), entityDefaults, formatNumberInput */

/** Escape text for safe HTML interpolation (global for inline handlers). */
function escHtml(str) {
  return String(str ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
window.escHtml = escHtml;

/** Document expiry — canonical field is expiryDate; legacy expiry supported. */
function docExpiry(d) {
  if (!d) return '';
  return d.expiryDate || d.expiry || '';
}
window.docExpiry = docExpiry;

function escAttr(str) { return escHtml(str); }
window.escAttr = escAttr;

/** Reject non-policy ids for Act / data-act string interpolation. */
function actId(id) {
  return (typeof IdPolicy !== 'undefined') ? IdPolicy.actId(id) : (/^[A-Za-z0-9_-]{1,64}$/.test(String(id ?? '')) ? String(id) : '');
}
window.actId = actId;

const U = {
  esc: escHtml,
  escAttr,
  fv: escAttr,
  actId,
  /** Generates a unique entity ID prefixed with 'i' using timestamp and random suffix. */
  id:       () => (typeof IdPolicy !== 'undefined' ? IdPolicy.newId() : ('i' + Date.now() + Math.random().toString(36).slice(2, 5))),
  cname:    c  => COUNTRIES.find(x => x.c === c)?.n || c,
  phone:    c  => COUNTRIES.find(x => x.c === c)?.p || '+0',
  fmt:      n  => new Intl.NumberFormat().format(n || 0),
  curSym:   c  => CUR_SYM[(c || 'GBP').toUpperCase()] || ((c || 'GBP').toUpperCase() + ' '),
  /** Exact amount in its own currency: sign, symbol, grouped digits, and pence where the currency has them. */
  money(n, cur) {
    cur = (cur || (typeof S !== 'undefined' && S.user && S.user.currency) || 'GBP').toUpperCase();
    n = +n || 0;
    const whole = /^(PKR|JPY|KRW|VND|IDR|CLP|ISK|UGX|XAF|XOF|PYG|RWF|KMF|GNF|DJF|BIF|VUV|XPF)$/.test(cur);
    const coin = /^(BTC|ETH|USDT)$/.test(cur);
    const digits = Math.abs(n).toLocaleString('en-US', whole ? { maximumFractionDigits: 0 } : { minimumFractionDigits: 2, maximumFractionDigits: coin ? 8 : 2 });
    return (n < 0 && /[1-9]/.test(digits) ? '−' : '') + U.curSym(cur) + digits;
  },
  /** Exact amount already in the display currency; the sign is left to the caller. */
  fmtDisplay: (n, cur) => U.money(Math.abs(n || 0), cur),
  /** Exact display-currency amount from a PKR-base value. */
  fmtCur(pkr, cur) {
    cur = (cur || (typeof S !== 'undefined' && S.user && S.user.currency) || 'GBP').toUpperCase();
    return U.money(typeof CurrencyEngine !== 'undefined' ? CurrencyEngine.fromBase(pkr || 0, cur) : pkr, cur);
  },
  expSt(e) {
    if (!e) return 'ok';
    const [m, y] = e.split('/');
    const d = new Date(2000 + parseInt(y), parseInt(m) - 1, 1);
    const mo = (d.getFullYear() - new Date().getFullYear()) * 12 + (d.getMonth() - new Date().getMonth());
    if (mo < 0) return 'err'; if (mo < 3) return 'err'; if (mo < 6) return 'warn'; return 'ok';
  },
  expBadge(e) {
    const s = U.expSt(e); if (!e) return '';
    if (s === 'err')  return '<span class="badge b-err">Exp</span>';
    if (s === 'warn') return '<span class="badge b-warn">Soon</span>';
    return '<span class="badge b-ok">Valid</span>';
  },
  /** Returns a coloured HTML P&L string showing gain/loss amount and percentage. */
  pnl(inv, cur) {
    if (!inv || !cur) return '—';
    const d = cur - inv, p = ((d / inv) * 100).toFixed(1), s = d >= 0 ? '+' : '';
    return `<span style="color:${d >= 0 ? 'var(--ok)' : 'var(--err)'}">${s}${U.fmt(Math.round(d))} (${s}${p}%)</span>`;
  },
  /** Home country: the user's own, else the device region, else US. Never a hard-coded market. */
  homeCC:      () => (S.user && S.user.country) || ((((typeof navigator !== 'undefined' && navigator.language) || '').match(/-([A-Z]{2})$/i) || [])[1] || 'US').toUpperCase(),
  countries:   (sel) => { const h = sel || U.homeCC(); return COUNTRIES.map(c => `<option value="${c.c}"${c.c === h ? ' selected' : ''}>${c.n}</option>`).join(''); },
  /** Currency options with the user's own currency pre-selected (list is alphabetical, so the first entry must never be the default). */
  currencies:  (sel) => { const h = (sel || (typeof S !== 'undefined' && S.user && S.user.currency) || (typeof countryCurrency === 'function' ? countryCurrency(U.homeCC()) : 'USD')).toUpperCase(); return CURRENCIES.map(c => `<option value="${c}"${c === h ? ' selected' : ''}>${c}</option>`).join(''); },
  /** Countries the person chose: home first, then S.user.secondaryCountries. `extra` (a record's own
      country, or the one picked in the form) goes to the front so its entries are never missing. */
  pickCountries: (extra) => [...new Set([extra, U.homeCC(), ...((S.user && S.user.secondaryCountries) || [])].filter(c => c && c !== 'OTHER' && c !== 'ALL'))],
  /** Country choices limited to those countries, ending with "Another country…". */
  countriesScoped: (sel) => {
    // Nobody has chosen a country yet: there is nothing to narrow to.
    if (!S.user || (!S.user.country && !(S.user.secondaryCountries || []).length)) return U.countries(sel || U.homeCC());
    const own = U.pickCountries(sel), h = sel || U.homeCC();
    const known = own.filter(c => COUNTRIES.some(x => x.c === c));
    if (sel === 'OTHER') known.push('OTHER');
    return known.map(c => `<option value="${U.esc(c)}"${c === h ? ' selected' : ''}>${U.esc(U.cname(c))}</option>`).join('') + '<option value="__all__">Another country…</option>';
  },
  /** Sets a country <select>, adding the choice when a scoped list does not hold it (a record from elsewhere). */
  setCC: (id, cc) => {
    const el = document.getElementById(id);
    if (!el || !cc) return;
    if (![...el.options].some(o => o.value === cc)) el.insertAdjacentHTML('afterbegin', `<option value="${U.esc(cc)}">${U.esc(U.cname(cc))}</option>`);
    el.value = cc;
    el.dataset.prev = cc;
  },
  /** Handles "Another country…" in a scoped <select>: keeps the previous choice and asks for one, for this record
      only. Returns the country now selected, or '' while asking; picking one sends a new change event. */
  ccPicked: (el) => {
    if (el.value !== '__all__') { el.dataset.prev = el.value; return el.value; }
    const keep = el.dataset.prev || (el.querySelector('option[selected]') || {}).value || U.homeCC();
    el.value = keep;
    Wallet.askCountry({ quiet: true, add: true }).then(c => { if (c && el.isConnected) { U.setCC(el.id, c); el.dispatchEvent(new Event('change', { bubbles: true })); } });
    return '';
  },
  /** Entries for one picker as {n, c}. cc: nothing → the countries the person chose; a code or list → those;
      'ALL' → every country; '' → the short built-in list. Global services ('OTHER') always stay. */
  pickRows: (kind, cc) => {
    const cur = (list, get) => list.map(x => { const n = get(x); return (LOOKUP_CC[n] || ['OTHER']).map(c => ({ n, c })); }).flat();
    const smart = k => (typeof SMART_DB !== 'undefined' && SMART_DB[k] ? SMART_DB[k].map(x => ({ n: x.name, c: x.country || 'OTHER' })) : []);
    const src = {
      bank:   () => [BANKS_DB.concat(smart('banks')), typeof WorldBanks !== 'undefined' && WorldBanks],
      card:   () => [cur(CARDS_DB, c => c.n).concat(smart('cards')), typeof WorldCards !== 'undefined' && WorldCards],
      broker: () => [cur(BROKERS_DB, n => n), typeof WorldBrokers !== 'undefined' && WorldBrokers],
      sub:    () => [cur(SUBS_DB, s => s.n), typeof WorldSubs !== 'undefined' && WorldSubs],
      net:    () => [NETWORKS_DB.concat((typeof SMART_DB !== 'undefined' && SMART_DB.sims || []).filter(x => x.country).map(x => ({ n: x.network, c: x.country }))), typeof WorldCarriers !== 'undefined' && WorldCarriers],
      dig:    () => [cur(COMMON_SERVICES.concat(DIGITAL_SVCS), n => n), typeof WorldSubs !== 'undefined' && WorldSubs],
    }[kind];
    if (!src) return [];
    const [base, world] = src();
    if (world && !world.rows) world.load();
    const all = cc === '' ? base : base.concat(((world && world.rows) || []).map(r => ({ n: r[0], c: r[1] })));
    const want = cc === undefined ? U.pickCountries() : Array.isArray(cc) ? cc : [cc];
    const order = cc === 'ALL' || cc === '' ? null : new Map([...want, 'OTHER'].map((c, i) => [c, i]));
    const seen = new Set(), out = [];
    for (const r of all) {
      const k = r.n.toLowerCase() + (order ? '' : '|' + r.c);
      if ((order && !order.has(r.c)) || seen.has(k)) continue;
      seen.add(k); out.push(r);
    }
    return order ? out.sort((a, b) => order.get(a.c) - order.get(b.c)) : out;
  },
  /** <option>s for a picker; the country is shown beside the name once more than one is in play. */
  pickOpts:    (kind, cc) => {
    const rows = U.pickRows(kind, cc);
    const multi = new Set(rows.map(r => r.c).filter(c => c !== 'OTHER')).size > 1;
    const names = {};
    return rows.map(r => {
      const c = multi && r.c !== 'OTHER' ? (names[r.c] || (names[r.c] = U.esc(U.cname(r.c)))) : '';
      return `<option value="${U.esc(r.n)}"${c ? ` label="${c}"` : ''}>`;
    }).join('');
  },
  /** <datalist> that ComboPicker keeps scoped to the chosen countries, never anyone else's. */
  pickList:    (id, kind, cc) => `<datalist id="${id}" data-pick="${kind}" data-cc="${U.esc(cc || '')}">${U.pickOpts(kind, U.pickCountries(cc))}</datalist>`,
  /** Banks, cards, brokers, subscriptions and wallets/services. No argument → the person's own countries. */
  bankOpts:    cc => U.pickOpts('bank', cc),
  cardOpts:    cc => U.pickOpts('card', cc),
  brokerOpts:  cc => U.pickOpts('broker', cc),
  subOpts:     cc => U.pickOpts('sub', cc),
  digOpts:     cc => U.pickOpts('dig', cc),
  netOpts:     cc => U.pickOpts('net', cc || undefined),
  /** Email providers: curated EMAIL_PROVIDERS, then country locals + global OTHER. */
  emailOpts:   cc => {
    const base = EMAIL_PROVIDERS.map(p => ({ n: p.n }));
    const W = typeof WorldEmails !== 'undefined' ? WorldEmails : null;
    return (W ? WorldCatalog.merge(base, W, cc || U.homeCC()) : base).map(b => `<option value="${U.esc(b.n)}">`).join('');
  },
  /** Major cities for a country (Assets location, address forms). Empty until WorldCities loads. */
  cityOpts:    cc => {
    const W = typeof WorldCities !== 'undefined' ? WorldCities : null;
    if (!W || !cc) return '';
    if (!W.rows) W.load();
    return W.forCountry(cc).map(b => `<option value="${U.esc(b.n)}">`).join('');
  },
  /** Copies text to clipboard (Clipboard API with execCommand fallback) and shows a toast. */
  copy(text, label = '') {
    const secs = (typeof S !== 'undefined' && S.clipSecs) || 30;
    // iOS app: native pasteboard item with expiry + localOnly (no Universal Clipboard sync)
    if (window.VaultNative && VaultNative.isNative && VaultNative.isNative()) {
      VaultNative.copySecure({ text: String(text || ''), seconds: secs });
      Toast.show((label || 'Value') + ' copied — clears in ' + secs + 's', 'success');
      return;
    }
    // Try modern Clipboard API first, fall back to execCommand
    const doCopy = () => {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(text).catch(() => _legacyCopy(text));
      } else {
        _legacyCopy(text);
      }
    };
    function _legacyCopy(t) {
      const ta = document.createElement('textarea');
      ta.value = t; ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0;width:1px;height:1px';
      document.body.appendChild(ta); ta.focus(); ta.select();
      try { document.execCommand('copy'); } catch(e) {}
      document.body.removeChild(ta);
    }
    doCopy();
    Toast.show((label || 'Value') + ' copied — clears in ' + secs + 's', 'success');
    // Auto-clear clipboard after configured delay
    _scheduleClipClear();
  },
  /** Temporarily reveals a masked secret in an element and copies it to clipboard, then re-masks after 5s. */
  reveal(elId, secret, label = '') {
    const el = document.getElementById(elId); if (!el) return;
    const orig = el.textContent; el.textContent = secret; U.copy(secret, label);
    setTimeout(() => { el.textContent = orig; }, 5000);
  },
  tags(sel) {
    if (!sel) sel = [];
    const defaults = ['Personal','Business','Primary','Secondary','Joint','Emergency','Savings','Travel','Islamic','Backup','Crypto','Family'];
    const all = [...defaults, ...(S.tags || [])].filter((v, i, a) => v && a.indexOf(v) === i);
    let html = '<div class="tags" id="tagPick">';
    all.forEach(t => { const safe = escHtml(t); html += `<span class="tag${sel.indexOf(t) >= 0 ? ' on' : ''}" data-act="ActHelpers.classToggle(this,'on')">${safe}</span>`; });
    html += '</div>';
    html += '<div style="display:flex;gap:7px;margin-top:7px">';
    html += '<input class="inp vc-ix-5" id="custTagIn" placeholder="Add tag..." data-act-keydown="if(event.key===\'Enter\')U.addTag()">';
    html += '<button type="button" class="btn btn-g btn-sm" data-act="U.addTag()">+</button></div>';
    return html;
  },
  addTag() {
    const i = document.getElementById('custTagIn'); const v = i.value.trim(); if (!v) return;
    if (!S.tags.includes(v)) S.tags.push(v);
    const p = document.getElementById('tagPick');
    if (p) { const sp = document.createElement('span'); sp.className = 'tag on'; sp.textContent = v; sp.onclick = function() { this.classList.toggle('on'); }; p.appendChild(sp); }
    i.value = ''; Store.save();
  },
  getTags: () => [...document.querySelectorAll('#tagPick .tag.on')].map(t => t.textContent.trim()),
  icb(icon, opts = {}) {
    const onclick = opts.onclick || '';
    const ariaLabel = opts.ariaLabel || opts.label || '';
    const title = opts.title || '';
    const extra = opts.class || '';
    const size = opts.size || 16;
    const text = opts.text || '';
    const iconHtml = text || ((typeof VC !== 'undefined' && VC.icon) ? VC.icon(icon, size) : '');
    const base = extra.includes('wc-act-btn') ? '' : 'icb';
    const cls = [base, extra].filter(Boolean).join(' ');
    let attrs = `type="button" class="${cls}"`;
    if (ariaLabel) attrs += ` aria-label="${escAttr(ariaLabel)}"`;
    if (title) attrs += ` title="${escAttr(title)}"`;
    if (onclick) attrs += ` data-act="${onclick}"`;
    return `<button ${attrs}>${iconHtml}</button>`;
  },
  actsViewEditDel(prefix, id, view = 'detail') {
    const q = `'${actId(id)}'`;
    return this.icb('eye', { onclick: `${prefix}.${view}(${q})`, ariaLabel: 'View details' }) + this.actsEditDel(prefix, id);
  },
  actsEditDel(prefix, id) {
    const q = `'${actId(id)}'`;
    return this.icb('pencil', { onclick: `${prefix}.edit(${q})`, ariaLabel: 'Edit' })
      + this.icb('trash', { onclick: `${prefix}.del(${q})`, ariaLabel: 'Delete', class: 'del' })
      + (typeof Ledger !== 'undefined' ? Ledger.more() : '');
  },
  drRow: (label, val, secret = '') => {
    // Details list what is recorded; an empty field is left out rather than shown as a dash.
    if (!secret && ['', '-', '—'].includes(String(val ?? '').trim())) return '';
    const lid = String(label).replace(/\W/g, '');
    const safeLabel = escHtml(label);
    const safeVal = escHtml(val);
    const secJs = secret ? String(secret).replace(/\\/g, '\\\\').replace(/'/g, "\\'") : '';
    return `<div class="dr"><div class="dk">${safeLabel}</div><div class="dv"><span id="dr-${lid}" class="sens">${safeVal}</span>${secret ? U.icb('eye', { onclick: `U.reveal('dr-${lid}','${secJs}','${safeLabel.replace(/'/g, "\\'")}')`, ariaLabel: 'Reveal', size: 14 }) : ''}</div></div>`;
  },
  loginFields: (obj = {}) => `<div class="fr">
    <div class="fg"><label class="fl">App / Web Username</label><input class="inp" id="lf-user" value="${escAttr(obj.username||'')}" placeholder="Username"></div>
    <div class="fg"><label class="fl">Password Hint</label><input class="inp" id="lf-pwd" value="${escAttr(obj.pwdHint||'')}" placeholder="e.g. 'Email+DOB'"></div>
  </div><div class="fr">
    <div class="fg"><label class="fl">App PIN / Passcode</label><input class="inp" id="lf-pin" type="password" value="${escAttr(obj.appPin||'')}" placeholder="App PIN"></div>
    <div class="fg"><label class="fl">2FA Method</label><select class="inp" id="lf-2fa"><option value="">None</option><option value="SMS">SMS</option><option value="Authenticator">Authenticator</option><option value="Email">Email</option><option value="Hardware Key">Hardware Key</option></select></div>
  </div>`,
  getLF:  () => ({ username: document.getElementById('lf-user')?.value.trim(), pwdHint: document.getElementById('lf-pwd')?.value.trim(), appPin: document.getElementById('lf-pin')?.value.trim(), twoFA: document.getElementById('lf-2fa')?.value }),
  setLF(obj) { setTimeout(() => { const t = document.getElementById('lf-2fa'); if (t) t.value = obj.twoFA || ''; }, 60); },
  numInput(el, currency) {
    if (!el) return;
    el.addEventListener('input', () => { formatNumberInput(el, currency || S.user.currency || 'PKR'); U.showWords(el, currency); });
    U.showWords(el, currency);
  },
  numInWords(n, currency) {
    if (!n || isNaN(n)) return '';
    const num = Math.round(Math.abs(parseFloat(String(n).replace(/,/g,''))));
    if (num === 0) return '';
    const ones = ['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine',
      'Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'];
    const tens = ['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
    const toHundred = x => x < 20 ? ones[x] : tens[Math.floor(x/10)] + (x%10 ? ' ' + ones[x%10] : '');
    const cur = (currency || S.user?.currency || '').toUpperCase();
    const isPKR = cur === 'PKR' || cur === 'RS' || cur === 'RS.' || cur === '';
    if (isPKR && num >= 100) {
      const crore = Math.floor(num / 10000000);
      const lakh  = Math.floor((num % 10000000) / 100000);
      const thou  = Math.floor((num % 100000) / 1000);
      const hund  = Math.floor((num % 1000) / 100);
      const rem   = num % 100;
      const parts = [];
      if (crore) parts.push(toHundred(crore) + ' Crore');
      if (lakh)  parts.push(toHundred(lakh)  + ' Lakh');
      if (thou)  parts.push(toHundred(thou)  + ' Thousand');
      if (hund)  parts.push(ones[hund]        + ' Hundred');
      if (rem)   parts.push(toHundred(rem));
      return parts.join(' ');
    }
    const toThree = x => {
      if (x === 0) return '';
      const h = Math.floor(x/100), r = x%100;
      return (h ? ones[h] + ' Hundred' + (r?' ':'') : '') + (r < 20 ? ones[r] : tens[Math.floor(r/10)] + (r%10?' '+ones[r%10]:''));
    };
    const bill = Math.floor(num / 1000000000);
    const mill = Math.floor((num % 1000000000) / 1000000);
    const thou = Math.floor((num % 1000000) / 1000);
    const rem  = num % 1000;
    const parts = [];
    if (bill) parts.push(toThree(bill) + ' Billion');
    if (mill) parts.push(toThree(mill) + ' Million');
    if (thou) parts.push(toThree(thou) + ' Thousand');
    if (rem)  parts.push(toThree(rem));
    return parts.join(' ') || 'Zero';
  },
  applyIosGroups() {
    document.querySelectorAll('.pb [id$="Items"]').forEach((el) => {
      if (el.querySelector('.entry')) el.classList.add('ios-group');
    });
  },
  showWords(inputEl, currency) {
    if (!inputEl) return;
    const hintId = inputEl.id + '-words';
    let hint = document.getElementById(hintId);
    if (!hint) {
      hint = document.createElement('div');
      hint.id = hintId;
      hint.style.cssText = 'font-size:0.6875rem;color:var(--text3);margin-top:2px;min-height:14px;font-style:italic;transition:opacity .2s';
      inputEl.parentNode && inputEl.parentNode.insertBefore(hint, inputEl.nextSibling);
    }
    const num = parseFloat((inputEl.value || '').replace(/,/g,''));
    hint.textContent = num > 0 ? U.numInWords(num, currency) : '';
  }
};

function entityDefaults(country) {
  const now = new Date().toISOString();
  return { ownerId: 'self', owners: ['self'], country: country || U.homeCC(), tags: [], createdAt: now, updatedAt: now };
}
window.entityDefaults = entityDefaults;

// ===================== NUMBER INPUT FORMATTER =====================
function formatNumberInput(input, currency) {
  const raw   = (input.value || '').replace(/,/g, '');
  const parts = raw.split('.');
  const intPart = parts[0].replace(/\D/g, '');
  const hasDec  = raw.includes('.');
  const decPart = hasDec ? '.' + (parts[1] || '').replace(/\D/g, '').slice(0, 2) : '';

  if (!intPart && !hasDec) { return 0; }
  const n = parseInt(intPart || '0', 10);
  const formatted = (currency === 'PKR')
    ? new Intl.NumberFormat('en-IN').format(n)
    : new Intl.NumberFormat('en-US').format(n);

  const newVal = formatted + decPart;
  if (input.value !== newVal) {
    const pos = input.selectionStart + (newVal.length - input.value.length);
    input.value = newVal;
    try { input.setSelectionRange(pos, pos); } catch(e) {}
  }
  return parseFloat(raw) || 0;
}

// ===================== MEGA-ADD HELPER =====================
// After any module save, show a quick "Add another?" prompt at the bottom.
function promptAddAnother(moduleLabel, openFn) {
  // Cap at 3 prompts per module to avoid annoying users
  const key = 'vos_addcount_' + moduleLabel;
  const count = parseInt(localStorage.getItem(key) || '0');
  if (count >= 3) return;
  localStorage.setItem(key, count + 1);
  // Remove any existing prompt
  const existing = document.getElementById('add-another-bar');
  if (existing) existing.remove();

  const bar = document.createElement('div');
  bar.id = 'add-another-bar';
  bar.style.cssText = `
    position:fixed;bottom:calc(var(--tabh) + env(safe-area-inset-bottom) + 8px);left:50%;transform:translateX(-50%);
    background:var(--bg2);border:1px solid var(--border2);border-radius:var(--rfull);
    padding:10px 18px;display:flex;align-items:center;gap:12px;z-index:9999;
    box-shadow:var(--shadowlg);animation:slideIn .25s var(--spring);white-space:nowrap;
  `;
  bar.innerHTML = `<span class="vc-ix-10">Add another ${moduleLabel}?</span>
    <button type="button" class="btn btn-p btn-sm" data-open-fn="${String(openFn).replace(/"/g, '&quot;')}" data-act="ActHelpers.addAnotherFromBtn(this)">Yes</button>
    <button type="button" class="btn btn-g btn-sm" data-act="document.getElementById('add-another-bar').remove()">No</button>`;
  document.body.appendChild(bar);
  // Auto-dismiss after 8s
  setTimeout(() => { if (bar.isConnected) bar.remove(); }, 8000);
}

// ===================== iOS INTERACTION UTILS =====================

