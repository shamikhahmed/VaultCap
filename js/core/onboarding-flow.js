// VaultCap — first-run onboarding wizard (extracted from app.js)

// ===================== ONBOARDING =====================
let obStep = 1;
let obCountries = [];
let obCats = { money: true, assets: false, identity: true, family: true };
let obUserType = 'personal';
let obProfileSkipped = false;

const OB = {
  init() {
    obStep = 1;
    obProfileSkipped = false;
    obCountries = S.user && S.user.country ? [S.user.country] : [];
    obCats = { money: true, assets: false, identity: true, family: true };
    obUserType = 'personal';
    document.getElementById('pgOnboard').style.display = 'flex';
    document.getElementById('pgHome').style.display = 'none';
    this.renderProg();
    this.renderCountries();
    this.renderCats();
  },
  renderProg() {
    // Quick path (welcome → PIN → recovery key → ready) shows 4 dots, full path all 7
    const quick = typeof obProfileSkipped !== 'undefined' && obProfileSkipped;
    const path = quick ? [1, 5, 6, 7] : [1, 2, 3, 4, 5, 6, 7];
    const at = Math.max(1, path.filter(s => s <= obStep).length);
    // The welcome has no steps yet. Dots there looked like slides to swipe, with no way to reach them.
    document.getElementById('obProg').innerHTML = obStep === 1 ? '' : path.map((_, i) =>
      `<div class="ob-pd${i < at ? ' on' : ''}"></div>`
    ).join('');
  },
  /* Every country, named in the user's own language — no shortlist, no favourites. */
  _world() {
    if (this.__world) return this.__world;
    const codes = ('AD AE AF AG AI AL AM AO AR AT AU AW AZ BA BB BD BE BF BG BH BI BJ BM BN BO BR BS BT BW BY BZ CA CD CF CG CH CI CL CM CN CO CR CU CV CY CZ DE DJ DK DM DO DZ EC EE EG ER ES ET FI FJ FM FR GA GB GD GE GH GI GM GN GQ GR GT GW GY HK HN HR HT HU ID IE IL IN IQ IR IS IT JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MG MH MK ML MM MN MO MR MT MU MV MW MX MY MZ NA NE NG NI NL NO NP NR NZ OM PA PE PG PH PK PL PR PS PT PW PY QA RO RS RU RW SA SB SC SD SE SG SI SK SL SM SN SO SR SS ST SV SY SZ TD TG TH TJ TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VN VU WS XK YE ZA ZM ZW').split(' ');
    let dn = null;
    try { dn = new Intl.DisplayNames([navigator.language || 'en'], { type: 'region' }); } catch (e) {}
    const flag = c => String.fromCodePoint(...[...c].map(ch => 0x1F1E6 + ch.charCodeAt(0) - 65));
    this.__world = codes.map(c => ({ code: c, flag: flag(c), name: (dn && dn.of(c)) || c }))
      .sort((x, y) => x.name.localeCompare(y.name));
    return this.__world;
  },
  countryName(code) {
    const c = this._world().find(x => x.code === code);
    return c ? c.flag + ' ' + c.name : code;
  },
  _localRegion() {
    try { const m = (navigator.language || '').match(/-([A-Z]{2})$/i); return m ? m[1].toUpperCase() : ''; } catch (e) { return ''; }
  },
  renderCountries(q) {
    const el = document.getElementById('ob-countries');
    if (!el) return;
    if (!el.querySelector('.ob-cty-search')) {
      el.innerHTML =
        '<div class="ob-cty-picked" id="ob-cty-picked" aria-live="polite"></div>' +
        '<input class="inp ob-cty-search" type="search" placeholder="Search any country" aria-label="Search countries" autocomplete="off">' +
        '<div class="ob-cty-list" id="ob-cty-list" role="listbox" aria-multiselectable="true"></div>';
      const inp = el.querySelector('.ob-cty-search');
      inp.addEventListener('input', () => this.renderCountries(inp.value));
    }
    const term = (q || '').trim().toLowerCase();
    const here = this._localRegion();
    let list = this._world();
    if (term) list = list.filter(c => c.name.toLowerCase().includes(term) || c.code.toLowerCase() === term);
    else if (here) list = list.slice().sort((x, y) => (y.code === here) - (x.code === here));
    document.getElementById('ob-cty-list').innerHTML = list.map(c => {
      const on = obCountries.includes(c.code);
      return `<button type="button" role="option" aria-selected="${on}" class="ob-cty${on ? ' on' : ''}" data-act="OB.toggleCountry('${c.code}')"><span class="ob-cty-flag" aria-hidden="true">${c.flag}</span><span class="ob-cty-name">${c.name}</span><span class="ob-cty-tick" aria-hidden="true">✓</span></button>`;
    }).join('') || '<div class="ob-cty-none">No match — try another spelling</div>';
    document.getElementById('ob-cty-picked').innerHTML = obCountries.map((c, i) =>
      `<button type="button" class="ob-cty-chip" data-act="OB.toggleCountry('${c}')" aria-label="Remove ${this.countryName(c)}">${this.countryName(c)}${i === 0 ? ' <small>home</small>' : ''} ×</button>`).join('');
  },
  toggleCountry(code) {
    const i = obCountries.indexOf(code);
    if (i > -1) obCountries.splice(i, 1); else obCountries.push(code);
    const inp = document.querySelector('#ob-countries .ob-cty-search');
    this.renderCountries(inp ? inp.value : '');
  },
  renderCats() {
    const cats = [
      { key:'money',    icon:'banknote', label:'Money',    desc:'Banks, cards, investments' },
      { key:'assets',   icon:'building', label:'Assets',   desc:'Property, vehicles, valuables' },
      { key:'identity', icon:'id-card', label:'Identity', desc:'Documents, SIMs, digital' },
      { key:'family',   icon:'users', label:'Family',   desc:'Manage family finances' },
    ];
    const el = document.getElementById('ob-cats');
    if (!el) return;
    el.innerHTML = cats.map(c =>
      `<div data-act="OB.toggleCat('${c.key}',this)"
        role="checkbox" tabindex="0" aria-checked="${obCats[c.key]?'true':'false'}"
        style="padding:16px 12px;border-radius:16px;background:${obCats[c.key]?'var(--glass2)':'var(--glass)'};border:2px solid ${obCats[c.key]?'var(--accent)':'var(--border)'};cursor:pointer;touch-action:manipulation;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;position:relative;transition:.15s">
        <span class="chip-ic" style="display:flex;justify-content:center" aria-hidden="true">${typeof VC !== 'undefined' ? VC.icon(c.icon, 30) : ''}</span>
        <div class="vc-ix-56">${c.label}</div>
        <div class="vc-ix-176">${c.desc}</div>
        <div aria-hidden="true" style="position:absolute;top:8px;right:10px;width:18px;height:18px;border-radius:50%;background:${obCats[c.key]?'var(--accent)':'transparent'};border:2px solid ${obCats[c.key]?'var(--accent)':'var(--border)'}"></div>
      </div>`
    ).join('');
  },
  selectUserType(type, el) {
    obUserType = type;
    document.querySelectorAll('.ob-type-card').forEach(c => {
      c.style.borderColor = 'var(--border)';
      c.style.background = 'var(--glass)';
      c.setAttribute('aria-checked', 'false');
    });
    if (el) { el.style.borderColor = 'var(--accent)'; el.style.background = 'var(--glass2)'; el.setAttribute('aria-checked', 'true'); }
  },
  toggleCat(key, el) {
    obCats[key] = !obCats[key];
    const on = obCats[key];
    el.style.borderColor = on ? 'var(--accent)' : 'var(--border)';
    el.style.background = on ? 'var(--glass2)' : 'var(--glass)';
    el.setAttribute('aria-checked', on ? 'true' : 'false');
    const check = el.querySelector('div:last-child');
    if (check) {
      check.style.background = on ? 'var(--accent)' : 'transparent';
      check.style.borderColor = on ? 'var(--accent)' : 'var(--border)';
    }
  },
  checkPIN() {
    const p1 = document.getElementById('ob-pin')?.value;
    const p2 = document.getElementById('ob-pin2')?.value;
    const m  = document.getElementById('ob-pinmatch');
    // Any edit invalidates a stale submit error ("PINs do not match" under a green "PINs match")
    const err = document.getElementById('ob-perr');
    if (err) err.textContent = '';
    if (!m || !p2) return;
    if (p2.length === 0) { m.textContent = ''; return; }
    if (p1 === p2 && p1.length === 6) { m.innerHTML = '<span style="color:var(--ok)">PINs match</span>'; }
    else if (p1.startsWith(p2) || p2.length < 6) { m.innerHTML = '<span class="vc-ix-4">Typing...</span>'; }
    else { m.innerHTML = '<span style="color:var(--err)">PINs do not match</span>'; }
  },
  copyRecoveryKey() {
    const mk = window._obRecoveryKey;
    const el = document.getElementById('ob-recovery-key');
    const text = mk || (el ? el.textContent : '');
    if (!text || text.includes('Generating') || text.includes('Error')) {
      Toast.show('Key not ready yet', 'warn');
      return;
    }
    const fmt = mk ? mk.match(/.{1,6}/g).join('-') : text;
    if (typeof U !== 'undefined' && U.copy) { U.copy(fmt, 'Recovery key'); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(fmt).then(() => Toast.show('Recovery key copied — store it safely', 'success', 4000));
    } else {
      Toast.show('Copy: ' + fmt, 'info', 8000);
    }
  },
  next(step) {
    obStep = step + 1;
    document.querySelectorAll('.ob-step').forEach((el, i) => el.classList.toggle('on', i + 1 === obStep));
    this.renderProg();
    if (obStep === 7) this._renderReadyStats();
  },
  back() {
    if (obStep <= 1) return;
    obStep--;
    document.querySelectorAll('.ob-step').forEach((el, i) => el.classList.toggle('on', i + 1 === obStep));
    this.renderProg();
  },
  skipToPin() {
    obProfileSkipped = true;
    obStep = 5;
    document.querySelectorAll('.ob-step').forEach((el, i) => el.classList.toggle('on', i + 1 === obStep));
    this.renderProg();
    // No toast here: it covered the "Create vault" button; dashboard + Settings show the profile nudge.
  },
  _renderReadyStats() {
    const el = document.getElementById('ob-ready-stats');
    if (!el) return;
    const countries = obCountries.length ? obCountries.map(c => this.countryName(c)).join(', ') : 'Not set';
    const CATLABELS = { money:'Money', assets:'Assets', identity:'Identity', family:'Family' };
    const cats = Object.entries(obCats).filter(([, v]) => v).map(([k]) => CATLABELS[k]).join(', ') || 'None selected';
    const TYPE_LABELS = { personal:'Personal', family:'Family Manager', business:'Business Owner', expat:'Global Expat' };
    el.innerHTML = `
      <div style="font-size:0.6875rem;font-weight:700;letter-spacing:.5px;color:var(--text3);margin-bottom:10px;text-transform:uppercase">Your Setup</div>
      <div class="vc-ix-177">Type: ${TYPE_LABELS[obUserType] || obUserType}</div>
      <div class="vc-ix-177">Countries: ${countries}</div>
      <div class="vc-ix-10">Tracking: ${cats}</div>`;
  },
  finish() {
    const p  = document.getElementById('ob-pin').value;
    const p2 = document.getElementById('ob-pin2').value;
    const err = document.getElementById('ob-perr');
    if (!/^\d{6}$/.test(p)) { err.textContent = 'PIN must be 6 digits'; return; }
    if (p !== p2) { err.textContent = 'PINs do not match'; return; }
    S.pin = p; S.noPin = false;
    obStep = 6;
    document.querySelectorAll('.ob-step').forEach((el, i) => el.classList.toggle('on', i + 1 === obStep));
    this.renderProg();
    const rkEl = document.getElementById('ob-recovery-key');
    if (rkEl) rkEl.textContent = 'Generating…';
    // PIN unlocks daily. Recovery key (next) restores if PIN forgotten.
    VaultDB.init(p).then(async () => {
      VaultDB.setAuthMode('pin');
      if (!S.vaultMeta) S.vaultMeta = {};
      try { S.vaultMeta.pinHash = await PinHash.digest(p); S.vaultMeta.pinWeak = PinHash.isWeak(p); } catch (e) {}
      Store.save();
      delete S.pin;
      if (!localStorage.getItem(recoveryKeyStorageKey())) {
        const mk = generateMasterKey();
        await storeMasterKeyHash(mk);
        await VaultDB.saveRecovery(mk);
        const fmt = mk.match(/.{1,6}/g).join('-');
        window._obRecoveryKey = mk;
        const el = document.getElementById('ob-recovery-key');
        if (el) {
          el.textContent = fmt;
          el.style.fontSize = '0.95rem';
          el.style.lineHeight = '1.5';
        }
        const copyBtn = document.getElementById('ob-recovery-copy');
        if (copyBtn) copyBtn.style.display = 'flex';
        if (navigator.vibrate) navigator.vibrate([20, 40, 20]);
        Toast.show('Recovery key ready — write it down now', 'warning', 6000);
      } else {
        const el = document.getElementById('ob-recovery-key');
        if (el) el.textContent = '(Recovery key already configured)';
      }
    }).catch(e => {
      console.warn('[VaultDB] init error:', e);
      const el = document.getElementById('ob-recovery-key');
      if (el) el.textContent = 'Error generating key — please retry';
    });
  },
  complete() {
    if (obCountries.length > 0) {
      S.user.country = obCountries[0];
      S.user.currency = (typeof countryCurrency === 'function' ? countryCurrency(obCountries[0]) : COUNTRY_CUR[obCountries[0]]) || 'USD';
      S.user.secondaryCountries = obCountries.slice(1);
    }
    S.user.userType = obUserType;
    // Apply onboarding category choices to modules
    const moneyMods = ['banks','cards','investments','cash','payids','loans','expenses','bc','remits','giving','bonds','credit','currency','zakat','tax'];
    const assetMods = ['assets','vehicles','gold'];
    const identityMods = ['documents','sims','emails','digital','friends'];
    if (!obCats.money) moneyMods.forEach(id => { S.modules[id] = false; });
    if (!obCats.assets) assetMods.forEach(id => { S.modules[id] = false; });
    if (!obCats.identity) identityMods.forEach(id => { S.modules[id] = false; });
    // Apply module presets based on user type
    if (obUserType === 'family') {
      S.modules.family = true;
      obCats.family = true;
    } else if (obUserType === 'business') {
      S.modules.tax = true; S.modules.bc = true; S.modules.bonds = true; S.modules.credit = true;
    } else if (obUserType === 'expat') {
      S.modules.family = true; S.modules.currency = true;
    }
    if (!obCats.family) S.modules.family = false;
    S.autoLock = true; S.lockMins = 10; S.clipSecs = 30;
    const name = document.getElementById('ob-name')?.value.trim();
    if (name) S.user.name = name;
    if (S.modules.family && typeof Family !== 'undefined') {
      Family.ensureHeadFromProfile({ silent: true });
    }
    S.user.onboardingComplete = true;
    S.user.setupProgress = {
      pinSet: true,
      recoveryAck: true,
      profileDone: !obProfileSkipped,
    };
    Store.save();
    if (typeof buildNav === 'function') buildNav();
    document.getElementById('pgOnboard').style.display = 'none';
    Toast.show(`Welcome to VaultCap${name ? ', ' + name : ''}!`, 'success');
    R.unlock();
    setTimeout(() => {
      const ov = document.createElement('div');
      ov.id = 'quickStartOv';
      ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.75);z-index:1000;display:flex;flex-direction:column;align-items:center;justify-content:center;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);padding:24px';
      ov.innerHTML = `
        <div style="font-size:1.375rem;font-weight:800;margin-bottom:6px;text-align:center">Quick Start</div>
        <div style="font-size:0.8125rem;color:var(--text2);margin-bottom:20px;text-align:center">Tap a card to add your first entry</div>
        <div style="display:flex;flex-direction:column;gap:10px;width:100%;max-width:320px">
          <div data-act="Banks.openAdd();document.getElementById('quickStartOv').remove()" style="background:var(--glass2);border:1px solid var(--border2);border-radius:var(--r);padding:14px 16px;cursor:pointer;display:flex;align-items:center;gap:12px;animation:obIn .35s .05s both">
            <span class="chip-ic">${typeof VC !== 'undefined' ? VC.icon('bank', 26) : ''}</span><div class="vc-ix-5"><div class="vc-ix-99">Add your first bank</div><div class="vc-ix-13">Accounts, IBANs &amp; login details</div></div><span class="vc-ix-22">→</span>
          </div>
          <div data-act="DocsModule.openAdd();document.getElementById('quickStartOv').remove()" style="background:var(--glass2);border:1px solid var(--border2);border-radius:var(--r);padding:14px 16px;cursor:pointer;display:flex;align-items:center;gap:12px;animation:obIn .35s .15s both">
            <span class="chip-ic">${typeof VC !== 'undefined' ? VC.icon('id-card', 26) : ''}</span><div class="vc-ix-5"><div class="vc-ix-99">Add your ID</div><div class="vc-ix-13">Passport, NIC, driving licence</div></div><span class="vc-ix-22">→</span>
          </div>
          <div data-act="Sims.openAdd();document.getElementById('quickStartOv').remove()" style="background:var(--glass2);border:1px solid var(--border2);border-radius:var(--r);padding:14px 16px;cursor:pointer;display:flex;align-items:center;gap:12px;animation:obIn .35s .25s both">
            <span class="chip-ic">${typeof VC !== 'undefined' ? VC.icon('smartphone', 26) : ''}</span><div class="vc-ix-5"><div class="vc-ix-99">Add your SIM</div><div class="vc-ix-13">Mobile numbers &amp; networks</div></div><span class="vc-ix-22">→</span>
          </div>
        </div>
        <button type="button" data-act="document.getElementById('quickStartOv').remove()" style="margin-top:18px;background:none;border:none;color:var(--text3);font-size:0.8125rem;cursor:pointer;padding:10px">Skip, go to dashboard →</button>
      `;
      document.body.appendChild(ov);
      setTimeout(() => { const e = document.getElementById('quickStartOv'); if (e) e.remove(); }, 8000);
    }, 400);
  }
};
window.OB = OB;
