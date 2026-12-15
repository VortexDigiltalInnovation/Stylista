/* Stylista 4.19 · foglio «Aggiungi capi»: maniglia con swipe, metodi a pillole,
   pulsanti galleria/fotocamera in italiano con miniature, azione fissa in fondo. */
(function () {
  'use strict';
  function init(tries) {
    var hub = document.getElementById('addHub'), bar = document.getElementById('addBar');
    var input = document.getElementById('wardrobePhotosInput');
    var upBtn = document.getElementById('uploadWardrobeBtn'), scanBtn = document.getElementById('scanWardrobeBtn');
    if (!hub || !bar || !input || !upBtn || !window.stylistaAddSheet) { if (tries) setTimeout(function () { init(tries - 1); }, 200); return; }
    if (hub.dataset.sheetReady) return; hub.dataset.sheetReady = '1';
    hub.classList.add('add-sheet');

    /* Maniglia: trascina verso il basso per chiudere */
    var grab = document.createElement('div'); grab.className = 'add-grab'; grab.setAttribute('aria-hidden', 'true'); bar.prepend(grab);
    var y0 = null, dy = 0;
    bar.addEventListener('touchstart', function (e) { if (e.target.closest('button')) return; y0 = e.touches[0].clientY; dy = 0; hub.style.transition = 'none'; }, { passive: true });
    bar.addEventListener('touchmove', function (e) { if (y0 === null) return; dy = Math.max(0, e.touches[0].clientY - y0); hub.style.transform = dy ? 'translateY(' + dy + 'px)' : ''; }, { passive: true });
    bar.addEventListener('touchend', function () {
      if (y0 === null) return; y0 = null; hub.style.transition = '';
      if (dy > 80) window.stylistaAddSheet.close(); else hub.style.transform = '';
    });

    /* Selettore foto in italiano */
    var label = hub.querySelector('label[for="wardrobePhotosInput"]'); if (label) label.hidden = true;
    input.classList.add('add-native');
    var pick = document.createElement('div'); pick.className = 'add-pick';
    pick.innerHTML = '<button type="button" class="secondary" data-src="gallery">Scegli dalla galleria</button><button type="button" class="secondary" data-src="camera">Scatta foto</button>';
    var thumbs = document.createElement('div'); thumbs.className = 'add-thumbs'; thumbs.id = 'addThumbs';
    input.after(pick, thumbs);
    pick.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.src === 'camera') { input.setAttribute('capture', 'environment'); input.removeAttribute('multiple'); }
      input.click();
      setTimeout(function () { input.removeAttribute('capture'); input.setAttribute('multiple', ''); }, 600);
    });

    var urls = [];
    function sync() {
      urls.forEach(function (u) { URL.revokeObjectURL(u); }); urls = [];
      var files = Array.prototype.slice.call(input.files || []);
      thumbs.innerHTML = '';
      if (files.length) {
        var row = document.createElement('div'); row.className = 'add-thumbs-row';
        files.slice(0, 12).forEach(function (f) { var u = URL.createObjectURL(f); urls.push(u); var im = document.createElement('img'); im.src = u; im.alt = ''; row.append(im); });
        if (files.length > 12) { var more = document.createElement('span'); more.className = 'add-more'; more.textContent = '+' + (files.length - 12); row.append(more); }
        var info = document.createElement('p'); info.className = 'add-count';
        info.textContent = files.length === 1 ? '1 foto selezionata' : files.length + ' foto selezionate';
        var clear = document.createElement('button'); clear.type = 'button'; clear.className = 'add-clear'; clear.textContent = 'Svuota';
        clear.addEventListener('click', function () { input.value = ''; sync(); });
        info.append(' · ', clear); thumbs.append(row, info);
      }
      [upBtn, scanBtn].forEach(function (b) { if (b) { b.classList.toggle('is-empty', !files.length); b.setAttribute('aria-disabled', files.length ? 'false' : 'true'); } });
    }
    input.addEventListener('change', sync);
    /* Dopo la catalogazione l'app svuota il campo senza evento: risincronizza quando i pulsanti tornano attivi */
    [upBtn, scanBtn].forEach(function (b) { if (b) new MutationObserver(function () { if (!b.disabled) setTimeout(sync, 0); }).observe(b, { attributes: true, attributeFilter: ['disabled'] }); });
    document.addEventListener('stylista:addsheet', sync);

    /* Azione e avanzamento sempre visibili in fondo */
    var foot = document.createElement('div'); foot.className = 'add-foot'; foot.id = 'addFoot';
    var actions = upBtn.parentElement, status = document.getElementById('wardrobeStatus');
    var pane = hub.querySelector('[data-pane="files"]');
    if (pane && actions && pane.contains(actions)) {
      actions.removeAttribute('style'); actions.className = 'add-actions';
      if (scanBtn) scanBtn.removeAttribute('style');
      foot.append(actions); if (status && pane.contains(status)) foot.append(status);
      pane.append(foot);
    }
    sync();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { init(25); }); else init(25);
})();
