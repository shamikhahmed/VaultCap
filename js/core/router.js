'use strict';
// ===================== ROUTER =====================
const R = {
  showProfilePicker() {
    if (VaultProfiles.active() === 'personal' && !VaultProfiles.isDevMode()) {
      this.showLock();
      return;
    }
    ['pgHome', 'pgLock', 'pgOnboard', 'app'].forEach(id => { const e = document.getElementById(id); if (e) e.style.display = 'none'; });
    const pp = document.getElementById('pgProfilePicker');
    if (!pp) { this.showLock(); return; }
    const active = VaultProfiles.active();
    const ppCards = document.getElementById('ppCards');
    if (ppCards) {
      ppCards.innerHTML =
        '<div data-act="R._pickProfile(\'personal\')" style="display:flex;align-items:center;gap:14px;padding:18px;background:' + (active === 'personal' ? 'rgba(0,213,255,.12)' : 'var(--glass)') + ';border:1.5px solid ' + (active === 'personal' ? 'rgba(0,213,255,.5)' : 'var(--border)') + ';border-radius:16px;cursor:pointer;touch-action:manipulation">' +
        '<div class="chip-ic" style="font-size:2.125rem;display:flex;align-items:center">' + (typeof VC !== 'undefined' ? VC.icon('wallet', 34) : '') + '</div><div class="vc-ix-5"><div class="vc-ix-77">My Vault</div><div class="vc-ix-8">Your private encrypted vault</div></div><div style="font-size:1.25rem;color:var(--text3)"><i class="lg-chev" aria-hidden="true"></i></div></div>' +
        '<button type="button" data-act="VaultProfiles.startDemo()" style="width:100%;margin-top:10px;padding:14px;background:var(--glass);border:1px solid var(--border);border-radius:14px;color:var(--text2);font-size:0.8125rem;font-weight:600;cursor:pointer;touch-action:manipulation">New here? Take the guided demo</button>' +
        (VaultProfiles.isDevMode() ? '<div data-act="R._pickProfile(\'test\')" style="display:flex;align-items:center;gap:14px;padding:14px;background:var(--glass);border:1px solid var(--border);border-radius:14px;cursor:pointer;margin-top:8px"><div class="chip-ic">' + (typeof VC !== 'undefined' ? VC.icon('settings', 24) : '') + '</div><div class="vc-ix-5"><div style="font-size:0.8125rem;font-weight:700">Test Sandbox</div><div class="vc-ix-3">Developer only</div></div></div>' : '');
    }
    pp.style.display = 'flex';
  },
  _pickProfile(profileId) {
    if (profileId !== VaultProfiles.active()) {
      VaultProfiles.switch(profileId);
    } else {
      const pp = document.getElementById('pgProfilePicker');
      if (pp) pp.style.display = 'none';
      R.showLock();
    }
  },
  showLock() {
    // Early demo LCP pins #pgHome with !important (index.html critical CSS) — release it once we leave home
    document.documentElement.removeAttribute('data-vc-demo');
    if (window.__vcActivateDeferredCss) window.__vcActivateDeferredCss();
    ['pgHome', 'pgOnboard', 'app', 'pgProfilePicker'].forEach(id => { const e = document.getElementById(id); if (e) e.style.display = 'none'; });
    document.body.classList.add('on-lock');
    document.body.classList.remove('hide-btabs');
    const tw = document.getElementById('toastWrap');
    if (tw) tw.innerHTML = '';
    const lk = document.getElementById('pgLock');
    lk.style.display = 'flex';
    PIN.reset();
    this.startClock();
    const needsMigrate = !VaultProfiles.isDemo() && typeof VaultDB !== 'undefined' && VaultDB.getAuthMode && VaultDB.getAuthMode() === 'passphrase';
    const dots = document.getElementById('pdots');
    const keypad = document.querySelector('.lk-bot .keypad');
    const migBox = document.getElementById('ppMigrate');
    if (dots) dots.style.display = needsMigrate ? 'none' : '';
    if (keypad) keypad.style.display = needsMigrate ? 'none' : '';
    if (migBox) {
      migBox.style.display = needsMigrate ? 'block' : 'none';
      if (needsMigrate) {
        ['ppMigPass', 'ppMigPin', 'ppMigPin2'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
        const err = document.getElementById('ppMigErr'); if (err) err.textContent = '';
      }
    }
    const sub = document.getElementById('lkSub');
    if (sub) {
      if (VaultProfiles.isDemo()) sub.textContent = 'Sample vault — fictional data';
      else if (needsMigrate) sub.textContent = 'Migrate to PIN unlock';
      else if (S.user.name) sub.textContent = 'Welcome back, ' + S.user.name;
      else sub.textContent = 'Enter your 6-digit PIN';
    }
    // Demo: offer the sample PIN as a button instead of printing it on screen
    const hint = document.querySelector('#pgLock .lk-hint');
    let dpb = document.getElementById('demoPinBtn');
    if (VaultProfiles.isDemo() && hint && !dpb) {
      dpb = document.createElement('button');
      dpb.type = 'button'; dpb.id = 'demoPinBtn'; dpb.className = 'lk-switch-vault lk-demo-pin';
      dpb.textContent = 'Use sample PIN';
      dpb.setAttribute('data-act', 'PIN.fillDemo()');
      hint.insertBefore(dpb, hint.firstChild);
    }
    if (dpb) dpb.style.display = VaultProfiles.isDemo() ? '' : 'none';
    const sp = document.getElementById('switchProfileBtn');
    // Always show — Personal + Demo always available; unlock target with its own PIN
    if (sp) sp.style.display = '';
    const fp = document.getElementById('forgotPinLink');
    if (fp) fp.style.display = VaultProfiles.isDemo() || needsMigrate ? 'none' : (S.fails >= 3 ? 'inline' : 'none');
    if (typeof getVaultId === 'function') getVaultId();
    ThemeEngine.renderDots();
    // Biometric unlock button
    let bio = document.getElementById('waUnlockBtn');
    if (!bio) {
      const bot = document.querySelector('.lk-bot');
      if (bot) {
        bio = document.createElement('button');
        bio.type = 'button';
        bio.id = 'waUnlockBtn';
        bio.className = 'btn btn-g';
        bio.style.cssText = 'width:100%;max-width:280px;margin:10px auto 0;display:none;padding:12px;font-weight:600';
        bio.textContent = 'Unlock with biometrics';
        bio.onclick = () => {
          if (typeof WebAuthnUnlock === 'undefined') return;
          WebAuthnUnlock.authenticate().then(r => {
            if (r && r.prfUnlock) {
              S.fails = 0; S.lockedUntil = 0;
              try { LockoutStore.clear(); } catch (e) {}
              VaultDB.load().then(data => {
                if (data) Store.hydrate(data);
                if (!Array.isArray(S.bills)) S.bills = [];
                R.unlock();
              }).catch(() => Toast.show('Biometric unlock failed — use PIN', 'error'));
            } else if (r && r.success) {
              Toast.show('Confirmed — enter PIN', 'info');
              document.getElementById('pd0')?.focus?.();
            } else if (r && r.error) {
              Toast.show(r.error, 'warning');
            }
          }).catch(e => Toast.show(e.message || 'Biometric failed', 'error'));
        };
        bot.insertBefore(bio, bot.firstChild);
      }
    }
    if (bio) {
      const showBio = !needsMigrate && !VaultProfiles.isDemo() && typeof WebAuthnUnlock !== 'undefined' && WebAuthnUnlock.isEnabled();
      bio.style.display = showBio ? 'block' : 'none';
    }
  },
  showHome() {
    ['pgLock', 'pgOnboard', 'app'].forEach(id => { const e = document.getElementById(id); if (e) e.style.display = 'none'; });
    document.body.classList.remove('on-lock');
    const home = document.getElementById('pgHome');
    if (home) home.style.display = 'flex';
    const hw = document.getElementById('hWelcome');
    const demo = typeof VaultProfiles !== 'undefined' && VaultProfiles.isDemo && VaultProfiles.isDemo();
    if (hw) hw.textContent = demo ? 'One made-up person\'s cards and papers'
      : (S.user.name ? `Welcome back, ${S.user.name}` : 'Your cards and papers, on this device only');
    const ob = document.getElementById('homeOpenBtn');
    if (ob) ob.textContent = demo ? 'Open the sample wallet' : 'Open my wallet';
    const dl = document.getElementById('homeDemoLink');
    if (dl) dl.style.display = demo ? 'none' : '';
    const polish = function () {
      ThemeEngine.renderDots();
      if (typeof renderHomeModules === 'function') renderHomeModules();
      if (typeof VC !== 'undefined') VC.refreshShellIcons();
    };
    if (demo || document.documentElement.getAttribute('data-vc-demo') === '1') {
      // Keep the demo LCP path light, but don't leave an empty grid for seconds:
      // fill it once the page has loaded and the main thread is idle.
      // The grid + icons live in the app bundle, so warm it first (also speeds up unlock).
      const run = () => {
        const p = typeof VaultLazy !== 'undefined' && VaultLazy.app ? VaultLazy.app() : Promise.resolve();
        p.then(polish, polish);
      };
      const idle = () => (window.requestIdleCallback ? requestIdleCallback(run, { timeout: 700 }) : setTimeout(run, 120));
      if (document.readyState === 'complete') idle(); else window.addEventListener('load', idle, { once: true });
    } else {
      polish();
    }
  },
  unlock() {
    const finish = () => {
      // Run live family migration if S.familyMembers is missing but S.family has data
      if ((!S.familyMembers || !S.familyMembers.length) && S.family) {
        const _fLive = S.family;
        if ((_fLive.head && _fLive.head.name) || (_fLive.members && _fLive.members.length)) {
          try {
            if (typeof Migrate === 'undefined' && typeof VaultLazy !== 'undefined') {
              VaultLazy.ensure('app').then(function () {
                if (typeof Migrate !== 'undefined') { Migrate._runFamilyV13(S); Store.save(); }
              }).catch(function () {});
            } else if (typeof Migrate !== 'undefined') {
              Migrate._runFamilyV13(S); Store.save();
            }
          } catch(e) {}
        }
      }
      S.unlocked = true; S.decoy = false;
      window._vosUnlocked = true;
      // Backfill bank↔card links for any orphan cards (existing vaults)
      if (typeof VaultRelations !== 'undefined') {
        const linked = VaultRelations.linkOrphanCards({ createBank: false });
        if (linked > 0) Store.save();
      }
      document.documentElement.removeAttribute('data-vc-demo');
      if (window.__vcActivateDeferredCss) window.__vcActivateDeferredCss();
      ['pgLock', 'pgHome', 'pgOnboard'].forEach(id => { const e = document.getElementById(id); if (e) e.style.display = 'none'; });
      document.body.classList.remove('on-lock');
      const fp = document.getElementById('forgotPinLink'); if (fp) fp.style.display = 'none';
      document.getElementById('app').style.display = 'flex';
      document.getElementById('fab').style.display = 'flex';
      if (typeof initSidebar === 'function') initSidebar();
      buildNav();
      this.goto('dashboard');
      setTimeout(() => Dash.render(), 50);
      Activity.log('Vault unlocked');
      if (typeof RatesEngine !== 'undefined') {
        RatesEngine.init().then(() => {
          if (S.currentPage === 'dashboard' && typeof Dash !== 'undefined') Dash.render();
        });
      }
      if (typeof NetWorthHistory !== 'undefined') {
        try { NetWorthHistory.onUnlock(); } catch (e) {}
      }
    };
    // App shell (Dash/nav/modules) then catalog — not on first-load boot chunk
    const afterApp = () => {
      if (typeof VaultLazy !== 'undefined' && typeof SMART_DB === 'undefined') {
        VaultLazy.ensure('smartDb').then(finish).catch(finish);
      } else {
        finish();
      }
    };
    if (typeof VaultLazy !== 'undefined' && typeof Dash === 'undefined') {
      VaultLazy.ensure('app').then(afterApp).catch(() => {
        Toast.show('App modules failed to load', 'error');
        afterApp();
      });
    } else {
      afterApp();
    }
    setTimeout(() => {
      if (typeof DataIntegrity !== 'undefined') {
        const r = DataIntegrity.check();
        const issues = r.highCount + r.posCount;
        if (issues > 0) {
          let shown = false;
          try { shown = sessionStorage.getItem('vos_integrity_toast') === '1'; } catch (e) {}
          if (!shown) {
            const appOn = document.getElementById('app')?.style.display === 'flex';
            const onLock = document.body.classList.contains('on-lock')
              || document.getElementById('pgLock')?.style.display === 'flex';
            if (!appOn || onLock) return;
            try { sessionStorage.setItem('vos_integrity_toast', '1'); } catch (e) {}
            Toast.show(`Vault scan: ${issues} issue(s) found — check Integrity in Settings`, 'warn', 5000);
          }
        }
      }
    }, 2000);
    setTimeout(() => {
      if (typeof VaultRecovery !== 'undefined') VaultRecovery.check();
    }, 1500);
    setTimeout(() => {
      if (typeof VaultSafety !== 'undefined') VaultSafety.maybeOfferRestore();
    }, 2200);
    if (VaultProfiles.isDemo() && localStorage.getItem('vo_demo_guide_pending') === '1') {
      localStorage.removeItem('vo_demo_guide_pending');
      if (!localStorage.getItem('vo_demo_guide_seen')) {
        localStorage.setItem('vo_demo_guide_seen', '1');
        setTimeout(() => VaultProfiles.showDemoGuide(), 500);
      }
    }
    setTimeout(() => {
      if (typeof Reminders !== 'undefined' && Reminders.checkAndNotify) Reminders.checkAndNotify();
    }, 2500);
    setTimeout(() => {
      if (!window._backupPrompted) {
        window._backupPrompted = true;
        const _lb = S.user?.lastBackup ? new Date(S.user.lastBackup) : null;
        const _days = _lb ? Math.floor((Date.now() - _lb) / (1000*60*60*24)) : 999;
        if (_days > 14 && !VaultProfiles.isDemo()) {
          Toast.show(
            _days >= 999
              ? 'You have never backed up your vault. <button type="button" class="cpbtn" data-act="ExIm.export(\'vos\')">Backup Now</button>'
              : `Last backup was ${_days} days ago. <button type="button" class="cpbtn" data-act="ExIm.export(\'vos\')">Backup Now</button>`,
            'warn', 8000
          , true);
        }
      }
    }, 3000);
    // Auto-purge trash items older than 30 days
    const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000;
    const before = (S.trash||[]).length;
    S.trash = (S.trash||[]).filter(item => new Date(item.deletedAt).getTime() > cutoff);
    if (S.trash.length < before) Store.save();
    if (S.autoLock) this.resetTimer();
    // OB (index.html inline onboarding) is the active system; Onboarding overlay is retired.
    if (S._clockTimer) clearInterval(S._clockTimer);
  },
  lock() {
    const finishLock = () => {
      S.unlocked = false; clearTimeout(S._timer);
      VaultDB.sessionKey = null;
      if (navigator.vibrate) navigator.vibrate(50);
      document.getElementById('app').style.display = 'none';
      document.getElementById('fab').style.display = 'none';
      Modal.close();
      Store._saveWidgetSnapshot();
      this.showLock();
      WalletLock.turn('lock');
      Activity.log('Vault locked');
    };
    Store.flush().then(finishLock).catch(finishLock);
  },
  goto(pg, force = false) {
    if (pg === 'ai-import') pg = 'import';
    const alias = PAGE_ALIASES[pg];
    if (alias) {
      S.aF = alias.filter;
      pg = alias.target;
    }
    if (typeof isPageModOn === 'function' && !isPageModOn(pg)) {
      Toast.show('Module hidden — enable in Settings', 'info', 2000);
      pg = 'dashboard';
    }
    updatePageChrome(pg);
    const prev = S.currentPage;
    // Save scroll position for the page we're leaving
    window._scrollCache = window._scrollCache || {};
    // 6.0: the document scrolls (no inner .pb scrollers) — remember where each screen was
    const scrollY = () => (window.ScrollLock ? ScrollLock.currentY() : window.scrollY);
    const scrollTo = (y) => (window.ScrollLock ? ScrollLock.scrollTo(y) : window.scrollTo(0, y));
    if (prev && prev !== pg) window._scrollCache[prev] = scrollY();
    S.currentPage = pg;
    document.title = (pg.charAt(0).toUpperCase() + pg.slice(1).replace(/-/g, ' ')) + ' — VaultCap';
    document.querySelectorAll('.page').forEach(p => {
      p.classList.remove('on');
      p.style.opacity = '';
      p.style.transform = '';
      p.style.transition = '';
    });
    const el = document.getElementById('pg-' + pg);
    if (el) {
      el.classList.add('on');
      // force / reduce-motion: skip opacity:0 flash (Playwright treats opacity:0 as hidden)
      if (isFastNavigation() || force) {
        el.style.opacity = '';
        el.style.transform = '';
        el.style.transition = '';
        if (prev !== pg) scrollTo(window._scrollCache?.[pg] || 0);
      } else {
        el.style.opacity = '0';
        el.style.transform = 'translateY(8px)';
        requestAnimationFrame(() => {
          el.style.transition = 'opacity var(--anim-fast,140ms) var(--ease-smooth,ease), transform var(--anim-fast,140ms) var(--ease-smooth,ease)';
          el.style.opacity = '1';
          el.style.transform = 'none';
        });
        if (prev !== pg) scrollTo(window._scrollCache?.[pg] || 0);
      }
    }
    // Navigation dismisses modal chrome so destination page is not covered
    try {
      if (typeof Modal !== 'undefined' && Modal.close) Modal.close();
      document.getElementById('overlay')?.classList.remove('on');
      document.getElementById('cmdPal')?.classList.remove('on');
      if (typeof ScrollLock !== 'undefined') ScrollLock.sync();
    } catch (_) { /* ignore */ }
    document.querySelectorAll('.ni,[data-pg]').forEach(n => n.classList.toggle('on', n.dataset.pg === pg));
    if (prev === pg && !force) return;
    const renders = {
      dashboard:   () => Dash.render(),
      banks:       () => {
        const run = () => { const t=Date.now(); Banks.render(); if(typeof DevDiag!=='undefined')DevDiag.trackRender('banks',Date.now()-t); };
        if (typeof VaultLazy !== 'undefined') VaultLazy.ensure('smartDb').then(run).catch(run);
        else run();
      },
      cards:       () => {
        const run = () => { const t=Date.now(); Cards.render(); if(typeof DevDiag!=='undefined')DevDiag.trackRender('cards',Date.now()-t); };
        if (typeof VaultLazy !== 'undefined') VaultLazy.ensure('smartDb').then(run).catch(run);
        else run();
      },
      investments: () => { const t=Date.now(); Inv.render(); if(typeof DevDiag!=='undefined')DevDiag.trackRender('investments',Date.now()-t); },
      cash:        () => Cash.render(),
      loans:       () => { const t=Date.now(); Loans.render(); if(typeof DevDiag!=='undefined')DevDiag.trackRender('loans',Date.now()-t); },
      friends:     () => { const t=Date.now(); Friends.render(); if(typeof DevDiag!=='undefined')DevDiag.trackRender('friends',Date.now()-t); },
      sims:        () => Sims.render(),
      assets:      () => Assets.render(),
      expenses:    () => Exp.render(),
      emails:      () => Emails.render(),
      gadgets:     () => Assets.render(),
      digital:     () => Digital.render(),
      alerts:      () => renderAlerts(),
      documents:   () => {
        const run = () => { const t=Date.now(); DocsModule.render(); if(typeof DevDiag!=='undefined')DevDiag.trackRender('documents',Date.now()-t); };
        if (typeof VaultLazy !== 'undefined') VaultLazy.ensure('documents').then(run).catch(() => Toast.show('Documents module failed to load', 'error'));
        else run();
      },
      search:      () => GlobalSearch.render(),
      import:      () => {
        const run = () => {
          if (typeof AIImport !== 'undefined') AIImport.render();
          else if (typeof ImportEngine !== 'undefined') ImportEngine.render();
          else Toast.show('Import tools unavailable', 'error');
        };
        if (typeof VaultLazy !== 'undefined') VaultLazy.ensure('import').then(run).catch(() => Toast.show('Import module failed to load', 'error'));
        else run();
      },
      timeline:    () => Timeline.render(),
      security:    () => SecurityCenter.render(),
      backup:      () => BackupCenter.render(),
      recovery:    () => RecoveryCenter.render(),
      workspace:   () => WorkspaceManager.render(),
      vehicles:    () => Assets.render(),
      reminders:   () => Reminders.render(),
      'ai-import': () => R.goto('import'),
      'trash':     () => { if (typeof Trash !== 'undefined') Trash.render(); },
      emergency:   () => Emergency.render(),
      'recovery-center': () => { if (typeof VaultHealthCenter !== 'undefined') VaultHealthCenter.render(); },
      'help':      () => { if (typeof HelpCenter !== 'undefined') HelpCenter.render(); },
      currency:    () => { if (typeof Currency !== 'undefined') Currency.render(); },
      gold:        () => Assets.render(),
      bc:          () => { if (typeof BCModule !== 'undefined') BCModule.render(); },
      payids:      () => { if (typeof PayIDs !== 'undefined') PayIDs.render(); },
      remits:      () => { if (typeof Remits !== 'undefined') Remits.render(); },
      giving:      () => { if (typeof Giving !== 'undefined') Giving.render(); },
      bonds:       () => { if (typeof BondsModule !== 'undefined') BondsModule.render(); },
      zakat:       () => {
        const run = () => { if (typeof Zakat !== 'undefined') Zakat.render(); };
        if (typeof VaultLazy !== 'undefined') VaultLazy.ensure('zakat').then(run).catch(() => Toast.show('Zakat module failed to load', 'error'));
        else run();
      },
      credit:      () => { if (typeof CreditScore !== 'undefined') CreditScore.render(); },
      tax:         () => {
        const run = () => { if (typeof Tax !== 'undefined') Tax.render(); };
        if (typeof VaultLazy !== 'undefined') VaultLazy.ensure('tax').then(run).catch(() => Toast.show('Tax module failed to load', 'error'));
        else run();
      },
      family:      () => {
        const run = () => { if (typeof Family !== 'undefined') Family.render(); };
        if (typeof VaultLazy !== 'undefined') VaultLazy.ensure('family').then(run).catch(() => Toast.show('Family module failed to load', 'error'));
        else run();
      },
      sync:        () => { if (typeof QRSync !== 'undefined') QRSync.renderPage(); else { const el = document.getElementById('syncBody'); if (el) el.innerHTML = '<div class="empty"><div class="empty-ic">'+(typeof VC!=='undefined'?VC.icon('sync',32):'')+'</div><h3>Sync</h3><p>Loading…</p></div>'; } },
      settings:    () => {
        buildNav();
        buildSettTabs();
        if (typeof VC !== 'undefined' && VC.refreshShellIcons) VC.refreshShellIcons();
        if (typeof SettingsNav !== 'undefined') {
          setTimeout(() => { SettingsNav.show(SettingsNav.current || 'account'); if (typeof SelfCheck !== 'undefined') SelfCheck.run(); }, 50);
        } else if (typeof Settings !== 'undefined' && Settings.refresh) {
          Settings.refresh();
        }
      },
      'finance-home': () => renderFinanceHome(),
      'vault-home':   () => renderVaultHome(),
      'people-home':  () => Wallet.people(document.getElementById('people-home-body')),
      'assets-home':  () => renderAssetsHome(),
    };
    if (renders[pg]) renders[pg]();
    if (typeof U !== 'undefined' && U.applyIosGroups) U.applyIosGroups();
    if (prev !== pg) buildNav();
    // Wire debounced search inputs
    if (typeof _wireSearchDebounce === 'function') setTimeout(_wireSearchDebounce, 100);
  },
  resetTimer() {
    clearTimeout(S._timer);
    if (!S.lockMins) return;
    S._timer = setTimeout(() => {
      if (S.unlocked) { this.lock(); Toast.show('Auto-locked', 'warning'); }
    }, S.lockMins * 60000);
  },
  startClock() {
    const upd = () => {
      const n  = new Date();
      const cl = document.getElementById('lkClock');
      const dt = document.getElementById('lkDate');
      if (cl) cl.textContent = String(n.getHours()).padStart(2, '0') + ':' + String(n.getMinutes()).padStart(2, '0');
      if (dt) dt.textContent = n.toLocaleDateString('en-GB', { weekday:'long', day:'numeric', month:'long' });
    };
    upd();
    if (S._clockTimer) clearInterval(S._clockTimer);
    S._clockTimer = setInterval(upd, 10000);
  }
};

const UTILITY_PAGES = new Set([
  'settings', 'import', 'ai-import', 'help', 'search', 'timeline', 'security', 'backup',
  'recovery', 'recovery-center', 'sync', 'trash', 'emergency', 'workspace', 'alerts', 'reminders',
]);

const PAGE_ALIASES = {
  gadgets:  { target: 'assets', filter: 'electronics' },
  vehicles: { target: 'assets', filter: 'vehicle' },
  gold:     { target: 'assets', filter: 'precious_metals' },
};

function isFastNavigation() {
  return document.body.getAttribute('data-cap-app') === '1'
    || document.body.classList.contains('reduce-motion')
    || !!S.reduceMotion;
}

function updatePageChrome(pg) {
  // HIG: tab bar is navigation — never hide or disable tabs (v7). Utility pages keep the bar;
  // only suppress the FAB on utility + dashboard (actions live in-page / sheets).
  document.body.classList.remove('hide-btabs');
  const fab = document.getElementById('fab');
  if (fab && S.unlocked) fab.style.display = (UTILITY_PAGES.has(pg) || pg === 'dashboard') ? 'none' : '';
}

window.resetScroll = function(pageId) {
  const pid = pageId || (typeof S !== 'undefined' ? S.currentPage : null);
  if (pid) {
    window._scrollCache = window._scrollCache || {};
    window._scrollCache[pid] = 0;
  }
  if (pid && typeof S !== 'undefined' && S.currentPage === pid) {
    // window.scrollTo is a no-op while ScrollLock pins the body; unlock would restore stale Y.
    if (window.ScrollLock) ScrollLock.scrollTo(0);
    else window.scrollTo(0, 0);
  }
};
