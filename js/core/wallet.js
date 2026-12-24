'use strict';
/* Wallet: the home screen as the person's own cards and papers on a desk. Direction: docs/wallet-direction.md.
 *  - objects() turns records into things: each has a real size in millimetres, a material and the words printed on it
 *  - Desk lays them out in one to three piles, moves them with one spring, and takes tap, drag and keyboard
 *  - page bodies for Money, Papers and People, the three-word navigation, and the country question
 * Reads S. Writes only what the older screens already write (S.wallet, S.user.country, S.user.secondaryCountries).
 * Styles: css/wallet.css. */

const Wallet = (() => {
  const esc = (s) => escHtml(String(s == null ? '' : s));
  const id = (x) => U.actId(x);
  const DAY = 864e5;
  const still = () => WalletLock.still();
  const list = (k) => (Array.isArray(S[k]) ? S[k] : []);

  /* ── Facts about a record ── */
  function daysTo(d) {
    if (!d) return null;
    const x = new Date(String(d).slice(0, 10) + 'T00:00:00');
    if (isNaN(x)) return null;
    const t = new Date(); t.setHours(0, 0, 0, 0);
    return Math.round((x - t) / DAY);
  }
  const cardEnd = (c) => {
    const p = String(c.expiry || '').split('/');
    if (p.length !== 2 || !+p[0]) return '';
    const e = new Date(2000 + (+p[1] % 100), +p[0], 0);
    return e.getFullYear() + '-' + String(e.getMonth() + 1).padStart(2, '0') + '-' + String(e.getDate()).padStart(2, '0');
  };
  const docEnd = (d) => (typeof docExpiry === 'function' ? docExpiry(d) : d.expiryDate) || '';
  function dueWord(n, verb) {
    if (n == null || n > 60) return '';
    if (n < 0) return verb === 'ends' ? 'Ended' : 'Expired';
    if (n === 0) return (verb === 'ends' ? 'Ends' : 'Expires') + ' today';
    return n + (n === 1 ? ' day' : ' days') + ' left';
  }
  const hide = (n) => { const t = String(n || '').replace(/\s/g, ''); return t ? '•••• ' + t.slice(-4) : ''; };
  const bankOf = (c) => (c.linkedBankId && list('banks').find((b) => b.id === c.linkedBankId)) || null;

  /* ── Colour: the bank's own, or one of the desk's, fixed by the record ── */
  const INKS = ['#0e6b4f', '#c8202f', '#12305e', '#1b1c1e', '#7a3b12', '#4b2e6b', '#0b5a73', '#5a6120'];
  const pick = (t) => { let h = 7; for (const ch of String(t)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return INKS[h % INKS.length]; };
  function shade(hex, k) {
    const n = parseInt(hex.slice(1), 16);
    return '#' + [16, 8, 0].map((s) => Math.round(((n >> s) & 255) * k).toString(16).padStart(2, '0')).join('');
  }
  function cardColour(c) {
    const b = bankOf(c), base = BankLogos.colour(c.linkedBank, b && b.bankName, c.cardName);
    if (/infinite|world elite|\bblack\b/i.test((c.category || '') + ' ' + (c.cardName || ''))) return '#1b1c1e';
    // No bundled logo to sample: the colour is fixed by the bank's name, so its cards still belong together
    const own = base || pick(String(c.linkedBank || (b && b.bankName) || c.cardName || c.id).toLowerCase());
    return /credit/i.test(c.cardType || '') ? shade(own, 0.72) : own;
  }
  /** A card's name; the word its wide logo already spells is kept for screen readers and search, not shown twice. */
  const cardName = (name, bank) => { const s = BankLogos.spelt(name, bank, name); return s ? `<span class="wt-hid">${esc(s)}</span>${esc(name.slice(s.length))}` : esc(name); };

  /* ── Pictures made of type and lines ── */
  const CHIP = '<svg class="wt-chip" viewBox="0 0 12.5 9.5" aria-hidden="true"><rect width="12.5" height="9.5" rx="1.6" fill="#d9bd6e"/><path d="M0 3.2h4M0 6.3h4M8.5 3.2h4M8.5 6.3h4M4 0v9.5M8.5 0v9.5M4 4.75h4.5" fill="none" stroke="#7d6420" stroke-width=".35"/></svg>';
  const SIM = '<svg class="wt-simc" viewBox="0 0 25 15" aria-hidden="true"><path d="M1.5 0H22L25 3V13.5A1.5 1.5 0 0 1 23.5 15H1.5A1.5 1.5 0 0 1 0 13.5V1.5A1.5 1.5 0 0 1 1.5 0Z" fill="var(--c)"/><rect x="6" y="2.6" width="12.6" height="9.8" rx="1.6" fill="#d9bd6e"/><path d="M6 5.9h4M6 9.1h4M14.6 5.9h4M14.6 9.1h4M10 2.6v9.8M14.6 2.6v9.8M10 7.5h4.6" fill="none" stroke="#7d6420" stroke-width=".35"/></svg>';
  const FACE = '<svg class="wt-face" viewBox="0 0 26 33" aria-hidden="true"><rect width="26" height="33" rx="1" fill="currentColor" opacity=".12"/><circle cx="13" cy="13" r="5.6" fill="currentColor" opacity=".42"/><path d="M2.5 33c0-7 4.4-11 10.500-11S23.500 26 23.500 33Z" fill="currentColor" opacity=".42"/></svg>';

  const top = (a, b, end, due) => `<span class="wt-top">${a}<b>${b}</b>${due ? `<span class="wt-tag">${esc(due)}</span>` : end ? `<span class="wt-end sens">${end}</span>` : ''}</span>`;
  const lines = (rows) => '<span class="wt-lines">' + rows.filter((r) => r && r[1]).map(([k, v, s]) => `<span><small>${esc(k)}</small><span${s ? ' class="sens"' : ''}>${esc(v)}</span></span>`).join('') + '</span>';
  const act = (t, a) => `<button type="button" class="wt-act" data-act="${a}">${t}</button>`;
  const defs = (rows) => { const r = rows.filter((x) => x && x[1]); return r.length ? '<dl class="wt-defs">' + r.map(([k, v, s]) => `<div><dt>${esc(k)}</dt><dd${s ? ' class="sens"' : ''}>${esc(v)}</dd></div>`).join('') + '</dl>' : ''; };
  const plain = (d) => (d ? Ledger.day(d) : '');

  const SIZE = { card: [85.6, 53.98], id: [85.6, 53.98], sim: [85.6, 53.98], passport: [88, 125], paper: [105, 148], deck: [85.6, 53.98] };

  function cardThing(c) {
    const b = bankOf(c), bank = c.linkedBank || (b && b.bankName) || '', end = cardEnd(c), due = dueWord(daysTo(end));
    const name = c.cardName || bank || 'Card', carried = list('wallet').includes(c.id);
    const lim = +c.limit || +c.creditLimit || 0;
    return {
      id: 'card:' + c.id, kind: 'card', pile: 'cards', c: cardColour(c), due,
      label: name + (c.last4 ? ', ending ' + c.last4 : '') + (due ? ', ' + due : ''),
      find: [name, bank, c.network, c.last4, c.cardType, 'card'].join(' '),
      face: top(BankLogos.img(bank, name), cardName(name, bank), c.last4 ? esc(c.last4) : '', due) + CHIP +
        `<span class="wt-num sens">•••• •••• •••• ${esc(c.last4 || '••••')}</span>` +
        `<span class="wt-foot"><span class="sens">${esc((c.holderName || S.user.name || '').toUpperCase())}</span><span>${esc(c.expiry || '')}</span><b>${esc(c.network || '')}</b></span>`,
      more: defs([['Bank', bank], ['Type', [c.cardType, c.category].filter((x, i, a) => x && a.indexOf(x) === i).join(', ')],
        b && b.balance != null && b.balance !== '' ? ['In the account', U.money(+b.balance || 0, b.currency), 1] : null,
        lim ? ['Limit', U.money(lim, c.currency || S.user.currency), 1] : null, ['Expires', end ? plain(end) : '']]) +
        '<div class="wt-acts">' + act('All details', `Cards.openDetail('${id(c.id)}')`) + act('Edit', `Cards.edit('${id(c.id)}')`) +
        act(carried ? 'Leave at home' : 'Carry today', `Wallet.carry('${id(c.id)}')`) + '</div>',
    };
  }

  const docLabel = (d) => { const s = typeof DOC_SCHEMAS !== 'undefined' && DOC_SCHEMAS[d.docType]; return (s && s.label) || d.title || 'Document'; };
  const docActs = (d) => '<div class="wt-acts">' + act('All details', `Wallet.doc('openDetail','${id(d.id)}')`) + act('Edit', `Wallet.doc('edit','${id(d.id)}')`) + '</div>';
  function docThing(d) {
    const end = docEnd(d), due = dueWord(daysTo(end)), name = docLabel(d), land = d.issuingCountry || '';
    const base = { id: 'doc:' + d.id, pile: 'papers', due, label: [land, name, d.holderName, due].filter(Boolean).join(', '), find: [name, land, d.holderName, d.docNumber, d.visaType].join(' '), more: docActs(d) };
    const facts = [['Name', d.holderName, 1], ['Number', hide(d.docNumber), 1], ['Nationality', d.nationality], ['Issued', plain(d.issueDate)], ['Expires', plain(end)], ['Kept in', d.storageLocation]];
    if (d.docType === 'passport') {
      return { ...base, kind: 'passport', c: '#12305e',
        face: `<span class="wt-page"><b>${esc(land)}</b>${FACE}${lines(facts)}</span><span class="wt-cover">${top('', 'Passport', esc(land), due)}<span class="wt-cover__c"><i></i><b>${esc(land)}</b><span>Passport</span></span></span>` };
    }
    if (d.docType === 'nic' || d.docType === 'driving_license') {
      const lic = d.docType === 'driving_license';
      return { ...base, kind: 'id', c: lic ? '#f0d3da' : '#d5e5da',
        face: top('', esc(name), esc(land), due) + `<span class="wt-idb">${FACE}${lines([['Name', d.holderName, 1], ['Number', hide(d.docNumber), 1], lic ? ['Categories', d.vehicleCategories] : null, ['Expires', plain(end)]])}</span>` };
    }
    return { ...base, kind: 'paper', c: '#e9e4d6',
      face: top('', esc(d.visaType && d.docType === 'visa' ? d.visaType : name), esc(land), due) + lines([['Document', name], ...facts]) };
  }

  function simThing(s) {
    const n = daysTo(s.nextRecharge), k = daysTo(s.contractEnd);
    const due = n != null && n >= 0 && n <= 7 ? 'Top up in ' + n + (n === 1 ? ' day' : ' days') : k != null && k <= 30 ? dueWord(k, 'ends') : '';
    return {
      id: 'sim:' + s.id, kind: 'sim', pile: 'papers', c: pick(s.network), due,
      label: (s.network || 'SIM') + ' SIM' + (due ? ', ' + due : ''), find: [s.network, s.phone, 'sim', U.cname(s.country)].join(' '),
      face: top('', esc(s.network || 'SIM'), s.phone ? esc(hide(s.phone)) : esc(U.cname(s.country)), due) + SIM + `<span class="wt-simt">${esc(s.simType || 'Physical')}<br>${esc(U.cname(s.country))}</span>`,
      more: defs([['Number', hide(s.phone), 1], ['Plan', s.dataPlan ? s.dataPlan + ' GB' : ''], ['Next top-up', plain(s.nextRecharge)], ['Contract ends', plain(s.contractEnd)]]) +
        '<div class="wt-acts">' + act('All details', `Sims.detail('${id(s.id)}')`) + act('Edit', `Sims.edit('${id(s.id)}')`) + '</div>',
    };
  }

  function carThings(a) {
    const acts = '<div class="wt-acts">' + act('All details', `Assets.detail('${id(a.id)}')`) + act('Edit', `Assets.edit('${id(a.id)}')`) + '</div>';
    const soon = [['MOT', a.motExpiry], ['Tax', a.taxExpiry]].map(([w, d]) => [w, daysTo(d)]).filter((x) => x[1] != null && x[1] <= 60).sort((x, y) => x[1] - y[1])[0];
    const due = soon ? soon[0] + (soon[1] < 0 ? ' expired' : ', ' + dueWord(soon[1])) : '', out = [];
    if (a.insuranceProvider || a.insuranceExpiry) {
      const d2 = dueWord(daysTo(a.insuranceExpiry), 'ends');
      out.push({ id: 'ins:' + a.id, kind: 'paper', pile: 'papers', c: '#e3e9ec', due: d2, label: 'Motor insurance, ' + (a.insuranceProvider || a.name) + (d2 ? ', ' + d2 : ''), find: ['insurance', a.insuranceProvider, a.name, a.regPlate].join(' '),
        face: top('', 'Motor insurance', esc(a.insuranceProvider || ''), d2) + lines([['Insurer', a.insuranceProvider], ['Vehicle', a.name], ['Registration', a.regPlate, 1], ['Covers you until', plain(a.insuranceExpiry)]]), more: acts });
    }
    out.push({ id: 'car:' + a.id, kind: 'paper', pile: 'papers', c: '#e9e4d6', due, label: 'Car papers, ' + a.name + (due ? ', ' + due : ''), find: ['car papers', a.name, a.regPlate, a.make, a.model, 'mot tax'].join(' '),
      face: top('', esc(a.name || 'Vehicle'), esc(a.regPlate || ''), due) + lines([['Registration', a.regPlate, 1], ['Make and model', [a.make, a.model].filter(Boolean).join(' ')], ['Year', a.year], ['Fuel', a.fuel], ['MOT until', plain(a.motExpiry)], ['Tax until', plain(a.taxExpiry)]]), more: acts });
    return out;
  }

  /** Everything that can lie on the desk, back of the pile first. */
  function objects() {
    const on = (m) => typeof isModOn !== 'function' || isModOn(m);
    const wal = list('wallet');
    const rank = (c) => (wal.includes(c.id) ? 2 : 0) + (c.favorite ? 1 : 0);
    const cards = !on('cards') ? [] : list('cards').filter((c) => !c.archived).map((c, i) => [c, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || b[1] - a[1]).map((x) => cardThing(x[0]));
    const docs = !on('documents') ? [] : list('documents').filter((d) => !d.archived).map(docThing);
    const by = (k) => docs.filter((d) => d.kind === k);
    const cars = !on('assets') ? [] : list('assets').filter((a) => a.assetType === 'vehicle' && !a.archived).flatMap(carThings);
    const sims = !on('sims') ? [] : list('sims').filter((s) => s.status !== 'Inactive').map(simThing);
    return { papers: [...cars, ...by('paper')], ids: [...by('passport'), ...by('id')], sims, cards };
  }

  /* ── The desk ── */
  const fan = new Set(); // decks the person has fanned out, for this visit only
  let query = '', opened = null, entered = false;
  const Desk = {
    st: new Map(), raf: 0, last: 0, items: [], h: { v: 0, to: 0, s: 0 },

    /** How the pile is shared out: columns, and how many strips fit above a front card shown whole. */
    room(host) {
      const W = host.clientWidth, cols = W >= 860 ? 3 : W >= 560 ? 2 : 1;
      const mm = Math.min((cols === 1 ? Math.min(W, 430) : Math.min((W - 32 * (cols - 1)) / cols, 400)) / 105, 3.75);
      const free = window.innerHeight - host.getBoundingClientRect().top - window.scrollY - (cols === 1 ? 76 : 40);
      return { cols, n: Math.max(6, Math.floor((free - 54 * mm) / 46) + 1) };
    },
    /** A run longer than its share keeps the front ones and squares up the others in a deck behind them. */
    trim(arr, slots, key, one, many) {
      if (query || arr.length <= slots) return arr;
      const keep = Math.max(1, slots - 1), rest = arr.length - keep;
      if (fan.has(key)) return [this.deck(key, arr.slice(0, rest), one, many, true), ...arr];
      return [this.deck(key, arr.slice(0, rest), one, many, false), ...arr.slice(rest)];
    },
    deck(key, rest, one, many, out) {
      const n = rest.length, t = out ? 'Put ' + n + ' back in the deck' : n + ' more ' + (n === 1 ? one : many);
      return { id: 'deck:' + key, kind: 'deck', pile: key === 'cards' ? 'cards' : 'papers', c: '', deck: key, label: t, find: '', more: '', face: `<span class="wt-edges" aria-hidden="true">${rest.slice(-4).map((x) => `<i style="--c:${x.c}"></i>`).join('')}</span>` + top('', esc(t), '') };
    },
    build(host) {
      const o = objects();
      const other = [...o.papers, ...o.ids, ...o.sims], { cols, n } = this.room(host);
      const share = Math.max(3, n - Math.min(other.length, Math.floor(n / 2)));
      const cards = this.trim(o.cards, cols === 1 ? share : n, 'cards', 'card', 'cards');
      // With one column, papers that are running out stay in sight; the pile itself keeps its order
      const left = cols === 1 ? n - Math.min(cards.length, share) : cols === 2 ? n : n * 2;
      let front = other;
      if (cols === 1 && !fan.has('papers') && other.length > left && !query) {
        const w = { passport: 4, id: 3, sim: 2, paper: 1 };
        const keep = new Set([...other].sort((a, b) => (b.due ? 9 : 0) + w[b.kind] - (a.due ? 9 : 0) - w[a.kind]).slice(0, Math.max(1, left - 1)));
        front = [...other.filter((x) => !keep.has(x)), ...other.filter((x) => keep.has(x))];
      }
      const all = [...this.trim(front, left, 'papers', 'paper', 'papers'), ...cards];
      const words = query.toLowerCase().split(/\s+/).filter(Boolean);
      return words.length ? all.filter((x) => words.every((w) => x.find.toLowerCase().includes(w))) : all;
    },

    render(host) {
      this.items = this.build(host);
      if (opened && !this.items.some((x) => x.id === opened)) opened = null;
      const count = this.items.length;
      host.innerHTML = count
        ? `<ul class="wt-desk" role="list" aria-label="Your cards and papers">${this.items.map((x, i) => this.li(x, i)).join('')}</ul>` + (query ? this.findRow() : '')
        : query ? `<p class="wt-none">Nothing on the desk matches “${esc(query)}”.</p>` + this.findRow() : this.empty();
      this.el = host.querySelector('.wt-desk');
      if (!this.el) { cancelAnimationFrame(this.raf); this.raf = 0; return; }
      this.bind();
      const live = new Set(this.items.map((x) => x.id));
      [...this.st.keys()].forEach((k) => { if (!live.has(k)) this.st.delete(k); });
      this.layout(true);
    },
    li(x, i) {
      const [w, h] = SIZE[x.kind], open = x.id === opened;
      return `<li class="wt-item wt-item--${x.kind}${open ? ' is-open' : ''}" data-id="${esc(x.id)}" style="z-index:${i + 1};--w:${w};--h:${h};--c:${x.c}">` +
        `<button type="button" class="wt-obj wt-${x.kind}" aria-label="${esc(x.label)}"${x.deck ? '' : ` aria-expanded="${open}"`}>${x.face}</button>` +
        (x.more ? `<div class="wt-more"${open ? '' : ' inert'}>${x.more}</div>` : '') + '</li>';
    },
    findRow: () => `<button type="button" class="wt-line wt-all" data-act="Wallet.searchAll()">Search every record for “${esc(query)}”</button>`,
    empty: () => '<div class="wt-start">' + pocket(true) + '<h3>Your wallet is empty</h3><p>Cards, passports, SIMs and car papers all live here.</p><div class="wt-start__a"><button type="button" class="btn btn-p" data-act="Cards.openAdd()">Put your first card in</button><button type="button" class="btn btn-g" data-act="Wallet.openDocs()">Add a passport or ID</button></div></div>',

    /** Where everything should be. First call for an object places it; later calls move it. */
    layout(fresh) {
      const el = this.el;
      if (!el || !el.isConnected) return;
      const W = el.clientWidth;
      if (!W) return;
      const has = (p) => this.items.some((x) => (p === 'cards') === (x.pile === 'cards'));
      const cols = W >= 860 && has('cards') && has('papers') && this.items.some((x) => x.kind === 'paper') ? 3 : W >= 560 && has('cards') && has('papers') ? 2 : 1;
      const gap = cols === 1 ? 0 : 32, cw = Math.min((W - gap * (cols - 1)) / cols, cols === 1 ? 430 : 400);
      const mm = Math.min(cw / 105, 3.75), left = (W - cw * cols - gap * (cols - 1)) / 2;
      el.style.setProperty('--mm', mm.toFixed(4) + 'px');
      el.dataset.cols = cols;
      const piles = cols === 1 ? [this.items] : cols === 2
        ? [this.items.filter((x) => x.pile === 'cards'), this.items.filter((x) => x.pile !== 'cards')]
        : [this.items.filter((x) => x.pile === 'cards'), this.items.filter((x) => x.pile !== 'cards' && x.kind !== 'paper' && !x.deck), this.items.filter((x) => x.kind === 'paper' || (x.deck && x.deck !== 'cards'))].filter((p) => p.length);
      const room = window.innerHeight - el.getBoundingClientRect().top - window.scrollY - (cols === 1 ? 76 : 40);
      let H = 0;
      piles.forEach((p, ci) => {
        const lastH = p.length ? SIZE[p[p.length - 1].kind][1] * mm : 0;
        const peek = Math.max(46, Math.min(60, p.length > 1 ? (room - lastH) / (p.length - 1) : 60));
        let y = 0;
        p.forEach((x, i) => {
          const li = el.querySelector(`[data-id="${CSS.escape(x.id)}"]`), [w, h] = SIZE[x.kind], open = x.id === opened;
          let s = this.st.get(x.id);
          const lean = ((x.id.charCodeAt(x.id.length - 1) + i * 7) % 5) - 2;
          const to = { y, x: left + ci * (cw + gap) + (cw - w * mm) / 2 + (open ? 0 : lean * 0.8), r: open || cols === 1 && w > 100 ? 0 : lean * 0.18, o: open ? 1 : 0 };
          if (!s) {
            const from = entered || !fresh ? 26 : 90 + i * 34;
            s = { y: { v: to.y + from, s: 0 }, x: { v: to.x, s: 0 }, r: { v: 0, s: 0 }, o: { v: to.o, s: 0 } };
            this.st.set(x.id, s);
          }
          s.li = li; s.to = to; s.drag = null;
          li.classList.toggle('is-under', !open && i < p.length - 1);
          const more = li.querySelector('.wt-more');
          const mh = open && more ? more.offsetHeight : 0;
          const full = h * mm;
          y += open ? full + mh + 14 : peek;
          H = Math.max(H, open || i === p.length - 1 ? to.y + full + mh : to.y + full * (i === p.length - 1 ? 1 : 0));
        });
      });
      this.h.to = H;
      if (!this.h.v) this.h.v = H;
      entered = true;
      const turned = this.W && this.W !== W; // the window changed size: be there, do not travel there
      this.W = W;
      if (still() || turned) this.snap(); else this.run();
    },
    snap() {
      cancelAnimationFrame(this.raf); this.raf = 0;
      this.st.forEach((s) => { ['x', 'y', 'r', 'o'].forEach((k) => { s[k].v = s.to[k]; s[k].s = 0; }); this.paint(s); });
      this.h.v = this.h.to; this.h.s = 0; this.el.style.height = this.h.v + 'px';
    },
    run() { if (!this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame((t) => this.step(t)); } },
    /** One damped spring for everything. Speed carries over when the target changes, so any move can be interrupted. */
    step(t) {
      this.raf = 0;
      if (!this.el || !this.el.isConnected) return;
      let dt = Math.min(0.032, (t - this.last) / 1000 || 0.016), busy = false;
      this.last = t;
      const move = (p, to, k, c, eps) => {
        for (let i = 0; i < 2; i++) { p.s += ((to - p.v) * k - p.s * c) * dt / 2; p.v += p.s * dt / 2; }
        if (Math.abs(to - p.v) < eps && Math.abs(p.s) < eps * 12) { p.v = to; p.s = 0; } else busy = true;
      };
      this.st.forEach((s) => {
        if (!s.li || !s.li.isConnected) return;
        if (s.drag != null) { s.y.v = s.to.y + s.drag; busy = true; } else move(s.y, s.to.y, 300, 27, 0.2);
        move(s.x, s.to.x, 300, 30, 0.2); move(s.r, s.drag != null ? 0 : s.to.r, 260, 26, 0.01); move(s.o, s.to.o, 170, 23, 0.003);
        this.paint(s);
      });
      move(this.h, this.h.to, 300, 34, 0.4);
      this.el.style.height = Math.max(0, this.h.v).toFixed(1) + 'px';
      if (busy) this.raf = requestAnimationFrame((n) => this.step(n));
    },
    paint(s) {
      s.li.style.transform = `translate3d(${s.x.v.toFixed(2)}px,${s.y.v.toFixed(2)}px,0) rotate(${s.r.v.toFixed(3)}deg)`;
      s.li.style.setProperty('--o', Math.max(0, Math.min(1, s.o.v)).toFixed(3));
    },

    toggle(key, on) {
      const x = this.items.find((i) => i.id === key);
      if (!x) return;
      if (x.deck) {
        fan.has(x.deck) ? fan.delete(x.deck) : fan.add(x.deck);
        const at = this.st.get(key), host = this.el.parentElement;
        const from = at ? at.y.v : 0, known = new Set(this.st.keys());
        this.render(host);
        this.st.forEach((s, k) => { if (!known.has(k) && !still()) s.y.v = from; });
        this.focus(key);
        return;
      }
      const next = on === undefined ? opened !== key : on;
      opened = next ? key : opened === key ? null : opened;
      this.el.querySelectorAll('.wt-item').forEach((li) => {
        const o = li.dataset.id === opened, m = li.querySelector('.wt-more');
        li.classList.toggle('is-open', o);
        const b = li.firstElementChild;
        if (b.hasAttribute('aria-expanded')) b.setAttribute('aria-expanded', o);
        if (m) m.inert = !o;
      });
      try { if (typeof Haptic !== 'undefined' && Haptic.tap) Haptic.tap(); } catch (e) { /* no haptics here */ }
      this.layout();
      if (next) this.reveal(key);
    },
    /** Bring an opened object into view, once, and only if part of it would be off screen. */
    reveal(key) {
      const s = this.st.get(key), li = s && s.li;
      if (!li || document.body.style.position === 'fixed') return;
      const base = this.el.getBoundingClientRect().top + window.scrollY, foot = window.innerWidth < 700 ? 70 : 20;
      const a = base + s.to.y, more = li.querySelector('.wt-more'), b = a + li.firstElementChild.offsetHeight + (more ? more.offsetHeight : 0);
      const lo = window.scrollY + 12, hi = window.scrollY + window.innerHeight - foot;
      if (a >= lo && b <= hi) return;
      const want = Math.max(0, Math.min(a - 12, b - window.innerHeight + foot + 12));
      this.el.style.minHeight = this.h.to + 'px';
      window.scrollTo({ top: b - a > window.innerHeight - foot ? a - 12 : want, behavior: still() ? 'auto' : 'smooth' });
      setTimeout(() => { if (this.el) this.el.style.minHeight = ''; }, 700);
    },
    focus(key) { const li = this.el && this.el.querySelector(`[data-id="${CSS.escape(key)}"]`); if (li) li.firstElementChild.focus({ preventScroll: true }); },

    bind() {
      const el = this.el;
      let d = null, hush = false;
      const drop = (cancel) => {
        if (!d) return;
        const { s, key } = d, dy = s.drag, sp = d.sp;
        clearTimeout(d.t);
        s.li.classList.remove('is-held');
        const held = d.on;
        d = null;
        if (!held) return;
        s.drag = null;
        s.y.s = Math.max(-2600, Math.min(2600, sp * 1000));
        hush = true; setTimeout(() => { hush = false; }, 60);
        if (cancel || dy == null) { this.run(); return; }
        const open = opened === key;
        if (!open && (dy < -30 || sp < -0.45)) this.toggle(key, true);
        else if (open && (dy > 40 || sp > 0.55)) this.toggle(key, false);
        else this.run();
      };
      el.addEventListener('pointerdown', (e) => {
        const b = e.target.closest('.wt-obj');
        if (!b || e.button) return;
        const li = b.parentElement, key = li.dataset.id, s = this.st.get(key);
        if (!s || li.classList.contains('wt-item--deck')) return;
        d = { key, s, y: e.clientY, py: e.clientY, pt: e.timeStamp, sp: 0, on: false, pid: e.pointerId, touch: e.pointerType === 'touch' };
        const lift = () => { if (!d) return; d.on = true; s.drag = s.y.v - s.to.y; d.base = s.drag; d.y = d.py; li.classList.add('is-held'); this.run(); };
        d.lift = lift;
        // A finger rests before it lifts, so the page can still be scrolled from anywhere on the pile
        if (d.touch) d.t = setTimeout(lift, 220);
      });
      el.addEventListener('pointermove', (e) => {
        if (!d || e.pointerId !== d.pid) return;
        const far = e.clientY - d.y;
        if (!d.on) {
          if (d.touch) { if (Math.abs(far) > 8) { clearTimeout(d.t); d = null; } else d.py = e.clientY; return; }
          if (Math.abs(far) < 5) return;
          d.lift(); try { el.setPointerCapture(d.pid); } catch (x) { /* already gone */ }
        }
        const dt = Math.max(1, e.timeStamp - d.pt);
        d.sp = d.sp * 0.6 + ((e.clientY - d.py) / dt) * 0.4;
        d.py = e.clientY; d.pt = e.timeStamp;
        const dy = d.base + e.clientY - d.y, lim = 190;
        d.s.drag = dy < -lim ? -lim - Math.sqrt(-dy - lim) * 3 : dy > lim ? lim + Math.sqrt(dy - lim) * 3 : dy;
        if (still()) { d.s.y.v = d.s.to.y + d.s.drag; this.paint(d.s); }
      });
      el.addEventListener('pointerup', () => drop(false));
      el.addEventListener('pointercancel', () => drop(true));
      el.addEventListener('touchmove', (e) => { if (d && d.on) e.preventDefault(); }, { passive: false });
      el.addEventListener('contextmenu', (e) => { if (d && d.on) e.preventDefault(); });
      el.addEventListener('dragstart', (e) => e.preventDefault());
      el.addEventListener('click', (e) => {
        const b = e.target.closest('.wt-obj');
        if (!b) return;
        if (hush) { hush = false; return; }
        this.toggle(b.parentElement.dataset.id);
      });
      el.addEventListener('keydown', (e) => {
        const li = e.target.closest('.wt-item');
        if (!li) return;
        const all = [...el.querySelectorAll('.wt-obj')], i = all.indexOf(li.firstElementChild);
        const go = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: all.length - 1 }[e.key];
        if (go !== undefined && e.target === li.firstElementChild) {
          e.preventDefault();
          const n = all[Math.max(0, Math.min(all.length - 1, go))];
          n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' });
        } else if (e.key === 'Escape' && opened) {
          e.preventDefault(); e.stopPropagation();
          const k = opened; this.toggle(k, false); this.focus(k);
        }
      });
    },
  };

  /** The empty wallet, drawn. */
  function pocket(open) {
    return `<span class="wt-pocket${open ? ' wt-pocket--open' : ''}" aria-hidden="true"><i></i><i></i><i></i></span>`;
  }

  /* ── Home ── */
  function home(host) {
    let desk = host.querySelector('#wlDesk');
    if (!desk) {
      host.innerHTML = '<div id="wlDesk"></div><div class="wt-foot-notes" id="wlNotes"></div><div id="dashInstallSlot" class="dash-install-slot" aria-live="polite"></div>';
      desk = host.querySelector('#wlDesk');
      if (!S.unlocked) { query = ''; opened = null; }
    }
    Desk.render(desk);
    document.getElementById('wlNotes').innerHTML = notes();
  }
  /** At most one line under the pile, and only when something needs doing. */
  function notes() {
    if (query || !Desk.items.length) return '';
    if (Desk.items.length < 3) return '<div class="wt-acts">' + act('Put another card in', 'Cards.openAdd()') + act('Add a passport or ID', 'Wallet.openDocs()') + '</div>';
    const last = S.user.lastBackup ? Math.floor((Date.now() - new Date(S.user.lastBackup)) / DAY) : null;
    if ((last === null || last > 14) && !VaultProfiles.isDemo() && list('cards').length + list('documents').length) {
      return `<p class="wt-note"><span>${last === null ? 'Never backed up.' : 'Last backup was ' + last + ' days ago.'}</span> ${act('Back up now', "ExIm.export('vos')")}</p>`;
    }
    return '';
  }
  function search(q) {
    query = String(q || '').trim();
    opened = null;
    const h = document.getElementById('wlDesk');
    if (h) { Desk.render(h); document.getElementById('wlNotes').innerHTML = notes(); }
  }
  function searchKey(e) {
    if (e.key === 'Escape') { e.target.value = ''; search(''); }
    else if (e.key === 'ArrowDown') { const b = document.querySelector('.wt-obj'); if (b) { e.preventDefault(); b.focus(); } }
    else if (e.key === 'Enter') { e.preventDefault(); if (Desk.items.length === 1) { Desk.toggle(Desk.items[0].id, true); Desk.focus(Desk.items[0].id); } else if (query) searchAll(); }
  }
  function searchAll() {
    const q = query;
    CMD.open();
    const i = document.getElementById('cmdIn');
    if (i && q) { i.value = q; CMD.search(q); }
  }
  function carry(cid) {
    const w = list('wallet');
    S.wallet = w.includes(cid) ? w.filter((x) => x !== cid) : [...w, cid];
    Store.save();
    Toast.show(S.wallet.includes(cid) ? 'With you today' : 'Left at home', 'success');
    const h = document.getElementById('wlDesk');
    if (h && S.currentPage === 'dashboard') { Desk.render(h); Desk.focus('card:' + cid); }
  }
  const doc = (fn, did) => VaultLazy.ensure('documents').then(() => DocsModule[fn](did)).catch(() => Toast.show('Documents did not load', 'error'));
  const openDocs = () => VaultLazy.ensure('documents').then(() => DocsModule.openAdd()).catch(() => Toast.show('Documents did not load', 'error'));

  /* ── Small objects for lists: the same shapes, a few millimetres tall ── */
  function mini(kind, c) { return `<span class="wt-mini wt-mini--${kind}" style="--c:${c || '#1b1c1e'}" aria-hidden="true"></span>`; }
  const bankMini = (name) => { return BankLogos.img(name) || mini('card', pick(name)); };

  /* ── Page rows ── */
  const row = (ic, t, s, v, a) => `<button type="button" class="wt-row" data-act="${a}">${ic ? `<span class="wt-row__i">${ic}</span>` : ''}<span class="wt-row__b"><b>${t}</b>${s ? `<small>${s}</small>` : ''}</span>${v ? `<span class="wt-row__v">${v}</span>` : ''}</button>`;
  const part = (t, body, link) => (body ? `<section class="wt-part"><div class="wt-part__h"><h2>${t}</h2>${link || ''}</div>${body}</section>` : '');
  const link = (t, a) => `<button type="button" class="wt-act" data-act="${a}">${t}</button>`;
  /** Other pages of a group, as words. */
  function words(ids, label) {
    const on = ids.filter(([p, , sys]) => sys || isModOn(p));
    return on.length ? `<nav class="wt-words" aria-label="${label}">${on.map(([p, n]) => `<button type="button" data-act="R.goto('${p}')">${n}</button>`).join('')}</nav>` : '';
  }

  const GROUPS = {
    money: [['banks', 'Banks'], ['cards', 'Cards'], ['cash', 'Cash'], ['payids', 'Payment handles'], ['investments', 'Investments'], ['bonds', 'Bonds'], ['assets', 'Property'], ['expenses', 'Expenses'], ['remits', 'Remittances'], ['giving', 'Giving'], ['zakat', 'Zakat'], ['tax', 'Tax'], ['credit', 'Credit score'], ['currency', 'Currency']],
    papers: [['documents', 'Documents'], ['sims', 'SIM cards'], ['emails', 'Emails'], ['digital', 'Logins'], ['reminders', 'Reminders', 1], ['import', 'Read from a photo or file', 1]],
    people: [['family', 'Family'], ['friends', 'Contacts'], ['loans', 'Loans'], ['bc', 'Savings circle (BC)'], ['emergency', 'Emergency info', 1]],
  };
  const PLACES = { money: ['Money', 'finance-home'], papers: ['Papers', 'vault-home'], people: ['People', 'people-home'] };
  const placeOf = (pg) => Object.keys(GROUPS).find((g) => PLACES[g][1] === pg || GROUPS[g].some((x) => x[0] === pg)) || (pg === 'assets-home' ? 'money' : '');

  /* ── Money: one figure, one line through time, then the statement ── */
  let told = null; // the figure is counted up once, then simply shown
  function points(cur) {
    const own = list('user') && S.user.nwHistory;
    const m = new Map();
    (Array.isArray(own) ? own : []).forEach((h) => { if (h && h.d && isFinite(h.v)) m.set(String(h.d).slice(0, 10), CurrencyEngine.fromBase(h.v, cur)); });
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([d, v]) => ({ d, v, t: +new Date(d + 'T12:00:00') }));
  }
  function chart(pts) {
    if (pts.length < 2) return '';
    const v = pts.map((p) => p.v), lo = Math.min(...v), hi = Math.max(...v), r = hi - lo || 1, t0 = pts[0].t, t1 = pts[pts.length - 1].t || t0 + 1;
    pts.forEach((p) => { p.x = ((p.t - t0) / (t1 - t0 || 1)) * 100; p.y = 92 - ((p.v - lo) / r) * 84; });
    return `<div class="wt-chart" id="wlChart" role="slider" tabindex="0" aria-label="Net worth over time" aria-valuemin="0" aria-valuemax="${pts.length - 1}" aria-valuenow="${pts.length - 1}">` +
      `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts.map((p) => p.x.toFixed(2) + ',' + p.y.toFixed(2)).join(' ')}" fill="none" vector-effect="non-scaling-stroke"/></svg>` +
      `<i class="wt-chart__l"></i><i class="wt-chart__p"></i></div><div class="wt-chart__x"><span>${when(pts[0].d)}</span><span>${when(pts[pts.length - 1].d)}</span></div>`;
  }
  const when = (d) => new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  function money(b) {
    const cur = S.user.currency || 'GBP', ctx = ContextSwitcher.get(), own = (a) => ContextSwitcher.filter(a || []);
    const nw = CurrencyEngine.computeNetWorthPKR({ ctxFilter: own }), now = CurrencyEngine.fromBase(nw.nwPKR, cur);
    if (ctx === 'ALL') Dash._saveToday(nw.nwPKR, cur);
    const pts = ctx === 'ALL' ? points(cur) : [];
    const statement = Dash._statement(nw, cur, own), any = ['banks', 'cash', 'investments', 'assets', 'loans', 'bonds', 'bc'].some((k) => list(k).length);
    const others = [...new Set(list('user') && (S.user.secondaryCountries || []).map((c) => (typeof countryCurrency === 'function' ? countryCurrency(c) : '')))].filter((c) => c && c !== cur).slice(0, 2);
    const base = pts.length > 1 ? pts[0] : null;
    b.innerHTML = (any
      ? `<div class="wt-sum"><p class="wt-sum__k" id="wlSumK">Net worth${ctx !== 'ALL' ? ' in ' + esc(U.cname(ctx)) : ''}</p><p class="wt-sum__n sens" id="wlSum" style="--n:${U.money(now, cur).length}">${Ledger.fig(now, cur)}</p>` +
        `<p class="wt-sum__d" id="wlSumD">${base ? diff(now - base.v, cur, base.d) : ''}</p>${others.length ? `<p class="wt-sum__o sens">${others.map((c) => '≈ ' + esc(U.fmtCur(nw.nwPKR, c))).join('<br>')}</p>` : ''}${chart(pts)}</div>` + ContextSwitcher.bar('finance-home') + statement
      : `<div class="wt-start wt-start--page"><h3>No money recorded yet</h3><p>Add an account or some cash, and this page adds it up in ${esc(cur)}.</p><div class="wt-start__a"><button type="button" class="btn btn-p" data-act="Banks.openAdd()">Add a bank account</button><button type="button" class="btn btn-g" data-act="Cash.openAdd()">Add cash</button></div></div>`) +
      coming(['Bill', 'Reminder', 'Alert'], 'Bills coming up', link('Add a bill', 'Bills.openAdd()')) + words(GROUPS.money, 'Money pages');
    if (any) { count(now, cur); if (pts.length > 1) scrub(pts, now, cur, base); }
  }
  const diff = (n, cur, since) => (Math.abs(n) < 1 ? 'No change since ' : `<span class="sens">${n > 0 ? 'Up ' : 'Down '}${esc(U.money(Math.abs(n), cur))}</span> since `) + when(since);
  function count(n, cur) {
    const el = document.getElementById('wlSum'), key = cur + Math.round(n);
    if (!el || told === key || still() || document.hidden) { told = key; return; }
    told = key;
    const t0 = performance.now();
    const tick = (t) => {
      if (!el.isConnected || el.dataset.hold) return;
      const k = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - k, 4);
      el.innerHTML = Ledger.fig(k < 1 ? n * e : n, cur);
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  /** Drag along the line, or use the arrow keys: the big figure becomes that day's. */
  function scrub(pts, now, cur, base) {
    const c = document.getElementById('wlChart'), n = document.getElementById('wlSum'), k = document.getElementById('wlSumK'), d = document.getElementById('wlSumD');
    const word = k.textContent, line = c.querySelector('.wt-chart__l'), dot = c.querySelector('.wt-chart__p');
    let at = pts.length - 1;
    const put = (i, live) => {
      at = Math.max(0, Math.min(pts.length - 1, i));
      const p = pts[at];
      line.style.left = dot.style.left = p.x + '%'; dot.style.top = p.y + '%';
      c.classList.toggle('is-on', live);
      c.setAttribute('aria-valuenow', at);
      c.setAttribute('aria-valuetext', when(p.d) + ', ' + U.money(p.v, cur));
      if (live) { n.dataset.hold = '1'; n.innerHTML = Ledger.fig(p.v, cur); k.textContent = when(p.d); d.innerHTML = at ? diff(p.v - base.v, cur, base.d) : 'The first day recorded'; }
      else { delete n.dataset.hold; n.innerHTML = Ledger.fig(now, cur); k.textContent = word; d.innerHTML = diff(now - base.v, cur, base.d); }
    };
    const near = (e) => { const r = c.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * 100; let b = 0; pts.forEach((p, i) => { if (Math.abs(p.x - x) < Math.abs(pts[b].x - x)) b = i; }); return b; };
    let down = false;
    c.addEventListener('pointerdown', (e) => { down = true; try { c.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } put(near(e), true); });
    c.addEventListener('pointermove', (e) => { if (down || e.pointerType === 'mouse') put(near(e), true); });
    const end = () => { down = false; put(pts.length - 1, false); };
    c.addEventListener('pointerup', end); c.addEventListener('pointercancel', end);
    c.addEventListener('pointerleave', () => { if (!down) end(); });
    c.addEventListener('blur', end);
    c.addEventListener('keydown', (e) => {
      const go = { ArrowLeft: at - 1, ArrowDown: at - 1, ArrowRight: at + 1, ArrowUp: at + 1, Home: 0, End: pts.length - 1 }[e.key];
      if (go === undefined) return;
      e.preventDefault(); put(go, true);
    });
    const p = pts[at];
    line.style.left = dot.style.left = p.x + '%'; dot.style.top = p.y + '%';
    c.setAttribute('aria-valuetext', when(p.d) + ', ' + U.money(p.v, cur));
  }

  function coming(kinds, title, extra) {
    const paper = (x) => /openExpiring|assets/.test(x.act || '');
    const all = Ledger.due(60).filter((x) => (kinds === 'papers') === paper(x));
    return '<div class="lg-narrow">' + part(title, all.length ? all.slice(0, 5).map((x) => row('', esc(x.t), esc(x.s), `<span class="${x.a ? 'sens' : ''}">${x.a ? esc(x.a) : ''}</span><small>${esc(leftWord(x.d))}</small>`, x.act)).join('') + (all.length > 5 ? link('All ' + all.length, "R.goto('reminders')") : '') : extra ? '<p class="wt-none">Nothing due in the next 60 days.</p>' : '', extra) + '</div>';
  }
  const leftWord = (d) => (d < 0 ? -d + (d === -1 ? ' day ago' : ' days ago') : d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : 'In ' + d + ' days');

  /* ── Papers ── */
  function papers(b) {
    const o = objects(), line = (x) => {
      const [k, i] = [x.id.split(':')[0], id(x.id.slice(x.id.indexOf(':') + 1))];
      const a = k === 'doc' ? `Wallet.doc('openDetail','${i}')` : k === 'sim' ? `Sims.detail('${i}')` : `Assets.detail('${i}')`;
      const src = k === 'doc' ? list('documents').find((d) => 'doc:' + d.id === x.id) : null;
      const bits = src ? [docLabel(src) === 'Visa / Entry Permit' ? src.visaType : '', src.issuingCountry, src.holderName] : k === 'sim' ? [] : [];
      const name = src ? docLabel(src) : x.label.split(', ')[0] + (k === 'car' || k === 'ins' ? '' : '');
      const sub = src ? bits.filter(Boolean).join(', ') : k === 'sim' ? U.cname((list('sims').find((s) => 'sim:' + s.id === x.id) || {}).country) : x.label.split(', ')[1];
      return row(mini(x.kind, x.c), esc(name), esc(sub), x.due ? `<small class="is-soon">${esc(x.due)}</small>` : '', a);
    };
    const docs = [...o.ids, ...o.papers.filter((x) => x.id.startsWith('doc:'))], car = o.papers.filter((x) => !x.id.startsWith('doc:'));
    b.innerHTML = (docs.length || car.length || o.sims.length
      ? coming('papers', 'Running out') + part('Documents', docs.map(line).join(''), link('Add', 'Wallet.openDocs()')) + part('Car', car.map(line).join('')) + part('SIM cards', o.sims.map(line).join(''), link('Add', 'Sims.openAdd()'))
      : '<div class="wt-start wt-start--page"><h3>No papers yet</h3><p>Passports, IDs, visas, SIMs and car papers, with a warning before they run out.</p><div class="wt-start__a"><button type="button" class="btn btn-p" data-act="Wallet.openDocs()">Add a document</button><button type="button" class="btn btn-g" data-act="Sims.openAdd()">Add a SIM</button></div></div>') +
      words(GROUPS.papers, 'Pages in Papers');
  }

  /* ── People ── */
  function people(b) {
    const fam = list('familyMembers'), friends = list('friends'), loans = list('loans').filter((l) => l.status !== 'Settled' && l.status !== 'Paid'), bc = list('bc');
    const owe = (f) => loans.filter((l) => l.friendId === f.id || (l.person && l.person === f.name));
    const loanV = (l) => `<span class="sens">${esc(U.money(CurrencyEngine.loanRemaining(l), l.currency))}</span><small>${l.type === 'lent' ? 'Owes you' : 'You owe'}</small>`;
    const known = new Set(friends.flatMap(owe).map((l) => l.id));
    b.innerHTML = (fam.length || friends.length || loans.length || bc.length
      ? part('Family', fam.map((m) => row('', esc(m.name || 'Member'), esc(m.isHead ? 'You' : m.relationship || m.relation || ''), '', "R.goto('family')")).join(''), isModOn('family') ? link('Open', "R.goto('family')") : '') +
        part('Contacts', friends.map((f) => { const l = owe(f)[0]; return row('', esc(f.name), esc(f.notes || ''), l ? loanV(l) : '', `Friends.edit('${id(f.id)}')`); }).join(''), link('Add', 'Friends.openAdd()')) +
        part('Money owed', loans.filter((l) => !known.has(l.id)).map((l) => row('', esc(l.person), l.dueDate ? 'Until ' + esc(plain(l.dueDate)) : '', loanV(l), "R.goto('loans')")).join(''), link('Add', 'Loans.openAdd()')) +
        part('Savings circle (BC)', bc.map((c) => row('', esc(c.name), 'Round ' + esc(c.currentRound || 1) + ' of ' + esc(c.totalRounds || c.members || ''), `<span class="sens">${esc(U.money(+c.contribution || 0, c.currency))}</span><small>Each round</small>`, `BCModule.openDetail('${id(c.id)}')`)).join(''), link('Add', 'BCModule.openAdd()'))
      : '<div class="wt-start wt-start--page"><h3>Nobody here yet</h3><p>Family, contacts, and who owes whom.</p><div class="wt-start__a"><button type="button" class="btn btn-p" data-act="Friends.openAdd()">Add a contact</button><button type="button" class="btn btn-g" data-act="Loans.openAdd()">Add a loan</button></div></div>') +
      words(GROUPS.people, 'Pages in People');
  }

  /* ── Navigation: words, and the tops of your own cards to go back to the desk ── */
  function stub() {
    const cs = objects().cards.slice(-3).map((x) => x.c);
    while (cs.length < 3) cs.unshift('#1b1c1e');
    return `<span class="wt-stub" aria-hidden="true">${cs.map((c) => `<i style="--c:${c}"></i>`).join('')}</span>`;
  }
  function tabs() {
    const pg = S.currentPage, at = placeOf(pg), homeOn = pg === 'dashboard';
    return `<button type="button" class="ti wt-back${homeOn ? ' on' : ''}" role="tab" aria-selected="${homeOn}" aria-label="Wallet" data-act="Wallet.toDesk()">${stub()}<span>Wallet</span></button>` +
      Object.keys(PLACES).map((g) => `<button type="button" class="ti${at === g ? ' on' : ''}" role="tab" aria-selected="${at === g}" data-act="R.goto('${PLACES[g][1]}')"><span>${PLACES[g][0]}</span></button>`).join('');
  }
  function toDesk() {
    if (S.currentPage !== 'dashboard') { R.goto('dashboard'); return; }
    if (opened) Desk.toggle(opened, false);
    window.scrollTo({ top: 0, behavior: still() ? 'auto' : 'smooth' });
  }
  function side() {
    const pg = S.currentPage, at = placeOf(pg);
    const ni = (p, n, c) => `<button type="button" class="ni${c || ''}${pg === p ? ' on' : ''}" data-pg="${p}"${pg === p ? ' aria-current="page"' : ''}><span class="ni-txt">${n}</span></button>`;
    const kids = (g) => GROUPS[g].filter(([p, , sys]) => (sys || isModOn(p)) && document.getElementById('pg-' + p)).map(([p, n]) => ni(p, n)).join('');
    return ni('dashboard', 'Wallet', ' wt-word') + Object.keys(PLACES).map((g) => ni(PLACES[g][1], PLACES[g][0], ' wt-word') + (at === g ? '<div class="wt-kids">' + kids(g) + '</div>' : '')).join('') +
      '<div class="wt-sys">' + [['settings', 'Settings'], ['security', 'Security'], ['timeline', 'Activity'], ['trash', 'Trash'], ['help', 'Help']].map(([p, n]) => ni(p, n)).join('') + '</div>';
  }
  function nav() {
    const sb = document.getElementById('sbNav'), bt = document.getElementById('btabs');
    if (sb) sb.innerHTML = side();
    if (bt) { bt.setAttribute('role', 'tablist'); bt.setAttribute('aria-label', 'Main navigation'); bt.innerHTML = tabs(); }
    document.body.dataset.place = S.currentPage === 'dashboard' ? 'desk' : placeOf(S.currentPage) || 'other';
  }

  /* ── The country question ── */
  const hasCountry = () => !!(S.user && (S.user.country || (S.user.secondaryCountries || []).length));
  /** Asks for a country. Resolves to its code, or '' when closed. add: one more, beside those already chosen. */
  function askCountry(opt = {}) {
    return new Promise((done) => {
      document.getElementById('wlCountry')?.remove();
      const o = document.createElement('div');
      o.id = 'wlCountry'; o.className = 'vc-sheet-overlay wt-ask'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', opt.add ? 'Add a country' : 'Your country');
      o.innerHTML = `<div class="vc-sheet-panel"><div class="wt-ask__h"><h2>${opt.add ? 'Add a country' : 'Which country are you in?'}</h2><button type="button" class="wt-act" data-x>Close</button></div><p>${opt.add ? 'Its banks, cards and networks join your lists.' : 'You will only be shown its banks, cards and networks.'}</p>` +
        '<input class="inp" type="search" placeholder="Search countries" aria-label="Search countries" autocomplete="off"><div class="wt-ask__l"></div></div>';
      const box = o.querySelector('.wt-ask__l'), inp = o.querySelector('input'), here = OB._localRegion();
      const mine = [S.user.country, ...(S.user.secondaryCountries || [])];
      const draw = () => {
        const q = inp.value.trim().toLowerCase();
        const l = OB._world().filter((c) => !(opt.add && mine.includes(c.code)) && (!q || c.name.toLowerCase().includes(q) || c.code.toLowerCase() === q));
        if (!q) l.sort((a, b) => (b.code === here) - (a.code === here));
        box.innerHTML = l.map((c) => `<button type="button" class="wt-line" data-c="${c.code}">${esc(c.name)}</button>`).join('') || '<p class="wt-none">No country by that name.</p>';
      };
      const under = document.querySelector('#overlay.on'), back = document.activeElement;
      const shut = (code) => {
        FocusTrap.release(); o.remove(); ScrollLock.sync();
        if (under && under.classList.contains('on')) { FocusTrap.trap(under, () => Modal.close()); if (back && back.isConnected) back.focus({ preventScroll: true }); }
        done(code || '');
      };
      o.addEventListener('click', (e) => {
        const c = e.target.closest('[data-c]');
        if (c) { if (!opt.quiet) choose(c.dataset.c, opt.add); shut(c.dataset.c); } else if (e.target === o || e.target.closest('[data-x]')) shut('');
      });
      inp.addEventListener('input', draw);
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { const f = box.querySelector('[data-c]'); if (f && inp.value) { e.preventDefault(); f.click(); } } });
      draw();
      document.body.appendChild(o);
      ScrollLock.sync();
      FocusTrap.trap(o, () => shut(''));
      setTimeout(() => inp.focus({ preventScroll: true }), 60);
    });
  }
  function choose(code, add) {
    if (add && S.user.country) S.user.secondaryCountries = [...new Set([...(S.user.secondaryCountries || []), code])].filter((c) => c !== S.user.country);
    else {
      const fresh = !S.user.country && !['banks', 'cards', 'cash', 'investments'].some((k) => list(k).length);
      S.user.country = code;
      if (fresh || !S.user.currency) S.user.currency = (typeof countryCurrency === 'function' && countryCurrency(code)) || 'USD';
    }
    if (S.unlocked) Store.save();
  }
  /** Forms that offer a country's banks, cards, networks or circles wait until a country is known. */
  function gate(mod) {
    if (!mod || mod._asks || typeof mod.openAdd !== 'function') return;
    const open = mod.openAdd;
    mod._asks = true;
    mod.openAdd = function (...a) { return hasCountry() ? open.apply(mod, a) : askCountry().then((c) => (c ? open.apply(mod, a) : undefined)); };
  }
  [Banks, Cards, Sims, typeof BCModule !== 'undefined' ? BCModule : null, Exp].forEach(gate);

  /** Something moved in the vault: keep the strip and the desk true. */
  // Laid out again before the next frame is drawn, so nothing is ever left standing at the old width
  let wide = 0;
  window.addEventListener('resize', () => {
    const h = document.getElementById('wlDesk');
    if (!h || S.currentPage !== 'dashboard' || !S.unlocked || !Desk.el) return;
    // A phone keyboard or a hiding address bar changes only the height: the pile stays as it is
    if (h.clientWidth === wide) return;
    wide = h.clientWidth;
    Desk.render(h);
  });
  document.addEventListener('vc:locked', () => { query = ''; opened = null; entered = false; told = null; fan.clear(); Desk.st.clear(); Desk.h.v = 0; const h = document.getElementById('dashBody'); if (h) h.innerHTML = ''; const q = document.getElementById('wlQ'); if (q) q.value = ''; });

  return { objects, home, search, searchKey, searchAll, carry, doc, openDocs, mini, bankMini, money, papers, people, nav, toDesk, askCountry, hasCountry, choose, pocket, cardThing, pick, open: (k) => Desk.toggle(k, true), get opened() { return opened; } };
})();
window.Wallet = Wallet;
