/* Stylista · semplificazione dell'interfaccia (v4.22.59)
   Oggi: avviso di installazione compatto e chiudibile, nessun campo nome (si imposta in Profilo), senza «Prova con l'AI» (c'è la scheda Prova);
         con l'armadio vuoto un solo invito «Aggiungi i tuoi capi» al posto di look, outfit e statistiche vuoti.
   Profilo: «Cosa ha imparato» e «Tour guidato» ripiegati e spostati in fondo; «Modifica e analisi» chiuso. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var DISMISS = 'stylista_install_dismissed', DAYS = 30 * 864e5;

  function installBar() {
    var b = $('installInvitation'); if (!b || b.dataset.sx) return; b.dataset.sx = '1';
    try { var t = +localStorage.getItem(DISMISS) || 0; if (t && Date.now() - t < DAYS) { b.hidden = true; } } catch (e) { }
    var x = document.createElement('button'); x.type = 'button'; x.className = 'sx-close'; x.setAttribute('aria-label', 'Nascondi'); x.innerHTML = window.stylistaIcon ? window.stylistaIcon('close', 16) : '';
    x.addEventListener('click', function () { b.hidden = true; try { localStorage.setItem(DISMISS, String(Date.now())); } catch (e) { } });
    b.appendChild(x);
  }

  function hideNameField() {
    var home = $('panel-home'); if (!home) return;
    home.querySelectorAll('label,h3,h4,p,span').forEach(function (n) {
      if (n.dataset.sxName || !/^\s*come ti chiami\??\s*$/i.test(n.textContent)) return;
      n.dataset.sxName = '1';
      var box = n.closest('form,.morning-name,.hv2-name,.home-name') || n.parentElement;
      if (box && box.id !== 'panel-home' && box.id !== 'hv2Greet') box.classList.add('sx-hide');
      else n.classList.add('sx-hide');
    });
  }

  function walletEmpty() {
    var c = $('wardrobeCount'); var n = c ? parseInt(String(c.textContent).replace(/\D/g, ''), 10) : NaN;
    document.body.classList.toggle('sx-no-wardrobe', n === 0);
  }
  function emptyCard() {
    var g = $('hv2Greet'); if (!g || $('sxEmpty')) return;
    var s = document.createElement('section'); s.id = 'sxEmpty'; s.className = 'card sx-empty';
    s.innerHTML = '<h2>Inizia dal tuo armadio</h2><p class="sub">Aggiungi qualche capo: Stylista ti propone il look di oggi e ti fa provare gli abiti.</p><button class="primary" type="button">Aggiungi i tuoi capi</button>';
    s.querySelector('button').addEventListener('click', function () { var a = document.querySelector('.tabs [data-tab="wardrobe"]'); if (a) a.click(); });
    g.insertAdjacentElement('afterend', s);
  }

  function fold(card, open) {
    if (!card || card.dataset.sxFold) return; card.dataset.sxFold = '1';
    var h = card.querySelector('h2,h3'); if (!h) return;
    var head = h; while (head.parentElement && head.parentElement !== card) head = head.parentElement;
    head.classList.add('sx-head'); head.setAttribute('role', 'button'); head.tabIndex = 0;
    card.classList.add('sx-fold'); if (!open) card.classList.add('sx-closed');
    head.setAttribute('aria-expanded', String(!!open));
    var tog = function () { var c = card.classList.toggle('sx-closed'); head.setAttribute('aria-expanded', String(!c)); };
    head.addEventListener('click', tog);
    head.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tog(); } });
  }
  function profile() {
    var p = $('panel-profile'); if (!p || p.dataset.sx) return;
    var menu = p.querySelector('.menu-card'), mem = $('memoryInsightsCard'), tour = p.querySelector('.tutor-launch-card'), ed = $('profileEditor');
    if (!menu || !mem || !tour) return; p.dataset.sx = '1';
    p.insertBefore(mem, menu); p.insertBefore(tour, menu);
    fold(mem, false); fold(tour, false);
    if (ed) ed.removeAttribute('open');
  }

  function markSwitch() { document.querySelectorAll('#panel-makeup .prova-switch a').forEach(function (a) { if (a.dataset.route === 'makeup') a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); }
  function run() { markSwitch(); installBar(); hideNameField(); emptyCard(); walletEmpty(); profile(); }
  function start() {
    run();
    var t = null, obs = new MutationObserver(function () { clearTimeout(t); t = setTimeout(run, 120); });
    ['panel-home', 'panel-profile'].forEach(function (id) { var el = $(id); if (el) obs.observe(el, { childList: true, subtree: true }); });
    var c = $('wardrobeCount'); if (c) new MutationObserver(walletEmpty).observe(c, { childList: true, characterData: true, subtree: true });
    setTimeout(run, 800); setTimeout(run, 2500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
