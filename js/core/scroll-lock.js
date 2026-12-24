'use strict';
/* ScrollLock — freezes the document while any sheet/overlay is open, then restores the exact position.
 * iOS ignores `overflow:hidden` on body for touch scrolling and jumps when it is toggled, so the body is
 * pinned with position:fixed + top:-scrollY (ScentCap 3.0.1 recipe). Callers invoke ScrollLock.sync()
 * from overlay open/close paths (Modal, hub sheets, More, theme picker, command palette, confirm dialogs). */
const ScrollLock = (function () {
  const OPEN = '#overlay.on:not(.lg-docked), #themeOv.on, #cmdPal.on, .vc-sheet-overlay, .vc-more-overlay, .vc-dialog-backdrop';
  let lockedY = null;
  let vvBound = false;

  function pinBody() {
    if (lockedY === null) return;
    const off = window.visualViewport ? window.visualViewport.offsetTop || 0 : 0;
    document.body.style.top = `${-(lockedY + off)}px`;
  }

  function onVv() {
    pinBody();
  }

  function bindVv() {
    if (vvBound || !window.visualViewport) return;
    vvBound = true;
    window.visualViewport.addEventListener('resize', onVv);
    window.visualViewport.addEventListener('scroll', onVv);
  }

  function unbindVv() {
    if (!vvBound || !window.visualViewport) return;
    vvBound = false;
    window.visualViewport.removeEventListener('resize', onVv);
    window.visualViewport.removeEventListener('scroll', onVv);
  }

  function lock() {
    if (lockedY !== null) {
      pinBody();
      return;
    }
    lockedY = window.scrollY;
    const b = document.body.style;
    b.position = 'fixed';
    b.left = '0';
    b.right = '0';
    b.width = '100%';
    bindVv();
    pinBody();
  }

  function unlock() {
    if (lockedY === null) {
      if (document.body.style.position === 'fixed') {
        const top = parseFloat(document.body.style.top || '0') || 0;
        const off = window.visualViewport ? window.visualViewport.offsetTop || 0 : 0;
        lockedY = Math.max(0, -(top + off));
      } else return;
    }
    const y = lockedY;
    lockedY = null;
    unbindVv();
    const b = document.body.style;
    b.position = '';
    b.top = '';
    b.left = '';
    b.right = '';
    b.width = '';
    b.overflow = '';
    const scroll = () => {
      window.scrollTo(0, y);
      document.documentElement.scrollTop = y;
      if (document.scrollingElement) document.scrollingElement.scrollTop = y;
    };
    scroll();
    requestAnimationFrame(scroll);
  }

  function sync() {
    if (document.querySelector(OPEN)) lock();
    else unlock();
  }

  /** Page position as the user sees it (the body is offset while locked). */
  function currentY() {
    return lockedY !== null ? lockedY : window.scrollY;
  }

  /** Navigation while a sheet is open: land at y when the lock releases instead of the old position. */
  function scrollTo(y) {
    if (lockedY !== null) {
      lockedY = y;
      pinBody();
    } else window.scrollTo(0, y);
  }

  return { lock, unlock, sync, currentY, scrollTo, isLocked: () => lockedY !== null };
})();

window.ScrollLock = ScrollLock;