'use strict';
/* openMoneySheet, openAssetsSheet, openIdentitySheet, openMore, closeMore, togglePrivacy, toggleSidebar, initSidebar, buildSettTabs, getTabPrefs, saveTabPrefs, renderFinanceHome, renderVaultHome, renderAssetsHome, buildNav, patchNavActiveState */

function dismissSheetOverlay(overlay) {
  if (!overlay) return;
  if (typeof FocusTrap !== 'undefined') FocusTrap.release();
  overlay.remove();
  if (typeof ScrollLock !== 'undefined') ScrollLock.sync();
}

function armSheetOverlay(overlay) {
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) dismissSheetOverlay(overlay);
  });
  if (typeof ScrollLock !== 'undefined') ScrollLock.sync();
  if (typeof FocusTrap !== 'undefined') {
    FocusTrap.trap(overlay, () => dismissSheetOverlay(overlay));
  }
}

/** The exact figure of a page, or how many records it holds. */
function navValue(id) {
  const i = typeof Ledger !== 'undefined' ? Ledger.info(id) : null;
  if (i && i.n != null) return '<span class="vc-sheet-tile-badge sens">' + escHtml(U.money(i.n)) + '</span>';
  const n = (S[id] || []).length;
  return n ? '<span class="vc-sheet-tile-badge">' + n + '</span>' : '';
}

function openHubSheet(id, title, groups) {
  document.getElementById(id)?.remove();
  const overlay = document.createElement('div');
  overlay.id = id;
  overlay.className = 'vc-sheet-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-label', title);
  const ctx = typeof ContextSwitcher !== 'undefined' ? ContextSwitcher.get() : 'ALL';
  const shown = groups.map(([label, items]) => [label, items.filter((m) => isModOn(m.id))]).filter((g) => g[1].length);
  const body = shown.map(([label, items]) => (label ? '<h3 class="vc-sheet-section">' + label + '</h3>' : '') + '<div class="vc-sheet-grid">' +
    items.map((m) => '<button type="button" class="vc-sheet-tile" data-act="ActHelpers.closeSheetGoto(\'' + id + '\',\'' + m.id + '\')"><span class="vc-icon-wrap vc-icon-wrap--sheet">' + VC.modIcon(m, 20) + '</span><span class="vc-sheet-tile-label">' + m.n + '</span>' + navValue(m.id) + '</button>').join('') + '</div>').join('') ||
    '<p class="lg-none">Every page in this group is switched off.</p><button type="button" class="btn btn-g" data-act="ActHelpers.closeSheetGotoModules(\'' + id + '\')">Choose pages in Settings</button>';
  overlay.innerHTML = '<div class="vc-sheet-panel"><div class="vc-sheet-handle" aria-hidden="true"></div>' +
    '<h2 class="vc-sheet-kicker">' + title + (ctx && ctx !== 'ALL' ? ' in ' + escHtml(U.cname(ctx)) : '') + '</h2>' + body + '</div>';
  document.body.appendChild(overlay);
  armSheetOverlay(overlay);
}

// Banking = accounts and payment rails; Cashflow = obligations and money in and out
function openMoneySheet() {
  openHubSheet('moneySheet', 'Money', [
    ['Banking', [{ id: 'banks', ic: 'bank', n: 'Banks' }, { id: 'cards', ic: 'card', n: 'Cards' }, { id: 'cash', ic: 'banknote', n: 'Cash' }, { id: 'payids', ic: 'qr', n: 'Payment handles' }]],
    ['Cashflow', [{ id: 'loans', ic: 'handshake', n: 'Loans' }, { id: 'expenses', ic: 'repeat', n: 'Expenses' }, { id: 'bc', ic: 'refresh-cw', n: 'Savings circle (BC)' }, { id: 'remits', ic: 'send', n: 'Remittances' }, { id: 'giving', ic: 'heart', n: 'Giving' }]],
  ]);
}
window.openMoneySheet = openMoneySheet;

// Vehicles, metals and gadgets live under Property
function openAssetsSheet() {
  openHubSheet('assetsSheet', 'Wealth', [['', [{ id: 'investments', ic: 'trending-up', n: 'Investments' }, { id: 'bonds', ic: 'ticket', n: 'Bonds' }, { id: 'assets', ic: 'layers', n: 'Property' }]]]);
}
window.openAssetsSheet = openAssetsSheet;

function openIdentitySheet() {
  openHubSheet('identitySheet', 'Identity', [['', [{ id: 'documents', ic: 'id-card', n: 'Documents' }, { id: 'sims', ic: 'smartphone', n: 'SIM cards' }, { id: 'emails', ic: 'mail', n: 'Emails' }, { id: 'digital', ic: 'key', n: 'Digital' }, { id: 'friends', ic: 'user', n: 'Contacts' }]]]);
}
window.openIdentitySheet = openIdentitySheet;

function moreItemIcon(id, size = 22) {
  const extra = { search: 'search', backup: 'share', security: 'shield', settings: 'settings', help: 'book' };
  if (extra[id]) return VC.icon(extra[id], size);
  const mod = ALL_MODULES.find((x) => x.id === id);
  return mod ? VC.modIcon(mod, size) : VC.icon('list', size);
}

function openMore() {
  document.getElementById('moreOverlay')?.remove();
  const overlay = document.createElement('div');
  overlay.id = 'moreOverlay';
  overlay.className = 'vc-more-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-label', 'Vault menu');
  // Header outside scroll — never slides under status bar / Dynamic Island
  const vis = id => id === 'dashboard' || id === 'search' || id === 'settings' || id === 'backup' || id === 'security' || id === 'help' || isModOn(id);
  const navGroups = [
    { label:'Home', items:[
      {id:'dashboard',n:'Wallet'},{id:'family',n:'Family'},
    ].filter(m => m.id === 'dashboard' || vis(m.id))},
    { label:'Banking', items:[
      {id:'banks',n:'Banks'},{id:'cards',n:'Cards'},{id:'cash',n:'Cash'},{id:'payids',n:'Payment Handles'},
    ].filter(m => vis(m.id))},
    { label:'Wealth', items:[
      {id:'investments',n:'Investments'},{id:'bonds',n:'Bonds'},{id:'assets',n:'Property'},
    ].filter(m => vis(m.id))},
    { label:'Cashflow', items:[
      {id:'loans',n:'Loans'},{id:'expenses',n:'Expenses'},{id:'bc',n:'Savings circle (BC)'},{id:'remits',n:'Remittances'},{id:'giving',n:'Giving'},
    ].filter(m => vis(m.id))},
    { label:'Identity', items:[
      {id:'documents',n:'Documents'},{id:'sims',n:'SIM Cards'},{id:'emails',n:'Emails'},
      {id:'digital',n:'Digital'},{id:'friends',n:'Contacts'},
    ].filter(m => vis(m.id))},
    { label:'Planning', items:[
      {id:'zakat',n:'Zakat'},{id:'tax',n:'Tax'},{id:'credit',n:'Credit Score'},{id:'currency',n:'Currency'},
    ].filter(m => vis(m.id))},
    { label:'Tools', items:[
      {id:'import',n:'Smart Import'},{id:'reminders',n:'Reminders'},{id:'alerts',n:'Alerts'},
      {id:'timeline',n:'Timeline'},{id:'search',n:'Search'},{id:'trash',n:'Trash'},
    ].filter(m => vis(m.id))},
    { label:'System', items:[
      {id:'settings',n:'Settings'},{id:'help',n:'Help'},
    ]},
  ].filter(g => g.items.length > 0);
  const bodyHtml = navGroups.map(group =>
    '<div class="lg-more-group"><h3 class="vc-sheet-section">' + group.label + '</h3>' +
    '<div class="vc-sheet-grid">' +
    group.items.map(m =>
      '<button type="button" class="vc-sheet-tile" data-act="ActHelpers.closeSheetGoto(\'moreOverlay\',\'' + m.id + '\')">' +
      '<span class="vc-icon-wrap vc-icon-wrap--sheet">' + moreItemIcon(m.id, 22) + '</span>' +
      '<span class="vc-sheet-tile-label">' + m.n + '</span>' +
      '</button>'
    ).join('') +
    '</div></div>'
  ).join('');
  overlay.innerHTML =
    '<div class="vc-more-header">' +
    '<h2>All pages</h2>' +
    '<button type="button" data-act="ActHelpers.closeSheetGoto(\'moreOverlay\',\'\')" aria-label="Close" class="icb">' + VC.icon('xmark', 20) + '</button>' +
    '</div>' +
    '<div class="vc-more-body">' +
    bodyHtml +
    '</div>';
  document.body.appendChild(overlay);
  if (typeof ScrollLock !== 'undefined') ScrollLock.sync();
  if (typeof FocusTrap !== 'undefined') FocusTrap.trap(overlay, () => closeMore());
}
function closeMore() {
  if (typeof FocusTrap !== 'undefined') FocusTrap.release();
  document.getElementById('moreOverlay')?.remove();
  if (typeof ScrollLock !== 'undefined') ScrollLock.sync();
  const el = document.getElementById('moreSheet');
  if (el) el.style.display = 'none';
}
window.openMore = openMore;
window.closeMore = closeMore;

// ===================== PRIVACY MODE =====================
function togglePrivacy() {
  S.privacyMode = !S.privacyMode;
  document.body.classList.toggle('privacy', S.privacyMode);
  if (typeof VC !== 'undefined') {
    VC.setBtnIcon(document.getElementById('privBtn'), S.privacyMode ? 'eye' : 'eye-off', 18);
    document.querySelectorAll('[data-vc-icon="eye-off"],[data-vc-icon="eye"]').forEach((el) => {
      if (el.id !== 'privBtn') VC.setBtnIcon(el, S.privacyMode ? 'eye' : 'eye-off', 18);
    });
  }
}

function toggleSidebar() {
  const collapsed = document.body.classList.toggle('sidebar-collapsed');
  localStorage.setItem('vo_sidebar_collapsed', collapsed ? '1' : '0');
}

function initSidebar() {
  if (localStorage.getItem('vo_sidebar_collapsed') === '1') {
    document.body.classList.add('sidebar-collapsed');
  }
}

// ===================== BUILD NAV =====================
function hubTileIcon(id, size = 22) {
  const extra = { credit: 'gauge', gold: 'gem', vehicles: 'car', gadgets: 'laptop' };
  const mod = ALL_MODULES.find((m) => m.id === id);
  return VC.icon(mod?.ic || extra[id] || 'list', size);
}

function buildSettTabs() {
  const el = document.getElementById('settTabs');
  if (!el) return;
  // Ordering law: identity top → rare middle → destructive/legal bottom (see IA-RATIONALE.md)
  const tabs = [
    ['account', 'Account', 'users'],
    ['general', 'General', 'grid'],
    ['appearance', 'Appearance', 'settings'],
    ['accessibility', 'Access', 'eye'],
    ['notifications', 'Alerts', 'bell'],
    ['privacy', 'Privacy', 'lock'],
    ['about', 'About', 'book'],
  ];
  const cur = (typeof SettingsNav !== 'undefined' ? SettingsNav.current : null) || 'account';
  el.innerHTML = tabs.map(([id, label, ic]) =>
    `<button type="button" class="cap-tab tab-pill${cur === id ? ' on' : ''}" role="tab" aria-selected="${cur === id}" data-act="SettingsNav.show('${U.actId(id)}')">${VC.icon(ic, 14)}<span>${label}</span></button>`
  ).join('');
}

function getTabPrefs() {
  try { return JSON.parse(localStorage.getItem('vo_tab_prefs')||'{}'); } catch(e) { return {}; }
}
function saveTabPrefs(prefs) {
  localStorage.setItem('vo_tab_prefs', JSON.stringify(prefs));
}

const hubRow = (id, ic, label, one, many) => {
  const n = (S[id] || []).length, i = typeof Ledger !== 'undefined' ? Ledger.info(id) : null;
  return Ledger.row({ ic, t: label, s: n ? n + ' ' + (n === 1 ? one : many) : 'Nothing yet', v: i && i.n != null ? escHtml(U.money(i.n)) : '', sens: true, act: "R.goto('" + id + "')" });
};

function renderFinanceHome() {
  const b = document.getElementById('finance-home-body');
  if (b) Wallet.money(b);
}

function renderVaultHome() {
  const b = document.getElementById('vault-home-body');
  if (b) Wallet.papers(b);
}

function renderAssetsHome() {
  const b = document.getElementById('assets-home-body');
  if (!b) return;
  // Vehicles, metals and gadgets are filters inside Property
  b.innerHTML = [['investments', 'trending-up', 'Investments', 'holding', 'holdings'], ['bonds', 'ticket', 'Bonds and savings', 'holding', 'holdings'], ['assets', 'layers', 'Property', 'item, with vehicles and metals', 'items, with vehicles and metals']]
    .filter((r) => isModOn(r[0])).map((r) => hubRow(...r)).join('');
}

function renderHomeModules() {
  const grid = document.getElementById('homeModGrid');
  if (!grid || typeof VC === 'undefined') return;
  // Locked welcome grid — each tile opens that module after unlock (or queues via data-act)
  const mods = [
    { ic: 'bank', label: 'Banks', page: 'banks' },
    { ic: 'card', label: 'Cards', page: 'cards' },
    { ic: 'trending-up', label: 'Invest', page: 'investments' },
    { ic: 'layers', label: 'Assets', page: 'assets' },
    { ic: 'smartphone', label: 'SIMs', page: 'sims' },
    { ic: 'mail', label: 'Emails', page: 'emails' },
    { ic: 'laptop', label: 'Gadgets', page: 'gadgets' },
    { ic: 'id-card', label: 'Docs', page: 'documents' },
    { ic: 'repeat', label: 'Subs', page: 'expenses' },
    { ic: 'key', label: 'Logins', page: 'digital' },
    { ic: 'shield', label: 'Security', page: 'security' },
    { ic: 'receipt', label: 'Expenses', page: 'expenses' },
  ];
  grid.innerHTML = mods.map(m =>
    `<button type="button" class="home-mod-tile" data-act="ActHelpers.homeModGoto('${m.page}')" aria-label="${m.label}">
      <span class="home-mod-ic">${VC.icon(m.ic, 20)}</span>
      <span class="home-mod-label">${m.label}</span>
    </button>`
  ).join('');
}

function buildNav() {
  if (S.user && S.user.country && typeof SMART_DB !== 'undefined' && Array.isArray(SMART_DB.banks)) {
    const uc = S.user.country;
    SMART_DB.banks.sort((a, b) => (a.country === uc ? 0 : 1) - (b.country === uc ? 0 : 1));
  }
  const active = ALL_MODULES.filter(m => isModOn(m.id));
  const appVer = (typeof window !== 'undefined' && window.VER) || (typeof VER !== 'undefined' ? VER : (typeof APP_VERSION !== 'undefined' ? APP_VERSION : '4.8.2'));
  const navKey = active.map(m => m.id).sort().join(',') + '|' + (S.user?.country || '') + '|' + appVer + '|nav-v5';
  const sbNav = document.getElementById('sbNav');
  const btabs = document.getElementById('btabs');
  if (sbNav && btabs && navKey === buildNav._cacheKey && sbNav.children.length) {
    patchNavActiveState();
    return;
  }
  buildNav._cacheKey = navKey;

  Wallet.nav();

  const nameEl = document.getElementById('sbUser');
  if (nameEl) nameEl.textContent = (S.user.name || 'User') + ' · v' + appVer;

  // Only things that can go in the wallet; everything else has its own word elsewhere
  const add = [['cards', 'Card', 'Cards.openAdd()'], ['documents', 'Passport, ID or paper', 'Wallet.openDocs()'], ['sims', 'SIM', 'Sims.openAdd()'], ['assets', 'Car or property', 'Assets.openAdd()'],
    ['banks', 'Bank account', 'Banks.openAdd()'], ['cash', 'Cash', 'Cash.openAdd()'], ['loans', 'Loan', 'Loans.openAdd()'], ['friends', 'Contact', 'Friends.openAdd()']].filter((q) => isModOn(q[0]));
  add.push(['', 'Describe it in words', 'SmartAdd.open()'], ['', 'Read a photo or file', 'AIImport.openImportModal()']);
  const fabItems = add.map(([, t, act]) => `<button type="button" class="fmi" role="menuitem" data-act="${act};FAB.close()">${t}</button>`);
  const fabMenu = document.getElementById('fabMenu');
  if (fabMenu) {
    fabMenu.innerHTML = fabItems.join('');
    if (!fabMenu.classList.contains('on')) {
      fabMenu.hidden = true;
      fabMenu.setAttribute('inert', '');
      fabMenu.setAttribute('aria-hidden', 'true');
    }
  }
  patchNavActiveState();
  if (typeof VC !== 'undefined') VC.refreshShellIcons();
}

function patchNavActiveState() {
  if (typeof Ledger !== 'undefined') Ledger.sync(true);
  if (typeof Wallet !== 'undefined') Wallet.nav();
}

// ===================== SMART ADD (offline pattern detection) =====================
