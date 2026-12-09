/* Home compatta: ripiega i blocchi secondari senza toccare la logica che li genera */
(function () {
  'use strict';
  function $(s, r) { return (r || document).querySelector(s); }
  function wrapWhy() {
    var card = $('#dailyOutfitCard'), p = $('#dailyProfileNote'), w = $('#dailyWeatherNote');
    if (!card || !p || !w || card.querySelector('details.why')) return;
    var d = document.createElement('details'); d.className = 'why';
    d.innerHTML = '<summary>Perché questo look</summary>';
    p.parentNode.insertBefore(d, p); d.appendChild(p); d.appendChild(w);
  }
  function moveWhy() {
    var body = $('#dailyOutfitBody'), why = $('#dailyOutfitCard details.why');
    if (!body || !why || !body.querySelector('.daily-piece')) return;
    var items = [].slice.call(body.querySelectorAll(':scope > p.sub'));
    if (!items.length) return;
    var dyn = why.querySelector('.whyDyn');
    if (!dyn) { dyn = document.createElement('div'); dyn.className = 'whyDyn'; why.insertBefore(dyn, why.children[1] || null); }
    dyn.textContent = '';
    items.forEach(function (n) { if (/^Ripiego/.test(n.textContent.trim())) { n.classList.add('is-key'); return; } dyn.appendChild(n); });
  }
  function otherScreens() {
    var badges = $('#threadBadges'), sum = $('#threadSummary');
    if (badges && sum) sum.hidden = badges.children.length > 0;
    var vs = $('#appVersionSettings'); if (vs) vs.hidden = true;
    var log = $('#updLog');
    if (log && !log.dataset.f && log.children.length > 3) {
      log.dataset.f = 1;
      var d = document.createElement('details'); d.className = 'upd-older'; d.innerHTML = '<summary>Versioni precedenti</summary>';
      [].slice.call(log.children, 3).forEach(function (n) { d.appendChild(n); }); log.appendChild(d);
    }
    var st = $('#studio'), ph = $('#stPhoto'); if (st && ph) st.classList.toggle('is-empty', ph.hidden);
  }
  function tidy() {
    try {
      wrapWhy(); moveWhy(); otherScreens();
      var inp = $('#homeOccasionInput'); if (inp && !inp.dataset.ph) { inp.dataset.ph = 1; inp.placeholder = 'Oppure scrivi l’occasione (es. cena elegante)'; }
      var tg = $('.shopping-toggle span'); if (tg && !tg.dataset.s) { tg.dataset.s = 1; tg.textContent = 'Suggerisci acquisti se manca qualcosa'; }
      var gap = $('#dailyGapBox .gap-box'); if (gap && !gap.dataset.c) { gap.dataset.c = 1; var h = gap.querySelector('.gap-heading'); if (h) h.addEventListener('click', function () { gap.classList.toggle('open'); }); }
      var sv = $('#savedHomeSection'), list = $('#savedOutfitsList');
      if (sv && list) sv.classList.toggle('is-empty', typeof state !== 'undefined' && Array.isArray(state.savedOutfits) ? state.savedOutfits.length === 0 : false);
      [].forEach.call(document.querySelectorAll('#panel-wardrobe h2'), function (x) { if (/^Capi in Archivio/i.test(x.textContent.trim())) x.hidden = true; });
      var pn = $('#panel-home'), wb0 = $('#homeWeatherBox'), dc = $('#dailyOutfitCard');
      if (pn && wb0 && dc && wb0.parentNode !== pn) pn.insertBefore(wb0, dc);
      var wb = $('#homeWeatherBox'), hd = wb && wb.querySelector('.hw-head');
      if (hd && !hd.dataset.c) { hd.dataset.c = 1; hd.addEventListener('click', function () { wb.classList.toggle('open'); }); }
    } catch (e) { /* solo estetica */ }
  }
  var t = null;
  function later() { clearTimeout(t); t = setTimeout(tidy, 60); }
  document.addEventListener('DOMContentLoaded', later);
  ['stylista:daily-rendered', 'stylista:weather', 'wardrobe:navigate'].forEach(function (n) { document.addEventListener(n, later); });
  var host = document.getElementById('panel-home');
  if (host && window.MutationObserver) new MutationObserver(later).observe(host, { childList: true, subtree: true });
  ['panel-fitting', 'panel-updates', 'panel-profile'].forEach(function (id) { var h = document.getElementById(id); if (h && window.MutationObserver) new MutationObserver(later).observe(h, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] }); });
  later();
})();
