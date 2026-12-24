'use strict';
/* WalletLock: the closed wallet on the lock screen. Each digit lifts one card out of the pocket; when the PIN is
 * right all six rise, and when the wallet locks they drop back. The cards are blank on purpose: they say nothing
 * about what is inside. turn() returns how long the caller waits, and real and decoy PINs wait the same. */
const WalletLock = {
  still() {
    return window.matchMedia('(prefers-reduced-motion:reduce)').matches || document.body.classList.contains('reduce-motion');
  },
  turn(kind) {
    const w = document.getElementById('pdots');
    if (kind === 'lock') document.dispatchEvent(new CustomEvent('vc:locked'));
    if (!w || this.still()) return 180;
    w.classList.remove('is-lock', 'is-unlock');
    void w.offsetWidth; // restart the animation
    w.classList.add('is-' + kind);
    setTimeout(() => w.classList.remove('is-' + kind), 700);
    return 360;
  },
};
window.WalletLock = WalletLock;
