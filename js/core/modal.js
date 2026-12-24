'use strict';
/* Toast, Modal — UI dialog layer */

const Toast = {
  /**
   * @param {string} msg
   * @param {string} [type]
   * @param {number} [dur]
   * @param {boolean|object} [opts] - true/{html:true} = trusted HTML (caller must escape user data)
   */
  show(msg, type = 'info', dur = 3200, opts) {
    if (document.body.classList.contains('on-lock')) return;
    const lk = document.getElementById('pgLock');
    if (lk && lk.style.display === 'flex') return;
    const w = document.getElementById('toastWrap');
    if (!w) return;
    const t = document.createElement('div');
    if (type === 'warn') type = 'warning';
    const icons = { success:'target', error:'xmark', warning:'alert', info:'info' };
    const cls   = { success:'ok', error:'err', warning:'wrn', info:'inf' };
    t.className = `toast ${cls[type] || 'inf'}`;
    const ic = (typeof VC !== 'undefined' ? VC.icon(icons[type] || 'search', 16) : '');
    const allowHtml = opts === true || (opts && opts.html === true);
    const body = allowHtml
      ? String(msg ?? '')
      : (typeof escHtml === 'function' ? escHtml(msg) : String(msg ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])));
    t.innerHTML = `<span class="chip-ic">${ic}</span><span style="flex:1;line-height:1.4;display:flex;align-items:center;gap:6px;flex-wrap:wrap">${body}</span><button type="button" aria-label="Dismiss" data-act="this.closest('.toast').remove()" style="background:none;border:none;cursor:pointer;color:var(--text2);font-size:0.9375rem;flex-shrink:0;min-width:44px;min-height:44px">×</button>`;
    w.appendChild(t);
    setTimeout(() => { t.style.animation = 'slideIn .25s reverse'; setTimeout(() => t.remove(), 240); }, dur);
  }
};

// ===================== MODAL =====================
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && document.querySelector('#overlay.on.lg-docked') && !document.querySelector('.vc-dialog-backdrop, #_ctxOverlay, #cmdPal.on')) Modal.close();
});
const Modal = {
  /** Opens modal with title, body HTML, and optional footer HTML. */
  open(title, body, foot = '') {
    document.getElementById('mTitle').textContent = title;
    document.getElementById('mBody').innerHTML = body;
    document.getElementById('mFoot').innerHTML = foot;
    this._sheetBar();
    const modal = document.getElementById('modal');
    modal.style.transform = '';
    modal.style.transition = '';
    const ov = document.getElementById('overlay');
    ov.classList.add('on');
    ov.setAttribute('aria-hidden', 'false');
    if (typeof InstallPrompt !== 'undefined' && InstallPrompt.sync) InstallPrompt.sync();
    // Details sit in the inspector column on a wide screen: the ledger beside them stays usable
    const docked = typeof Ledger !== 'undefined' && Ledger.dock(modal, ov);
    if (typeof ScrollLock !== 'undefined') ScrollLock.sync();
    if (typeof SheetKeyboard !== 'undefined') SheetKeyboard.bind();
    this._initSwipe();
    if (typeof FocusTrap !== 'undefined') { if (docked) FocusTrap.release(); else FocusTrap.trap(modal, () => Modal.close()); }
    // Wire amount formatting to numeric inputs in modal
    setTimeout(() => {
      document.querySelectorAll('.mb input[type=number], .mb input[inputmode=numeric]').forEach(el => {
        if (el._amtFmt) return;
        el._amtFmt = true;
        el.addEventListener('blur', () => {
          const raw = el.value.replace(/,/g, '');
          if (!isNaN(raw) && raw !== '' && !el.value.includes('/')) {
            const n = parseFloat(raw);
            if (!isNaN(n) && n > 0) el.value = n.toLocaleString('en-US', {maximumFractionDigits:2});
          }
        });
      });
    }, 80);
  },
  /** HIG sheet bar: footer Cancel/Close → leading, single primary → trailing; the rest stay in the footer. */
  _sheetBar() {
    const foot = document.getElementById('mFoot');
    const lead = document.getElementById('mLead');
    const trail = document.getElementById('mTrail');
    const close = document.getElementById('mClose');
    const modal = document.getElementById('modal');
    if (!foot || !lead || !trail || !close) return;
    lead.innerHTML = '';
    trail.querySelectorAll('button:not(#mClose)').forEach((el) => el.remove());
    close.hidden = false;
    const btns = [...foot.querySelectorAll(':scope > button')];
    const cancel = btns.find((el) => /^\s*(Cancel|Close)\s*$/i.test(el.textContent) && /Modal\.close\(\)/.test(el.getAttribute('data-act') || ''));
    const primaries = btns.filter((el) => el.classList.contains('btn-p'));
    if (cancel) lead.appendChild(cancel);
    if (primaries.length === 1 && cancel) {
      close.hidden = true;
      trail.appendChild(primaries[0]);
    } else if (cancel) {
      close.hidden = true;
    }
    if (modal) modal.classList.toggle('mf-empty', !foot.children.length);
  },
  /** Closes the modal, releases focus trap, and clears sensitive input fields. */
  close() {
    if (typeof FocusTrap !== 'undefined') FocusTrap.release();
    const modal = document.getElementById('modal');
    modal.style.transform = '';
    modal.style.transition = '';
    const ov = document.getElementById('overlay');
    ov.classList.remove('on', 'lg-docked');
    document.body.classList.remove('lg-has-dock');
    ov.setAttribute('aria-hidden', 'true');
    if (typeof ScrollLock !== 'undefined') ScrollLock.sync();
    if (typeof InstallPrompt !== 'undefined' && InstallPrompt.sync) InstallPrompt.sync();
    if (typeof SheetKeyboard !== 'undefined') SheetKeyboard.unbind();
    ['cf-cvv','cf-cpin','bf-pin','bf-appPin','cf-pwd','bf-pwd'].forEach(id => {
      const f = document.getElementById(id); if (f) f.value = '';
    });
    if (window._familyEditCtx) {
      const ctx = window._familyEditCtx; window._familyEditCtx = null;
      setTimeout(() => { if (typeof Family !== 'undefined') { Family._activeId = ctx.memberId; Family._tab = ctx.tab; Family.render(); } }, 50);
    }
  },
  _initSwipe() {
    const modal = document.getElementById('modal');
    if (!modal || modal._swipeInited) return;
    modal._swipeInited = true;
    let startY = 0, startScrollTop = 0;
    modal.addEventListener('touchstart', e => {
      startY = e.touches[0].clientY;
      startScrollTop = modal.querySelector('.mb')?.scrollTop || 0;
    }, {passive: true});
    modal.addEventListener('touchmove', e => {
      const dy = e.touches[0].clientY - startY;
      if (dy > 0 && startScrollTop === 0) {
        modal.style.transform = `translateY(${Math.max(0, dy * 0.6)}px)`;
        modal.style.transition = 'none';
      }
    }, {passive: true});
    modal.addEventListener('touchend', e => {
      const dy = e.changedTouches[0].clientY - startY;
      modal.style.transition = 'transform .3s var(--spring)';
      if (dy > 80 && startScrollTop === 0) {
        Modal.close();
      } else {
        modal.style.transform = '';
      }
      setTimeout(() => { modal.style.transition = ''; }, 350);
    }, {passive: true});
  }
};

// ===================== MASTER KEY HELPERS =====================
async function hashString(str) {
  const enc = new TextEncoder().encode(str);
  const buf = await crypto.subtle.digest('SHA-256', enc);
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2,'0')).join('');
}

function generateMasterKey() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const arr = new Uint8Array(24);
  crypto.getRandomValues(arr);
  return Array.from(arr).map(b => chars[b % chars.length]).join('');
}

/** Longer random key for portable .vos export (not user-invented). */
function generateBackupKey() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const arr = new Uint8Array(32);
  crypto.getRandomValues(arr);
  return Array.from(arr).map(b => chars[b % chars.length]).join('');
}
window.generateBackupKey = generateBackupKey;

async function storeMasterKeyHash(key) {
  const h = await hashString(key);
  localStorage.setItem(recoveryKeyStorageKey(), h);
}

function recoveryKeyStorageKey() {
  const p = localStorage.getItem('vo_active_profile') || 'personal';
  return p === 'personal' ? 'vo_mkh' : 'vo_mkh_' + p;
}
window.recoveryKeyStorageKey = recoveryKeyStorageKey;

async function showMasterKeyModal(mk) {
  const fmt = mk.match(/.{1,6}/g).join('-');
  Modal.open('Save Your Master Key',
    '<div class="vc-ix-69">This is your vault recovery key. <strong>Write it down and keep it safe.</strong> You cannot view it again here.</div>' +
    '<div style="background:var(--glass);border:1px solid var(--border);border-radius:12px;padding:14px;text-align:center;font-family:var(--mono);font-size:1.05rem;font-weight:700;letter-spacing:.12em;color:var(--accent);margin-bottom:8px;word-break:break-all">' + fmt + '</div>' +
    '<div style="font-size:0.6875rem;color:var(--text3);text-align:center">If you forget your PIN, this key lets you recover your vault data.</div>',
    '<button type="button" class="btn btn-p btn-full" data-act="Modal.close()">I\'ve saved it</button>'
  );
}




// ===================== SETTINGS — FORGOT PIN =====================
window.Settings = window.Settings || {};

window.Settings.forgotPIN = function() {
  if (typeof forgotPINFromLock === 'function') {
    forgotPINFromLock();
    return;
  }
  Modal.open('Forgot PIN',
    '<div class="vc-ix-91">Use Master Key or restore a .vos backup. Capricorn Systems cannot open your vault.</div>',
    '<button type="button" class="btn btn-g btn-full" data-act="Modal.close()">Cancel</button>'
  );
};

window.Settings.useMasterKey = function() {
  Modal.open('Enter Master Key',
    '<div class="vc-ix-14">' +
    '<div style="font-size:0.8125rem;color:var(--text2);line-height:1.6;padding:10px;background:var(--glass);border-radius:10px">Enter the master key that was shown when you first set up VaultCap.<br><span class="vc-ix-4">Format: XXXXXX-XXXXXX-XXXXXX-XXXXXX</span></div>' +
    '<input class="inp" id="mk-in" placeholder="XXXXXX-XXXXXX-XXXXXX-XXXXXX" style="font-family:var(--mono);letter-spacing:3px;text-transform:uppercase;font-size:1rem;text-align:center" data-act-input="ActHelpers.upperAlnumDash(this)">' +
    '<div id="mk-err" style="color:var(--err);font-size:0.75rem;min-height:16px;text-align:center"></div>' +
    '</div>',
    '<button type="button" class="btn btn-g" data-act="Modal.close()">Cancel</button>' +
    '<button type="button" class="btn btn-p" data-act="window.Settings.verifyMasterKey()">Verify & Reset PIN</button>'
  );
};

window.Settings.verifyMasterKey = function() {
  window._verifyMasterKey();
};

window.Settings.resetVault = async function() {
  if (typeof Settings !== 'undefined' && Settings.resetVault && Settings.resetVault !== window.Settings.resetVault) {
    return Settings.resetVault();
  }
  if (!await window.__vos_confirm('This will permanently delete ALL your vault data. This cannot be undone. Are you absolutely sure?')) return;
  if (!await window.__vos_confirm('FINAL CONFIRMATION: Reset entire vault and delete all data?')) return;
  window._confirmReset();
};



// ===================== ACTIVITY =====================
