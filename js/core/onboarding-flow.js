// VaultCap — first-run onboarding wizard (extracted from app.js)

// ===================== ONBOARDING =====================
/* An empty wallet. The first card goes in, then a PIN closes it, then the recovery key. Nothing else is asked.
 * The card waits in memory (OB.first) until the PIN has made the key that encrypts it. */
let obStep = 1;
let obCountries = [];

const OB = {
  first: null,
  q: '',
  init() {
    obStep = 1;
    this.first = null;
    obCountries = S.user && S.user.country ? [S.user.country] : [];
    document.getElementById('pgOnboard').style.display = 'flex';
    document.getElementById('pgHome').style.display = 'none';
    this._show();
  },
  _show() {
    document.querySelectorAll('.ob-step').forEach((el, i) => el.classList.toggle('on', i + 1 === obStep));
    if (obStep === 2) this.card();
    const w = document.getElementById('pgOnboard');
    if (w) w.scrollTop = 0;
    window.scrollTo(0, 0);
  },
  start() {
    const need = [typeof WorldBanks !== 'undefined' && WorldBanks.load && WorldBanks.load()];
    Promise.all(need).catch(() => {}).then(() => { if (obStep === 2 && !this.first) this.list(); });
    this.next(1);
  },

  /* ── The first card ── */
  card() {
    const el = document.getElementById('obCard'), c = this.first, cc = S.user.country;
    const slot = `<div class="wt-ob__card">${c ? this.face(c) : '<span class="wt-ob__slot"></span>'}</div>`;
    if (!cc) {
      el.innerHTML = '<h2>Where is the card from?</h2><p>You will only see that country’s banks.</p><input class="inp" id="obQ" type="search" placeholder="Search countries" aria-label="Search countries" autocomplete="off"><div class="wt-ob__l" id="obL"></div>' + this.skip();
      this.bindList((q) => this._places(q).map((x) => `<button type="button" class="wt-line" data-cc="${x.code}">${escHtml(x.name)}</button>`).join('') || '<p class="wt-none">No country by that name.</p>');
    } else if (!c) {
      el.innerHTML = `<h2>Which bank?</h2><p>Banks in ${escHtml(this.countryName(cc))}. <button type="button" class="wt-act" data-act="OB.elsewhere()">Change country</button></p><input class="inp" id="obQ" type="search" placeholder="Search banks" aria-label="Search banks" autocomplete="off"><div class="wt-ob__l" id="obL"></div>` + this.skip();
      this.bindList((q) => this.banks(q));
    } else {
      el.innerHTML = slot + '<h2>The card in your hand</h2><p>Both are optional. The full number is not needed.</p><div class="fr">' +
        '<div class="fg"><label class="fl" for="obL4">Last four digits</label><input class="inp num-inp" id="obL4" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="1234"></div>' +
        '<div class="fg"><label class="fl" for="obEx">Expires</label><input class="inp num-inp" id="obEx" inputmode="numeric" maxlength="5" autocomplete="off" placeholder="MM/YY"></div></div><p class="ferr" id="obErr" role="alert"></p>' +
        '<button type="button" class="btn btn-p" data-act="OB.putIn()">Put it in</button><button type="button" class="btn btn-g" data-act="OB.otherBank()">A different bank</button>';
      const l4 = document.getElementById('obL4'), ex = document.getElementById('obEx');
      const live = () => {
        l4.value = l4.value.replace(/\D/g, '');
        let e = ex.value.replace(/\D/g, '').slice(0, 4);
        if (e.length > 2) e = e.slice(0, 2) + '/' + e.slice(2);
        ex.value = e;
        this.first.last4 = l4.value; this.first.expiry = e;
        document.getElementById('obErr').textContent = '';
        el.querySelector('.wt-ob__card').innerHTML = this.face(this.first);
      };
      l4.value = c.last4; ex.value = c.expiry;
      l4.addEventListener('input', live); ex.addEventListener('input', live);
    }
  },
  skip: () => '<button type="button" class="btn btn-g" data-act="OB.skipToPin()">Start with an empty wallet</button>',
  face(c) { const t = Wallet.cardThing(c); return `<span class="wt-obj wt-card" style="--c:${t.c}">${t.face}</span>`; },
  _places(q) {
    const t = q.trim().toLowerCase(), here = this._localRegion();
    const l = this._world().filter((c) => !t || c.name.toLowerCase().includes(t) || c.code.toLowerCase() === t);
    return t ? l : l.slice().sort((a, b) => (b.code === here) - (a.code === here));
  },
  banks(q) {
    const t = q.trim(), l = U.pickRows('bank', S.user.country).filter((r) => r.c === S.user.country && (!t || r.n.toLowerCase().includes(t.toLowerCase())));
    return l.slice(0, 120).map((r) => `<button type="button" class="wt-line" data-bank="${escAttr(r.n)}">${Wallet.bankMini(r.n)}<span>${escHtml(r.n)}</span></button>`).join('') +
      (t && !l.some((r) => r.n.toLowerCase() === t.toLowerCase()) ? `<button type="button" class="wt-line" data-bank="${escAttr(t)}">${Wallet.mini('card')}<span>Use “${escHtml(t)}”</span></button>` : l.length ? '' : '<p class="wt-none">Type the bank’s name.</p>');
  },
  bindList(rows) {
    const q = document.getElementById('obQ'), l = document.getElementById('obL');
    this.list = () => { if (l.isConnected) l.innerHTML = rows(q.value); };
    q.addEventListener('input', this.list);
    q.addEventListener('keydown', (e) => { if (e.key === 'Enter' && q.value) { e.preventDefault(); const b = l.querySelector('button'); if (b) b.click(); } });
    l.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.cc) { Wallet.choose(b.dataset.cc); obCountries = [b.dataset.cc]; } else {
        this.first = { id: U.id(), cardName: b.dataset.bank, linkedBank: b.dataset.bank, network: '', cardType: '', category: '', country: S.user.country, holderName: '', last4: '', cardNumber: '', expiry: '', currency: S.user.currency, favorite: false, tags: [], createdAt: new Date().toISOString() };
      }
      this.card();
      document.getElementById('pgOnboard').scrollTop = 0;
    });
    this.list();
  },
  list() {},
  elsewhere() { S.user.country = ''; S.user.currency = ''; this.card(); },
  otherBank() { this.first = null; this.card(); },
  putIn() {
    const c = this.first, m = /^(\d\d)\/(\d\d)$/.exec(c.expiry), err = document.getElementById('obErr');
    if (c.last4 && c.last4.length < 4) { err.textContent = 'The last four digits need all four, or leave them out.'; return; }
    if (c.expiry && (!m || +m[1] < 1 || +m[1] > 12)) { err.textContent = 'The date is month then year, like 08/29.'; return; }
    const box = document.querySelector('.wt-ob__card');
    if (box && !WalletLock.still()) { box.classList.add('is-in'); setTimeout(() => this.next(2), 380); } else this.next(2);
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
    return c ? c.name : code;
  },
  _localRegion() {
    try { const m = (navigator.language || '').match(/-([A-Z]{2})$/i); return m ? m[1].toUpperCase() : ''; } catch (e) { return ''; }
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
  next(step) { obStep = step + 1; this._show(); },
  back() { if (obStep > 1) { obStep--; this._show(); } },
  skipToPin() { this.first = null; obStep = 3; this._show(); },
  finish() {
    const p  = document.getElementById('ob-pin').value;
    const p2 = document.getElementById('ob-pin2').value;
    const err = document.getElementById('ob-perr');
    if (!/^\d{6}$/.test(p)) { err.textContent = 'PIN must be 6 digits'; return; }
    if (p !== p2) { err.textContent = 'PINs do not match'; return; }
    S.pin = p; S.noPin = false;
    this.next(3);
    const rkEl = document.getElementById('ob-recovery-key');
    if (rkEl) rkEl.textContent = 'Generating…';
    // PIN unlocks daily. Recovery key (next) restores if PIN forgotten.
    VaultDB.init(p).then(async () => {
      VaultDB.setAuthMode('pin');
      if (!S.vaultMeta) S.vaultMeta = {};
      try { S.vaultMeta.pinHash = await PinHash.digest(p); S.vaultMeta.pinWeak = PinHash.isWeak(p); } catch (e) {}
      if (this.first && !S.cards.some((c) => c.id === this.first.id)) { S.cards.push(this.first); S.wallet.push(this.first.id); }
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
    S.user.userType = S.user.userType || 'personal';
    S.autoLock = true; S.lockMins = 10; S.clipSecs = 30;
    if (S.modules.family && typeof Family !== 'undefined') Family.ensureHeadFromProfile({ silent: true });
    S.user.onboardingComplete = true;
    S.user.setupProgress = { pinSet: true, recoveryAck: true, profileDone: !!S.user.country };
    Store.save();
    if (typeof buildNav === 'function') buildNav();
    document.getElementById('pgOnboard').style.display = 'none';
    this.first = null;
    R.unlock();
  }
};
window.OB = OB;
