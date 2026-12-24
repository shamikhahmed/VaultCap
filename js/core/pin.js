'use strict';
// ===================== PIN / LOCK SYSTEM =====================
let pe = ''; let lt = null;
const PIN = {
  reset() {
    pe = '';
    [0,1,2,3,4,5].forEach(i => { const d = document.getElementById('pd' + i); if (d) d.className = 'pd'; });
    document.getElementById('pmsg').className = 'pin-msg';
    document.getElementById('pmsg').textContent = '';
    document.getElementById('lkBar').style.display = 'none';
  },
  in(n) {
    if (pe.length >= 6) return;
    if (Date.now() < S.lockedUntil) { this.showLo(); return; }
    if (S.noPin) { R.unlock(); return; }
    pe += n; this.dots();
    if (typeof Haptic !== 'undefined') Haptic.tap();
    if (pe.length === 6) {
      const fpl = document.getElementById('forgotPinLink');
      if (fpl) fpl.style.display = 'none';
      setTimeout(() => this.verify(), 130);
    }
  },
  /** Demo vault only: type the sample PIN with the same per-digit feedback as real taps. */
  fillDemo() {
    if (!(typeof VaultProfiles !== 'undefined' && VaultProfiles.isDemo())) return;
    const digits = String(VaultProfiles.DEMO_PIN || '').split('');
    pe = '';
    digits.forEach((d, i) => setTimeout(() => this.in(d), 70 * i));
  },
  del() {
    pe = pe.slice(0, -1);
    const msg = document.getElementById('pmsg');
    if (msg) msg.className = 'pin-msg';
    this.dots();
  },
  dots() {
    [0,1,2,3,4,5].forEach(i => {
      const d = document.getElementById('pd' + i);
      if (d) d.className = 'pd' + (i < pe.length ? ' on' : '');
    });
    const msg = document.getElementById('pmsg');
    if (msg && !msg.classList.contains('err')) {
      if (pe.length > 0) {
        msg.textContent = pe.length + ' of 6';
      } else if (VaultProfiles.isDemo()) {
        msg.textContent = 'Demo PIN: 123456';
      } else {
        msg.textContent = '';
      }
    }
  },
  verify() {
    if (Date.now() < S.lockedUntil) { this.showLo(); pe = ''; this.dots(); return; }
    const entered = pe;
    pe = '';
    this.dots();
    // Show pending state
    [0,1,2,3,4,5].forEach(i => { const d = document.getElementById('pd' + i); if (d) d.classList.add('on'); });
    const msg = document.getElementById('pmsg');
    if (msg) { msg.className = 'pin-msg'; msg.textContent = 'Verifying…'; }

    this._verify(entered).then(result => {
      const kind = (result && typeof result === 'object') ? result.kind : result;
      if (kind === 'real') {
        S.fails = 0; S.lockedUntil = 0;
        try { LockoutStore.clear(); localStorage.removeItem('vo_pin'); } catch(e) {}
        Store.save();
        if (typeof Haptic !== 'undefined') Haptic.save();
        setTimeout(() => R.unlock(), WalletLock.turn('unlock'));
      } else if (kind === 'decoy') {
        const decoy = result && result.data;
        setTimeout(() => applyDecoyUnlock(decoy), WalletLock.turn('unlock'));
      } else {
        // Wrong PIN — brute force protection
        S.fails++;
        if (typeof Haptic !== 'undefined') Haptic.error();

        [0,1,2,3,4,5].forEach(i => { const d = document.getElementById('pd' + i); if (d) d.className = 'pd err'; });
        if (msg) msg.className = 'pin-msg err';

        if (S.fails >= 10) {
          msg.textContent = 'Too many attempts';
          this.showWipeGate();
          return;
        } else if (S.fails >= 5) {
          const w = 300; // 5 min
          S.lockedUntil = Date.now() + w * 1000;
          if (msg) msg.textContent = `Too many attempts — locked ${w}s`;
          this.countdown(w);
        } else if (S.fails >= 3) {
          const w = 30;
          S.lockedUntil = Date.now() + w * 1000;
          if (msg) msg.textContent = `Too many attempts — locked ${w}s`;
          this.countdown(w);
        } else {
          if (VaultProfiles.isDemo()) {
            if (msg) msg.textContent = 'Wrong PIN. The sample PIN is 123456';
          } else {
            if (msg) msg.textContent = `Wrong PIN. ${S.fails >= 2 ? '1 attempt' : 3 - S.fails + ' attempts'} left`;
          }
        }
        // Persist AFTER lockedUntil is set so reload restores the full lockout state
        LockoutStore.save(S.fails, S.lockedUntil);
        if (VaultDB.sessionKey) { Store.save(); }
        Activity.log('Failed PIN #' + S.fails);
        if (S.fails >= 3) {
          const fpl = document.getElementById('forgotPinLink');
          if (fpl) fpl.style.display = 'inline';
        }
        setTimeout(() => {
          [0,1,2,3,4,5].forEach(i => { const d = document.getElementById('pd' + i); if (d) d.className = 'pd'; });
          this.dots();
        }, 580);
      }
    }).catch(() => {
      // Unexpected error
      [0,1,2,3,4,5].forEach(i => { const d = document.getElementById('pd' + i); if (d) d.className = 'pd'; });
      if (msg) { msg.className = 'pin-msg err'; msg.textContent = 'Error — try again'; }
      this.dots();
    });
  },

  showWipeGate() {
    if (PIN._wipeTimer) clearInterval(PIN._wipeTimer);
    let left = 60;
    Modal.open('Vault Protection',
      `<p class="vc-ix-96">10 failed PIN attempts. Recover with your <strong>master key</strong> or the vault will be permanently wiped.</p>
       <p style="font-size:0.75rem;color:var(--warn);text-align:center">Auto-wipe in <strong id="wipe-cd">${left}</strong>s</p>`,
      `<button type="button" class="btn btn-p" data-act="PIN.cancelWipe();Modal.close();Settings.useMasterKey()">Use Master Key</button>
       <button type="button" class="btn btn-d btn-sm" data-act="PIN._executeWipe()">Wipe Now</button>`
    );
    PIN._wipeTimer = setInterval(() => {
      left--;
      const el = document.getElementById('wipe-cd');
      if (el) el.textContent = String(left);
      if (left <= 0) PIN._executeWipe();
    }, 1000);
  },
  cancelWipe() {
    if (PIN._wipeTimer) { clearInterval(PIN._wipeTimer); PIN._wipeTimer = null; }
  },
  _executeWipe() {
    PIN.cancelWipe();
    Modal.close();
    Store.clear().then(() => location.reload());
  },

  // Async PIN verification: migration path + VaultDB path
  async _verify(pin) {
    if (S.noPin) return { kind: 'real' };

    // ── Demo vault: fixed PIN + auto-repair stale encrypted store ───────────
    if (VaultProfiles.isDemo()) {
      if (String(pin) !== VaultProfiles.DEMO_PIN) return null;
      const result = await unlockDemoVaultWithPin(pin);
      if (!result) return null;
      Store.hydrate(result.data);
      S.pin = VaultProfiles.DEMO_PIN;
      return { kind: 'real' };
    }

    // Passphrase-mode vaults must migrate first (see PIN.migrateFromPassphrase)
    if (typeof VaultDB !== 'undefined' && VaultDB.getAuthMode && VaultDB.getAuthMode() === 'passphrase') {
      return null;
    }

    // ── Migration path: old localStorage data ──────────────────────────────
    const oldData = Store.loadRaw();
    const hasVaultDB = await VaultDB.isInitialized();

    if (oldData && !hasVaultDB) {
      if (await PinHash.verifyLegacy(pin, oldData)) {
        Store.hydrate(oldData);
        delete S.pin;
        try {
          await VaultDB.init(pin || '000000');
          if (pin && !oldData.noPin) {
            if (!S.vaultMeta) S.vaultMeta = {};
            S.vaultMeta.pinHash = await PinHash.digest(pin);
            S.vaultMeta.pinWeak = PinHash.isWeak(pin);
          }
          await VaultDB.save(Store._data());
          localStorage.removeItem('vos3');
          Store._savePrefs();
        } catch(e) {
          if (typeof Toast !== 'undefined') Toast.show('Vault migration failed — restore from backup', 'error', 8000);
          console.warn('[VaultDB] migration error:', e);
        }
        return { kind: 'real' };
      }
      if (oldData.decoyPin && PinHash.timingSafeEqual(pin, String(oldData.decoyPin))) {
        return { kind: 'decoy', data: null };
      }
      return null;
    }

    // ── VaultDB path: try main then decoy slot ─────────────────────────────
    const result = await VaultDB.tryPin(pin);
    if (!result) return null;
    if (result.slot === 'decoy') return { kind: 'decoy', data: result.data };
    Store.hydrate(result.data);
    return { kind: 'real' };
  },

  migrateFromPassphrase() {
    const err = document.getElementById('ppMigErr');
    const pp = document.getElementById('ppMigPass')?.value || '';
    const pin = document.getElementById('ppMigPin')?.value || '';
    const pin2 = document.getElementById('ppMigPin2')?.value || '';
    if (pp.length < 8) { if (err) err.textContent = 'Enter old passphrase'; return; }
    if (!/^\d{6}$/.test(pin)) { if (err) err.textContent = 'PIN must be 6 digits'; return; }
    if (pin !== pin2) { if (err) err.textContent = 'PINs do not match'; return; }
    if (err) err.textContent = 'Migrating…';
    VaultDB.migrateToPin(pp, pin).then(async (data) => {
      Store.hydrate(data);
      if (!S.vaultMeta) S.vaultMeta = {};
      try { S.vaultMeta.pinHash = await PinHash.digest(pin); S.vaultMeta.pinWeak = PinHash.isWeak(pin); } catch (e) {}
      S.fails = 0; S.lockedUntil = 0;
      try { LockoutStore.clear(); } catch (e) {}
      Store.save();
      if (err) err.textContent = '';
      Toast.show('Switched to PIN unlock', 'success');
      setTimeout(() => R.unlock(), WalletLock.turn('unlock'));
    }).catch(e => {
      if (err) err.textContent = e.message || 'Migration failed';
    });
  },

  countdown(s) {
    let r = s;
    const bar  = document.getElementById('lkBar');
    const fill = document.getElementById('lkFill');
    bar.style.display = 'block'; fill.style.width = '100%'; clearInterval(lt);
    lt = setInterval(() => {
      r--; fill.style.width = (r / s * 100) + '%';
      document.getElementById('pmsg').textContent = `Locked — ${r}s`;
      if (r <= 0) { clearInterval(lt); bar.style.display = 'none'; S.lockedUntil = 0; Store.save(); this.reset(); }
    }, 1000);
  },
  showLo() {
    const r = Math.ceil((S.lockedUntil - Date.now()) / 1000);
    document.getElementById('pmsg').textContent = `Locked — ${r}s`;
    document.getElementById('pmsg').className = 'pin-msg err';
  }
};
