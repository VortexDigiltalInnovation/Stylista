/* Stylista · Tutor interattivo
   Tour guidato delle funzioni + avvio automatico dopo l'onboarding. */
(function () {
  'use strict';
  var KEY = 'stylista_tutor_done_v1';
  var active = false, step = 0, root = null, hole = null, tip = null;

  var STEPS = [
    {
      title: 'Benvenuto nel tour',
      body: 'In pochi passi ti mostro dove trovare tutto. Tocca Avanti per iniziare, o Salta se preferisci esplorare da sola.',
      sel: null,
      tab: 'home'
    },
    {
      title: 'Oggi',
      body: 'Qui trovi meteo, “Cosa mi metto oggi” e i suggerimenti rapidi. È la home da cui parti ogni mattina.',
      sel: '#panel-home .daily-outfit-card, #dailyOutfitCard',
      tab: 'home'
    },
    {
      title: 'Outfit del giorno',
      body: 'Scegli l’occasione (lavoro, uscita…) e tocca “Prova su di me” quando hai un look pronto. L’app tiene conto del tuo profilo.',
      sel: '#dailyOutfitCard, #dailyEventChips, #eventChips',
      tab: 'home'
    },
    {
      title: 'Armadio',
      body: 'Qui cataloghi i tuoi capi. Aggiungi foto, filtra e cambia vista (Dettagli, Solo foto o Icone).',
      sel: '.tab-btn[data-tab="wardrobe"], a[data-tab="wardrobe"]',
      tab: 'wardrobe',
      go: true
    },
    {
      title: 'I tuoi capi',
      body: 'Ogni pezzo resta sul dispositivo. Puoi modificarlo, segnarlo “in lavaggio” o toglierlo. La griglia si adatta alla vista scelta.',
      sel: '#wardrobeGrid, #panel-wardrobe .wardrobe-grid, #panel-wardrobe',
      tab: 'wardrobe'
    },
    {
      title: 'Prova capi',
      body: 'Carica una foto del tuo fisico e prova gli abiti sopra. Seleziona i pezzi dalla griglia sotto: vedi subito come stanno insieme.',
      sel: '.tab-btn[data-tab="fitting"], a[data-tab="fitting"]',
      tab: 'fitting',
      go: true
    },
    {
      title: 'Studio di prova',
      body: 'La foto grande è il tuo manichino. Tocca i capi sotto per indossarli o toglierli. Puoi anche importare un capo al volo.',
      sel: '#stView, #panel-fitting .st-view, #panel-fitting',
      tab: 'fitting'
    },
    {
      title: 'Trucco e occhiali',
      body: 'Selfie frontale, poi look pronti o personalizzati. Nella scheda Occhiali importi una foto della montatura e la adatti al viso.',
      titleM: 'Capelli e barba',
      bodyM: 'Carica un selfie frontale e prova tagli, barba e baffi: scegli lo stile e premi Applica con AI.',
      sel: '.tab-btn[data-tab="fitting"]',
      tab: 'makeup',
      go: true
    },
    {
      title: 'Profilo',
      body: 'Viso, corpo e armocromia guidano i consigli. Carica le foto qui (o in avvio) e tieni aggiornate le preferenze di vestibilità.',
      sel: '.tab-btn[data-tab="profile"], a[data-tab="profile"]',
      tab: 'profile',
      go: true
    },
    {
      title: 'Sei pronta',
      body: 'Puoi rifare questo tour quando vuoi dal Profilo → «Tour guidato». Inizia pure dall’Armadio o da Oggi.',
      sel: null,
      tab: 'home',
      go: true
    }
  ];

  function done() {
    try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; }
  }
  function markDone() {
    try { localStorage.setItem(KEY, '1'); } catch (e) {}
  }

  function q(sel) {
    if (!sel) return null;
    var parts = String(sel).split(',');
    for (var i = 0; i < parts.length; i++) {
      var el = document.querySelector(parts[i].trim());
      if (el && el.offsetParent !== null) return el;
    }
    for (var j = 0; j < parts.length; j++) {
      var el2 = document.querySelector(parts[j].trim());
      if (el2) return el2;
    }
    return null;
  }

  function goTab(tab) {
    if (!tab) return;
    var a = document.querySelector('.tab-btn[data-tab="' + tab + '"], a[data-tab="' + tab + '"], a[href="#panel-' + tab + '"]');
    if (a) {
      try { a.click(); } catch (e) {}
    } else {
      var p = document.getElementById('panel-' + tab);
      if (p) {
        document.querySelectorAll('.panel').forEach(function (x) {
          x.classList.remove('active');
          x.hidden = true;
          x.setAttribute('aria-hidden', 'true');
        });
        p.hidden = false;
        p.classList.add('active');
        p.setAttribute('aria-hidden', 'false');
        location.hash = '#panel-' + tab;
      }
    }
  }

  function clearHighlight() {
    document.querySelectorAll('.tutor-target').forEach(function (el) {
      el.classList.remove('tutor-target');
    });
  }

  function placeHole(el) {
    if (!hole) return;
    if (!el) {
      hole.style.display = 'none';
      return;
    }
    var r = el.getBoundingClientRect();
    var pad = 8;
    var top = Math.max(4, r.top - pad);
    var left = Math.max(4, r.left - pad);
    var w = Math.min(window.innerWidth - left - 4, r.width + pad * 2);
    var h = Math.min(window.innerHeight - top - 4, r.height + pad * 2);
    hole.style.display = 'block';
    hole.style.top = top + 'px';
    hole.style.left = left + 'px';
    hole.style.width = Math.max(40, w) + 'px';
    hole.style.height = Math.max(40, h) + 'px';
    try { el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {}
  }

  function placeTip(el) {
    if (!tip) return;
    var vh = window.innerHeight, vw = window.innerWidth;
    var preferBottom = true;
    if (el) {
      var r = el.getBoundingClientRect();
      preferBottom = r.top < vh * 0.45;
    }
    tip.style.left = '50%';
    tip.style.transform = 'translateX(-50%)';
    tip.style.right = 'auto';
    if (preferBottom) {
      tip.style.top = 'auto';
      tip.style.bottom = 'max(16px, env(safe-area-inset-bottom, 0px) + 12px)';
    } else {
      tip.style.bottom = 'auto';
      tip.style.top = 'max(12px, env(safe-area-inset-top, 0px) + 8px)';
    }
    // keep card within width
    tip.style.width = 'min(420px, calc(100vw - 24px))';
  }

  function render() {
    if (!active || !tip) return;
    clearHighlight();
    var s = STEPS[step];
    if (!s) { stop(true); return; }
    if (s.go || s.tab) goTab(s.tab);
    // wait a tick for panel paint
    setTimeout(function () {
      if (!active) return;
      var el = q(s.sel);
      if (el) el.classList.add('tutor-target');
      placeHole(el);
      placeTip(el);
      var man = false; try { man = localStorage.getItem('stylista_persona') === 'uomo'; } catch (e) { }
      tip.querySelector('.tutor-title').textContent = man && s.titleM ? s.titleM : s.title;
      tip.querySelector('.tutor-body').textContent = man && s.bodyM ? s.bodyM : s.body;
      tip.querySelector('.tutor-progress').textContent = (step + 1) + ' / ' + STEPS.length;
      var prev = tip.querySelector('.tutor-prev');
      var next = tip.querySelector('.tutor-next');
      prev.disabled = step === 0;
      next.textContent = step >= STEPS.length - 1 ? 'Fine' : 'Avanti';
      tip.setAttribute('aria-label', s.title);
      try { tip.focus({ preventScroll: true }); } catch (e) {}
    }, 120);
  }

  function build() {
    if (root) return;
    root = document.createElement('div');
    root.id = 'stylistaTutor';
    root.className = 'tutor-root';
    root.setAttribute('aria-live', 'polite');
    hole = document.createElement('div');
    hole.className = 'tutor-hole';
    hole.setAttribute('aria-hidden', 'true');
    tip = document.createElement('div');
    tip.className = 'tutor-card';
    tip.setAttribute('role', 'dialog');
    tip.setAttribute('aria-modal', 'true');
    tip.tabIndex = -1;
    tip.innerHTML =
      '<div class="tutor-progress" aria-hidden="true"></div>' +
      '<h3 class="tutor-title"></h3>' +
      '<p class="tutor-body"></p>' +
      '<div class="tutor-actions">' +
      '<button type="button" class="secondary tutor-skip">Salta</button>' +
      '<button type="button" class="secondary tutor-prev">Indietro</button>' +
      '<button type="button" class="primary tutor-next">Avanti</button>' +
      '</div>';
    root.appendChild(hole);
    root.appendChild(tip);
    document.body.appendChild(root);
    tip.querySelector('.tutor-skip').addEventListener('click', function () { stop(true); });
    tip.querySelector('.tutor-prev').addEventListener('click', function () {
      if (step > 0) { step--; render(); }
    });
    tip.querySelector('.tutor-next').addEventListener('click', function () {
      if (step >= STEPS.length - 1) stop(true);
      else { step++; render(); }
    });
    window.addEventListener('resize', function () { if (active) render(); }, { passive: true });
    window.addEventListener('orientationchange', function () { if (active) setTimeout(render, 200); });
  }

  function start(opts) {
    opts = opts || {};
    build();
    active = true;
    step = opts.from || 0;
    document.documentElement.classList.add('tutor-open');
    root.hidden = false;
    render();
  }

  function stop(save) {
    active = false;
    clearHighlight();
    document.documentElement.classList.remove('tutor-open');
    if (root) root.hidden = true;
    if (save) markDone();
    // torna a home in chiusura
    try { goTab('home'); } catch (e) {}
  }

  function maybeAutoStart() {
    if (done()) return;
    // aspetta che onboarding sia chiuso
    if (document.documentElement.classList.contains('onb2-open')) return;
    if (document.querySelector('.onboarding-overlay, .onb2-overlay, #onb2')) return;
    // se onboarding appena finito o primo uso senza tour
    start({ from: 0 });
  }

  function injectProfileBtn() {
    var panel = document.getElementById('panel-profile');
    if (!panel || panel.querySelector('#tutorStartBtn')) return;
    var card = panel.querySelector('.card') || panel;
    var wrap = document.createElement('div');
    wrap.className = 'card tutor-launch-card';
    wrap.innerHTML = '<h3 style="margin:0 0 6px">Tour guidato</h3>' +
      '<p class="sub" style="margin:0 0 10px">Ripassa le funzioni dell’app in pochi passi interattivi.</p>' +
      '<button type="button" class="secondary" id="tutorStartBtn">Avvia il tour</button>';
    // preferisci dopo il primo card profilo
    var first = panel.querySelector('.card');
    if (first && first.parentNode) first.parentNode.insertBefore(wrap, first.nextSibling);
    else panel.appendChild(wrap);
    wrap.querySelector('#tutorStartBtn').addEventListener('click', function () {
      start({ from: 0 });
    });
  }

  function boot() {
    injectProfileBtn();
    // auto dopo onboarding (ritardo per lasciare chiudere overlay)
    setTimeout(function () {
      try {
        var onbDone = false;
        try {
          onbDone = localStorage.getItem('stylista_onboarding_v2') === '1' ||
            localStorage.getItem('stylista_onboarding_done') === '1' ||
            !!localStorage.getItem('stylista_persona');
        } catch (e) {}
        if (onbDone && !done()) maybeAutoStart();
      } catch (e) {}
    }, 900);
    // se l'onboarding chiude in seguito
    document.addEventListener('click', function () {
      setTimeout(function () {
        if (!done() && !document.documentElement.classList.contains('onb2-open')) {
          // non forzare se utente sta navigando da tempo
        }
      }, 400);
    }, true);
  }

  // API pubblica + hook post-onboarding
  window.StylistaTutor = {
    start: start,
    stop: function () { stop(false); },
    reset: function () { try { localStorage.removeItem(KEY); } catch (e) {} },
    isDone: done
  };
  // quando onboarding chiude, molti script settano le key: osserviamo storage + mutation
  try {
    var obs = new MutationObserver(function () {
      if (!done() && !document.documentElement.classList.contains('onb2-open') &&
          !document.querySelector('.onboarding-overlay')) {
        // un solo tentativo automatico
        if (!window.__stylistaTutorTried) {
          window.__stylistaTutorTried = true;
          setTimeout(maybeAutoStart, 600);
        }
      }
      injectProfileBtn();
    });
    obs.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] });
  } catch (e) {}

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
