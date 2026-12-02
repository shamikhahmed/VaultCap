'use strict';
/** Keep modal sheets stable when the mobile keyboard opens (visualViewport padding, no window scroll). */
const SheetKeyboard = (function () {
  let bound = false;
  let mbEl = null;
  let basePad = '';

  function kbInset() {
    const vv = window.visualViewport;
    if (!vv) return 0;
    return Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
  }

  function applyPad() {
    if (!mbEl || !document.getElementById('overlay')?.classList.contains('on')) return;
    const inset = kbInset();
    mbEl.style.paddingBottom = inset ? `calc(${basePad || '12px'} + ${inset}px)` : basePad;
  }

  function scrollFieldIntoMb(field, mb) {
    const mbRect = mb.getBoundingClientRect();
    const r = field.getBoundingClientRect();
    if (r.bottom > mbRect.bottom - 8) mb.scrollTop += r.bottom - mbRect.bottom + 12;
    else if (r.top < mbRect.top + 8) mb.scrollTop -= mbRect.top - r.top + 12;
  }

  function onFocusIn(e) {
    const mb = document.querySelector('#overlay.on .mb');
    if (!mb || !mb.contains(e.target)) return;
    if (e.target.matches('input, textarea, select, [contenteditable="true"]')) {
      requestAnimationFrame(() => scrollFieldIntoMb(e.target, mb));
    }
  }

  function onViewport() {
    applyPad();
  }

  function bind() {
    if (bound) { applyPad(); return; }
    bound = true;
    mbEl = document.querySelector('#modal .mb');
    basePad = mbEl ? (getComputedStyle(mbEl).paddingBottom || '12px') : '12px';
    document.addEventListener('focusin', onFocusIn, true);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', onViewport);
    }
    applyPad();
  }

  function unbind() {
    bound = false;
    document.removeEventListener('focusin', onFocusIn, true);
    if (window.visualViewport) {
      window.visualViewport.removeEventListener('resize', onViewport);
    }
    if (mbEl) mbEl.style.paddingBottom = '';
    mbEl = null;
  }

  return { bind, unbind };
})();
window.SheetKeyboard = SheetKeyboard;