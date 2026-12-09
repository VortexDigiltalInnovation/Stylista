/* Stylista · gesture Android-like
   - swipe dal bordo sinistro → indietro / chiudi editor trucco
   - swipe orizzontale sulle categorie trucco → cambia tab
   - swipe verso il basso sul dock trucco → comprimi pannello
   - swipe orizzontale sui tab principali (quando non in input)
*/
(function () {
  'use strict';
  var EDGE = 28, MIN = 56, MAX_OFF = 48, VMAX = 0.55;

  function on(el, type, fn, opts) {
    if (!el) return;
    el.addEventListener(type, fn, opts || { passive: true });
  }

  function track(el, opts) {
    opts = opts || {};
    var st = null;
    on(el, 'touchstart', function (e) {
      if (e.touches.length !== 1) { st = null; return; }
      if (opts.ignore && opts.ignore(e)) { st = null; return; }
      var t = e.touches[0];
      st = { x0: t.clientX, y0: t.clientY, t0: Date.now(), edge: t.clientX <= EDGE };
    }, { passive: true });
    on(el, 'touchmove', function (e) {
      if (!st || e.touches.length !== 1) return;
      var t = e.touches[0];
      var dx = t.clientX - st.x0, dy = t.clientY - st.y0;
      if (Math.abs(dx) > 12 || Math.abs(dy) > 12) st.moved = true;
      if (opts.onMove) opts.onMove(dx, dy, st, e);
    }, { passive: !opts.prevent });
    on(el, 'touchend', function (e) {
      if (!st) return;
      var t = e.changedTouches[0];
      var dx = t.clientX - st.x0, dy = t.clientY - st.y0;
      var dt = Math.max(1, Date.now() - st.t0);
      var vx = dx / dt, vy = dy / dt;
      var ax = Math.abs(dx), ay = Math.abs(dy);
      if (opts.onEnd) opts.onEnd({ dx: dx, dy: dy, vx: vx, vy: vy, ax: ax, ay: ay, edge: st.edge, dt: dt }, e);
      st = null;
    }, { passive: true });
    on(el, 'touchcancel', function () { st = null; }, { passive: true });
  }

  function isInteractive(el) {
    if (!el || !el.closest) return false;
    return !!el.closest('input,textarea,select,button,a,label,[contenteditable],.mk-vs,.mk-handles,.event-chip');
  }

  /* ----- Editor trucco ----- */
  function wireMakeup() {
    var editor = document.getElementById('mkEditor');
    if (!editor || editor._gestures) return;
    editor._gestures = true;

    // Edge swipe back (chiudi)
    track(editor, {
      ignore: function (e) { return isInteractive(e.target) && !e.target.closest('#mkStage, .mk-stagebox'); },
      onEnd: function (g) {
        if (!g.edge) return;
        if (g.dx > MIN && g.ax > g.ay * 1.2 && (g.vx > 0.25 || g.dx > 100)) {
          var back = document.getElementById('mkBack');
          if (back) back.click();
        }
      }
    });

    // Swipe categorie
    var bar = document.getElementById('mkCatbar');
    if (bar) {
      track(bar, {
        onEnd: function (g) {
          if (g.ay > g.ax * 0.85) return;
          if (g.ax < MIN) return;
          var cats = Array.prototype.map.call(bar.querySelectorAll('.mk-cat'), function (b) { return b.dataset.cat; });
          if (!cats.length) return;
          var on = bar.querySelector('.mk-cat.on');
          var cur = on ? on.dataset.cat : cats[0];
          var i = cats.indexOf(cur);
          if (i < 0) i = 0;
          var next = g.dx < 0 ? Math.min(cats.length - 1, i + 1) : Math.max(0, i - 1);
          if (next === i) return;
          var btn = bar.querySelector('.mk-cat[data-cat="' + cats[next] + '"]');
          if (btn) btn.click();
        }
      });
    }

    // Swipe down sul dock → comprimi
    var dock = document.getElementById('mkDock') || editor.querySelector('.mk-dock');
    if (dock) {
      track(dock, {
        ignore: function (e) { return isInteractive(e.target) && e.target.tagName === 'INPUT'; },
        onEnd: function (g) {
          if (g.dy < MIN || g.ay < g.ax * 1.1) return;
          var col = document.getElementById('mkCollapse');
          if (col && col.getAttribute('aria-expanded') !== 'false') col.click();
        }
      });
    }
  }

  /* ----- Navigazione tab principali ----- */
  function wireTabs() {
    var tabs = document.querySelector('.tabs');
    if (!tabs || tabs._gestures) return;
    tabs._gestures = true;
    // niente: i tab restano tap; gestiamo swipe sul contenuto
    var panels = ['panel-home', 'panel-wardrobe', 'panel-makeup', 'panel-fitting', 'panel-profile'];
    var order = panels.slice();
    document.addEventListener('touchend', function () {}, { passive: true });

    track(document.body, {
      ignore: function (e) {
        if (isInteractive(e.target)) return true;
        if (e.target.closest('#mkEditor, .onb2, .assistant-panel, .tabs')) return true;
        return false;
      },
      onEnd: function (g) {
        if (document.documentElement.classList.contains('mk-fs-open')) return;
        if (g.ay > g.ax * 0.9) return;
        if (g.ax < 80) return;
        if (Math.abs(g.vx) < 0.35 && g.ax < 120) return;
        var active = document.querySelector('.panel.active, .panel:not([hidden])');
        if (!active) return;
        var id = active.id;
        var i = order.indexOf(id);
        if (i < 0) return;
        // swipe sinistra → tab successivo; destra → precedente
        var j = g.dx < 0 ? i + 1 : i - 1;
        if (j < 0 || j >= order.length) return;
        // rispetta makeup-only nascosto
        var nextId = order[j];
        var tab = document.querySelector('.tab-btn[data-tab="' + nextId.replace('panel-', '') + '"], .tabs a[href="#' + nextId + '"]');
        if (!tab) {
          // fallback data-tab values
          var map = { 'panel-home': 'home', 'panel-wardrobe': 'wardrobe', 'panel-makeup': 'makeup', 'panel-fitting': 'fitting', 'panel-profile': 'profile' };
          tab = document.querySelector('.tab-btn[data-tab="' + map[nextId] + '"]');
        }
        if (tab && tab.offsetParent !== null) tab.click();
      }
    });
  }

  /* ----- Edge back globale (Android back gesture simulata) ----- */
  function wireEdgeBack() {
    if (document.documentElement._edgeBack) return;
    document.documentElement._edgeBack = true;
    track(document.documentElement, {
      ignore: function (e) { return isInteractive(e.target); },
      onEnd: function (g) {
        if (!g.edge) return;
        if (!(g.dx > MIN && g.ax > g.ay * 1.15)) return;
        // se editor trucco aperto → chiudi
        var editor = document.getElementById('mkEditor');
        if (editor && !editor.hidden) {
          var back = document.getElementById('mkBack');
          if (back) { back.click(); return; }
        }
        // se sotto-schermata con back-home
        var backLink = document.querySelector('.panel.active .back-home, .panel:not([hidden]) .back-home');
        if (backLink) { backLink.click(); return; }
        // history back se non siamo alla root
        if (window.history.length > 1 && location.hash && location.hash !== '#panel-home' && location.hash !== '') {
          try { history.back(); } catch (e) {}
        }
      }
    });
  }

  function boot() {
    try { wireEdgeBack(); } catch (e) {}
    try { wireTabs(); } catch (e) {}
    try { wireMakeup(); } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  // re-wire quando si apre l'editor
  document.addEventListener('click', function (e) {
    if (e.target && e.target.closest && e.target.closest('[data-route="makeup"], #panel-makeup, .makeup-cta')) {
      setTimeout(wireMakeup, 80);
    }
  }, true);
  window.StylistaGestures = { boot: boot, wireMakeup: wireMakeup };
})();
