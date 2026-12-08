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
  function tidy() {
    try {
      wrapWhy();
      var inp = $('#homeOccasionInput'); if (inp && !inp.dataset.ph) { inp.dataset.ph = 1; inp.placeholder = 'Oppure scrivi l’occasione (es. cena elegante)'; }
      var gap = $('#dailyGapBox .gap-box'); if (gap && !gap.dataset.c) { gap.dataset.c = 1; var h = gap.querySelector('.gap-heading'); if (h) h.addEventListener('click', function () { gap.classList.toggle('open'); }); }
      var sv = $('#savedHomeSection'), list = $('#savedOutfitsList');
      if (sv && list) sv.classList.toggle('is-empty', typeof state !== 'undefined' && Array.isArray(state.savedOutfits) ? state.savedOutfits.length === 0 : false);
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
  later();
})();
