'use strict';
/** Progressive disclosure for filter chip rows (>5 chips → 4 visible + More). */
const FilterChips = (function () {
  if (!window.S) window.S = {};
  S._chipMore = S._chipMore || {};

  function render(container, chips, current, expandKey, pickAct, rerenderAct) {
    if (!container || !chips || !chips.length) return;
    const expanded = !!S._chipMore[expandKey];
    const needsMore = chips.length > 5;
    let visible = chips;
    if (needsMore && !expanded) visible = chips.slice(0, 4);
    const html = visible.map(([v, l, ic]) => {
      const on = v === current;
      const act = pickAct.replace(/\$\{v\}/g, v).replace(/__V__/g, v);
      const icHtml = ic && typeof VC !== 'undefined' ? `<span class="chip-ic" aria-hidden="true">${VC.icon(ic, 12)}</span>` : '';
      return `<button type="button" class="chip${on ? ' on' : ''}" aria-pressed="${on}" data-act="${act}">${icHtml}${l}</button>`;
    }).join('');
    const moreHtml = needsMore
      ? `<button type="button" class="chip chip-more" aria-expanded="${expanded}" data-act="FilterChips.toggle('${expandKey}');${rerenderAct}">${expanded ? 'Less' : 'More'}</button>`
      : '';
    container.innerHTML = html + moreHtml;
    container.dataset.built = '1';
  }

  function toggle(key) {
    S._chipMore[key] = !S._chipMore[key];
  }

  return { render, toggle };
})();
window.FilterChips = FilterChips;