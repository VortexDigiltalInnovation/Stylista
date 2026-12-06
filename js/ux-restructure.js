/* Stylista · ristrutturazione UX (audit v3.9.2)
   - Trucco: due schede (Prova su foto / Consulenza & ricetta)
   - Prova capi: etichette leggibili su due righe, avviso che si chiude dopo la prima lettura
   - Pulizia: nessun null / costante tecnica visibile */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var TAB_KEY = 'stylista_makeup_tab';

  /* ---------- 1. Trucco: due schede ---------- */
  function initMakeupTabs() {
    var panel = $('panel-makeup');
    if (!panel || $('mkTabs')) return;
    var intro = panel.querySelector('.screen-intro');
    if (!intro) return;
    var tabs = document.createElement('div');
    tabs.className = 'mk-tabs'; tabs.id = 'mkTabs'; tabs.setAttribute('role', 'tablist');
    tabs.innerHTML = '<button type="button" role="tab" data-mktab="photo" aria-selected="true" class="on">Prova su foto</button>' +
                     '<button type="button" role="tab" data-mktab="advice" aria-selected="false">Consulenza &amp; ricetta</button>';
    intro.insertAdjacentElement('afterend', tabs);

    function classify() {
      Array.prototype.forEach.call(panel.children, function (el) {
        if (el === intro || el === tabs) return;
        if (el.classList.contains('makeup-adviser') || el.querySelector && el.querySelector('#makeupEvent')) el.dataset.mktab = 'advice';
        else if (!el.dataset.mktab) el.dataset.mktab = 'photo';
      });
    }
    function show(which) {
      classify();
      Array.prototype.forEach.call(panel.children, function (el) {
        if (!el.dataset || !el.dataset.mktab) return;
        el.classList.toggle('mk-tab-hidden', el.dataset.mktab !== which);
      });
      tabs.querySelectorAll('button').forEach(function (b) {
        var on = b.dataset.mktab === which; b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      try { sessionStorage.setItem(TAB_KEY, which); } catch (e) {}
    }
    tabs.addEventListener('click', function (e) { var b = e.target.closest('button[data-mktab]'); if (b) show(b.dataset.mktab); });
    // il configuratore del trucco viene inserito in ritardo da makeup-studio.js: riclassifica quando compare
    new MutationObserver(function () { var cur = (tabs.querySelector('.on') || {}).dataset; show(cur ? cur.mktab : 'photo'); }).observe(panel, { childList: true });
    // «Applica la proposta alla mia foto» porta alla scheda della foto
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#makeupApplySuggestion')) setTimeout(function () { show('photo'); }, 0); });
    var start = 'photo'; try { start = sessionStorage.getItem(TAB_KEY) || 'photo'; } catch (e) {}
    show(start);
  }

  /* ---------- 2. Prova capi: etichette complete, avviso ridotto ---------- */
  function shortName(s) {
    s = String(s || '').replace(/\s+/g, ' ').trim();
    s = s.split(' / ')[0].replace(/\s+(con o senza|o|e)\s+.*$/i, function (m) { return /^\s+e\s/i.test(m) ? m : ''; });
    return s.replace(/\s*\(([^)]*)\)\s*/g, ' $1 ').replace(/\b(a|con|da) (manica|maniche)\b/gi, '$2').replace(/\s+/g, ' ').trim();
  }
  function fixGridLabels() {
    document.querySelectorAll('#stGrid .st-name').forEach(function (n) {
      if (n.dataset.uxFixed) return; n.dataset.uxFixed = '1';
      var full = n.textContent; n.title = full; n.textContent = shortName(full);
    });
  }
  function initFitting() {
    var panel = $('panel-fitting'); if (!panel) return;
    var grid = $('stGrid'); if (grid) { new MutationObserver(fixGridLabels).observe(grid, { childList: true, subtree: true }); fixGridLabels(); }
    var st = $('stStatus'), bar = st && st.closest('.st-bar'), intro = panel.querySelector('.st-intro');
    /* sottotitolo sintetico sotto l'intestazione al posto del banner fisso */
    var sub = document.createElement('p'); sub.className = 'sub st-subtitle'; sub.id = 'stSubtitle'; sub.setAttribute('role', 'status'); sub.setAttribute('aria-live', 'polite');
    if (intro) intro.insertAdjacentElement('afterend', sub);
    function sync() { if (!st) return; sub.textContent = st.textContent; sub.className = 'sub st-subtitle ' + (st.className || ''); }
    if (st) { new MutationObserver(sync).observe(st, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['class'] }); sync(); }
    /* barra inferiore: solo conferma/annulla, e solo quando c'è qualcosa da confermare */
    function idle() {
      var tray = $('stTray'), ver = $('stVer');
      var trayOn = tray && !tray.hidden && tray.children.length > 0, verOn = ver && !ver.hidden;
      if (bar) bar.classList.toggle('ux-idle', !(trayOn || verOn));
    }
    ['stTray', 'stVer'].forEach(function (id) { var el = $(id); if (el) new MutationObserver(idle).observe(el, { childList: true, attributes: true, attributeFilter: ['hidden'] }); });
    idle();
    /* foto caricata: anteprima compatta, più spazio ai capi */
    var ph = $('stPhoto');
    function photo() { panel.classList.toggle('has-photo', !!(ph && !ph.hidden && ph.getAttribute('src'))); }
    if (ph) { new MutationObserver(photo).observe(ph, { attributes: true, attributeFilter: ['hidden', 'src'] }); photo(); }
  }

  /* ---------- 3. Rete di sicurezza: nessun null/costante tecnica nei testi del profilo e del trucco ---------- */
  var BAD = /\b(null|undefined)\b|\b[A-Z]{3,}(?:_[A-Z]{2,})+\b/;
  function scrub(root) {
    if (!root) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, list = [];
    while ((n = w.nextNode())) if (BAD.test(n.nodeValue)) list.push(n);
    list.forEach(function (t) {
      t.nodeValue = t.nodeValue.replace(/,?\s*sottotono (null|undefined)\b/gi, '').replace(/\b(null|undefined)\b/gi, '—')
        .replace(/\b[A-Z]{3,}(?:_[A-Z]{2,})+\b/g, function (m) { return window.stylistaLabel ? window.stylistaLabel(m) : m.replace(/_/g, ' ').toLowerCase(); });
    });
  }
  function initScrub() {
    ['panel-profile', 'panel-makeup'].forEach(function (id) {
      var p = $(id); if (!p) return;
      var busy = false;
      new MutationObserver(function () { if (busy) return; busy = true; setTimeout(function () { scrub(p); busy = false; }, 0); })
        .observe(p, { childList: true, subtree: true, characterData: true });
      scrub(p);
    });
  }

  /* ---------- 4. Profilo: editor apribile dal pulsante rapido; aperto da solo se manca il profilo ---------- */
  function initProfile() {
    var ed = $('profileEditor'), btn = $('profileEditBtn'); if (!ed) return;
    var has = false; try { has = !!localStorage.getItem('wardrobe_mvp_profile'); } catch (e) {}
    ed.open = !has;
    if (btn) btn.addEventListener('click', function () { ed.open = true; ed.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  }

  function boot() { initProfile(); initMakeupTabs(); initFitting(); initScrub(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
