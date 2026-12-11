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
    /* barra inferiore: la mostra/nasconde render() di app.js (solo se c'è qualcosa da confermare o annullare) */
    /* pulsante «comprimi menù / allarga foto», come nel Trucco */
    var stage = panel.querySelector('.st-stage'), dock = panel.querySelector('.st-dock');
    if (stage && dock && !$('stCollapse')) {
      var hb = document.createElement('button'); hb.type = 'button'; hb.id = 'stCollapse'; hb.className = 'st-collapse'; hb.setAttribute('aria-expanded', 'true');
      hb.innerHTML = '<span class="st-collapse-ico" aria-hidden="true"></span><span class="st-collapse-tx">Allarga foto</span>';
      stage.insertAdjacentElement('afterend', hb);
      var setC = function (on) {
        panel.classList.toggle('st-collapsed', on); hb.setAttribute('aria-expanded', on ? 'false' : 'true');
        hb.querySelector('.st-collapse-tx').textContent = on ? 'Mostra capi' : 'Allarga foto';
        try { sessionStorage.setItem('stylista_fit_collapsed', on ? '1' : '0'); } catch (e) {}
      };
      hb.addEventListener('click', function () { setC(!panel.classList.contains('st-collapsed')); });
      var was = false; try { was = sessionStorage.getItem('stylista_fit_collapsed') === '1'; } catch (e) {}
      setC(was);
    }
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
    if (btn) btn.addEventListener('click', function () {
      ed.open = true;
      try { ed.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {}
      var face = $('profileFaceInput'); if (face) try { face.focus(); } catch (e2) {}
    });
  }

  /* ---------- 5. Armadio: filtri rapidi, strumenti di aggiunta comprimibili ---------- */
  function initWardrobe() {
    var panel = $('panel-wardrobe'), sel = $('filterCategorySelect'), hub = $('addHub'); if (!panel) return;
    if (sel && !$('wdChips')) {
      var chips = document.createElement('div'); chips.className = 'wd-chips'; chips.id = 'wdChips'; chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', 'Filtra per categoria');
      Array.prototype.forEach.call(sel.options, function (o) {
        var b = document.createElement('button'); b.type = 'button'; b.dataset.val = o.value;
        b.textContent = o.value === 'all' ? 'Tutti' : o.textContent.replace(/^\s*\d+\s*·\s*/, '').replace(/\s+e\s+.*$/i, '').replace(/,.*$/, '');
        chips.appendChild(b);
      });
      var card = sel.closest('.card'); var first = card && card.querySelector('h2, h3');
      if (first) first.insertAdjacentElement('afterend', chips);
      var mark = function () { chips.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.dataset.val === sel.value); }); };
      chips.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; sel.value = b.dataset.val; sel.dispatchEvent(new Event('change', { bubbles: true })); sel.dispatchEvent(new Event('input', { bubbles: true })); mark(); });
      sel.addEventListener('change', mark); mark();
    }
    if (hub) {
      var title = hub.querySelector('h2, h3'); if (!title) return;
      var n = 0; try { n = (JSON.parse(localStorage.getItem('wardrobe_mvp_wardrobe_meta') || '[]') || []).length; } catch (e) {}
      title.classList.add('ux-toggle'); title.setAttribute('role', 'button'); title.tabIndex = 0;
      var set = function (open) { hub.classList.toggle('ux-collapsed', !open); title.setAttribute('aria-expanded', open ? 'true' : 'false'); };
      title.addEventListener('click', function () { set(hub.classList.contains('ux-collapsed')); });
      title.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); title.click(); } });
      set(n === 0);
    }
  }

  /* ---------- 6. Oggi: la proposta del giorno in apertura, 2 scorciatoie ---------- */
  function initHome() {
    var panel = $('panel-home'), daily = $('dailyOutfitCard'), stats = panel && panel.querySelector('.ui-stats'); if (!daily || !stats) return;
    stats.insertAdjacentElement('afterend', daily);
    if (!$('homeShortcuts')) {
      var row = document.createElement('div'); row.className = 'home-shortcuts'; row.id = 'homeShortcuts';
      row.innerHTML = '<a class="secondary" data-route="wardrobe" href="#panel-wardrobe">Apri armadio</a><a class="secondary" data-route="profile" href="#panel-profile">Aggiorna profilo</a>';
      daily.insertAdjacentElement('afterend', row);
    }
  }

  /* ---------- 7. Studio trucco: editor a tutto schermo, controlli ancorati in basso (stile editor foto) ---------- */
  function initStudioDock() {
    function wire() {
      var ed = $('mkEditor'); if (!ed || ed.dataset.uxDock) return !!ed;
      var stage = $('mkStage'), status = $('mkStatus'), controls = $('mkControls'), catwrap = ed.querySelector('.mk-catwrap'), sheet = $('mkSheet'), analysis = $('mkAnalysis');
      if (!stage || !controls || !catwrap) return false;
      ed.dataset.uxDock = '1';
      var box = document.createElement('div'); box.className = 'mk-stagebox'; box.id = 'mkStageBox';
      stage.parentNode.insertBefore(box, stage); box.appendChild(stage);
      var dock = document.createElement('div'); dock.className = 'mk-dock'; dock.id = 'mkDock';
      var scroll = document.createElement('div'); scroll.className = 'mk-dock-scroll';
      [status, controls, analysis].forEach(function (n) { if (n) scroll.appendChild(n); });
      catwrap.addEventListener('click', function (e) { if (e.target.closest('.mk-cat')) setTimeout(function () { scroll.scrollTop = 0; }, 0); });
      dock.appendChild(scroll); dock.appendChild(catwrap); if (sheet) dock.appendChild(sheet);
      /* barra categorie a scomparsa: si nasconde scorrendo verso il basso, torna scorrendo verso l'alto o toccando la maniglia */
      var handle = document.createElement('button'); handle.type = 'button'; handle.className = 'mk-bar-handle'; handle.id = 'mkBarHandle'; handle.setAttribute('aria-label', 'Mostra la barra delle categorie'); handle.innerHTML = '<span></span>';
      dock.appendChild(handle);
      var barLast = 0, barAcc = 0, barLock = 0;
      function barHide(v) { ed.classList.toggle('mk-bar-hidden', v); barLock = Date.now() + 450; barAcc = 0; barLast = scroll.scrollTop; }
      scroll.addEventListener('scroll', function () {
        var y = scroll.scrollTop, d = y - barLast; barLast = y;
        if (Date.now() < barLock) return;
        if (d * barAcc < 0) barAcc = 0; barAcc += d;
        var hidden = ed.classList.contains('mk-bar-hidden');
        // Soglie più alte: la barra si nasconde solo con scroll intenzionale verso il basso
        if (!hidden && barAcc > 80 && y > 120 && scroll.scrollHeight - scroll.clientHeight > 200) barHide(true);
        else if (hidden && (barAcc < -40 || y < 24)) barHide(false);
      }, { passive: true });
      handle.addEventListener('click', function () { barHide(false); });
      catwrap.addEventListener('click', function () { if (ed.classList.contains('mk-bar-hidden')) barHide(false); });
      new MutationObserver(function () { if (ed.hidden) ed.classList.remove('mk-bar-hidden'); }).observe(ed, { attributes: true, attributeFilter: ['hidden'] });
      box.insertAdjacentElement('afterend', dock);
      /* il pannello ha una transform (animazione) che bloccherebbe il «fixed»: la tolgo mentre l'editor è aperto */
      var panel = $('panel-makeup');
      function sync() { if (panel) panel.classList.toggle('mk-fs', !ed.hidden); document.documentElement.classList.toggle('mk-fs-open', !ed.hidden); }
      new MutationObserver(sync).observe(ed, { attributes: true, attributeFilter: ['hidden'] }); sync();
      return true;
    }
    if (wire()) return;
    var obs = new MutationObserver(function () { if (wire()) obs.disconnect(); });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  function boot() { initStudioDock(); initProfile(); initWardrobe(); initHome(); initMakeupTabs(); initFitting(); initScrub(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

/* 4.13.0: vista e filtri nello stesso pannello, accanto alla ricerca */
(function () {
  function compact(tries) {
    var view = document.getElementById('wardrobeViewSelect'), card = view && view.closest('.card');
    var details = card && card.querySelector('.filters-details'), box = card && card.querySelector('.search-box');
    if (!details || !box) { if (tries) setTimeout(function () { compact(tries - 1); }, 250); return; }
    var moved = [];
    for (var n = card.querySelector('label[for="wardrobeViewSelect"]') || view.previousElementSibling || view; n && n !== box; n = n.nextElementSibling) moved.push(n);
    var summary = details.querySelector('summary'); summary.textContent = 'Filtri'; summary.after.apply(summary, moved);
    var q = box.querySelector('input'); if (q) { q.placeholder = 'Cerca un capo'; q.setAttribute('aria-label', 'Cerca per sottocategoria, colore o note'); }
    card.classList.add('compact-filters');
  }
  compact(20);
})();

/* 4.17.0: il campo file apre la galleria; la fotocamera ha un pulsante suo */
(function () {
  ['shoppingPhoto', 'manualPhoto'].forEach(function (id) {
    var input = document.getElementById(id); if (!input) return;
    var cam = document.createElement('button'); cam.type = 'button'; cam.className = 'secondary photo-camera'; cam.textContent = 'Scatta una foto';
    cam.addEventListener('click', function () {
      input.setAttribute('capture', 'environment'); input.click();
      setTimeout(function () { input.removeAttribute('capture'); }, 500);
    });
    input.after(cam);
  });
})();
