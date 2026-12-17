/* Stylista · home 4.22.40
   Ricompone i blocchi della home in un ordine solo, senza toccare la logica che li genera:
     saluto (data, nome, meteo) → «Il look di oggi» (outfit + occasioni) → «Prova con l'AI» → riepilogo → «Altro per oggi» → salvati.
   Il saluto dipende dal genere dichiarato nel Profilo (Pronta / Pronto / neutro).
   Solo composizione: se questo file manca, la home funziona come prima. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var host = $('panel-home');
  if (!host) return;

  function persona() {
    try { return (window.StylistaPersona && window.StylistaPersona.get && window.StylistaPersona.get()) || document.body.dataset.persona || ''; } catch (e) { return ''; }
  }
  function userName() {
    try { return (window.StylistaMemoryAI && window.StylistaMemoryAI.getUserName && window.StylistaMemoryAI.getUserName()) || ''; } catch (e) { return ''; }
  }
  function hello(name) {
    var h = new Date().getHours(), base = h < 12 ? 'Buongiorno' : h < 18 ? 'Buon pomeriggio' : 'Buonasera';
    return name ? base + ', ' + name : base;
  }
  function ask(p) { return p === 'donna' ? 'Pronta per il tuo look di oggi?' : p === 'uomo' ? 'Pronto per il tuo look di oggi?' : 'Cosa indossi oggi?'; }
  function dateLine() { return new Date().toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' }); }
  function setText(el, txt) { if (el && el.textContent !== txt) el.textContent = txt; }

  var ICON = {
    makeup: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 11h5v9h-5z"/><path d="M8 21h8"/><path d="M10.5 11V7l3-2.5V11"/></svg>',
    hair: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="18" r="2.5"/><circle cx="12" cy="18" r="2.5" opacity="0"/><path d="M7.7 16.2 19 5M7.7 19.8 19 19M12 12l-1.5-1.5"/></svg>',
    wear: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3 3 6l2 4 2-1v12h10V9l2 1 2-4-5-3a4 4 0 0 1-8 0z"/></svg>',
    speak: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/></svg>'
  };

  function build() {
    if (!$('hv2Greet')) {
      var g = document.createElement('section');
      g.id = 'hv2Greet'; g.className = 'card hv2-greet'; g.setAttribute('aria-label', 'Saluto');
      g.innerHTML =
        '<div class="hv2-top"><p class="hv2-date" id="hv2Date"></p><span class="hv2-tools" id="hv2Tools"></span></div>' +
        '<h2 class="hv2-hello" id="hv2Hello"></h2>' +
        '<p class="hv2-ask" id="hv2Ask"></p>' +
        '<div class="hv2-name" id="hv2Name" hidden><label for="hv2NameInput">Come ti chiami?</label><span><input id="hv2NameInput" type="text" maxlength="40" autocomplete="given-name" placeholder="Il tuo nome"/><button type="button" class="secondary" id="hv2NameSave">Salva</button></span></div>' +
        '<button type="button" class="hv2-wx" id="hv2Wx" aria-controls="homeWeatherBox" aria-expanded="false"><span id="hv2WxText">Meteo</span><i aria-hidden="true">›</i></button>';
      host.insertBefore(g, host.firstChild);
      $('hv2Wx').addEventListener('click', function () {
        var open = !host.classList.contains('hv2-wx-open');
        host.classList.toggle('hv2-wx-open', open);
        $('hv2Wx').setAttribute('aria-expanded', open ? 'true' : 'false');
        var box = $('homeWeatherBox'); if (box) box.classList.toggle('open', open);
      });
      $('hv2NameSave').addEventListener('click', function () {
        var v = ($('hv2NameInput').value || '').trim(), mi = $('morningNameInput'), ms = $('morningNameSave');
        if (!v) return;
        if (mi && ms) { mi.value = v; ms.click(); }
        else if (window.StylistaMemoryAI && window.StylistaMemoryAI.setUserName) window.StylistaMemoryAI.setUserName(v);
        later();
      });
      $('hv2NameInput').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); $('hv2NameSave').click(); } });
    }
    if (!$('hv2Try')) {
      var t = document.createElement('section');
      t.id = 'hv2Try'; t.className = 'hv2-try'; t.setAttribute('aria-label', 'Prova con l’AI');
      t.innerHTML = '<h2>Prova con l’AI</h2><p class="hv2-try-sub" id="hv2TrySub"></p><div class="hv2-tiles" id="hv2Tiles"></div><button type="button" class="hv2-cta" id="hv2Cta">Scegli una foto ›</button>';
      var anchor = $('dailyOutfitCard');
      if (anchor && anchor.parentNode === host) host.insertBefore(t, anchor.nextSibling); else host.appendChild(t);
      t.addEventListener('click', function (e) {
        var b = e.target.closest('[data-hv2]'); if (!b) return;
        // stesso gesto di prima: scelta della foto e editor capelli (la logica sta in makeup-studio.js)
        var hero = host.querySelector(':scope > .look-hero');
        if (hero) hero.click();
        else if (window.WardrobeNavigation) window.WardrobeNavigation.go('makeup');
      });
    }
  }

  function tiles(p) {
    var box = $('hv2Tiles'); if (!box || box.dataset.p === p + '|') return;
    box.dataset.p = p + '|';
    var list = p === 'uomo'
      ? [['btn', 'hair', 'Capelli e barba'], ['a', 'wear', 'Abbigliamento', 'fitting']]
      : [['a', 'makeup', 'Trucco', 'makeup'], ['btn', 'hair', 'Capelli'], ['a', 'wear', 'Abbigliamento', 'fitting']];
    box.style.setProperty('--n', list.length);
    box.innerHTML = list.map(function (x) {
      var inner = ICON[x[1]] + '<span>' + x[2] + '</span>';
      return x[0] === 'a'
        ? '<a class="hv2-tile" data-route="' + x[3] + '" href="#panel-' + x[3] + '">' + inner + '</a>'
        : '<button type="button" class="hv2-tile" data-hv2="' + x[1] + '">' + inner + '</button>';
    }).join('');
    setText($('hv2TrySub'), p === 'uomo' ? 'Carica una foto e prova tagli e barba, oppure i capi del tuo armadio.' : 'Carica una foto e prova trucco e acconciature, oppure i capi del tuo armadio.');
  }

  function weatherPill() {
    var body = $('homeWeatherBody'), temp = body && body.querySelector('.hw-temp'), desc = body && body.querySelector('.hw-desc');
    var tt = temp ? temp.textContent.trim() : '';
    var has = !!tt;
    var d = desc ? desc.textContent.split('·')[0].trim() : '';
    setText($('hv2WxText'), has ? (tt + (d ? ' · ' + d : '')) : 'Meteo');
    host.classList.toggle('hv2-wx-need', !has && !!body && body.getAttribute('aria-busy') !== 'true');
  }

  /* sotto «Rigenera» e «Salva» restano solo le azioni di tutti i giorni: il resto va in «Altre opzioni» */
  function more() {
    var card = $('dailyOutfitCard'), acts = card && card.querySelector('.daily-actions');
    if (!acts || !acts.parentNode) return;
    var d = $('hv2More');
    if (!d) {
      d = document.createElement('details'); d.id = 'hv2More'; d.className = 'hv2-more';
      d.innerHTML = '<summary>Altre opzioni</summary><div class="hv2-more-body"></div>';
      acts.parentNode.insertBefore(d, acts.nextSibling);
      var res = $('dailyAiEnhanceResult');
      if (res && window.MutationObserver) new MutationObserver(function () { if (!res.hidden) d.open = true; }).observe(res, { attributes: true, attributeFilter: ['hidden'] });
    }
    var b = d.querySelector('.hv2-more-body');
    ['homeAiIdeas', 'homeAskStylist', 'dailyAiEnhanceBox', 'homeAdvancedDetails'].forEach(function (id) { var el = $(id); if (el && el.parentNode !== b) b.appendChild(el); });
    var hm = card.querySelector('details.home-more'); if (hm && hm.parentNode !== b) b.appendChild(hm);
  }

  function compose() {
    try {
      build();
      var p = persona(), name = userName();
      setText($('hv2Date'), dateLine());
      setText($('hv2Hello'), hello(name));
      setText($('hv2Ask'), ask(p));
      var nr = $('hv2Name'); if (nr) nr.hidden = !!name;
      tiles(p);
      weatherPill();
      more();

      // blocchi decorativi o doppioni che non servono più
      var cover = host.querySelector('.co-cover'); if (cover) cover.remove();

      // il saluto vocale passa nel saluto; la «frase del mattino» (che ripeteva saluto e outfit) va in «Altro per oggi»
      var speak = $('morningSpeakBtn'), tools = $('hv2Tools');
      if (speak && tools && speak.parentNode !== tools) { speak.innerHTML = ICON.speak; speak.setAttribute('aria-label', 'Ascolta il saluto'); speak.classList.add('hv2-speak'); tools.appendChild(speak); }
      var morning = $('memoryMorningAgent'), body = $('homeExtrasBody');
      if (morning && body && morning.parentNode !== body) body.insertBefore(morning, body.firstChild);
      var st = $('memoryStatusBar'); if (st && morning && (st.parentNode !== morning.parentNode || st.nextSibling !== morning)) morning.parentNode.insertBefore(st, morning);
    } catch (e) { /* solo composizione */ }
  }

  var timer = null;
  function later() { clearTimeout(timer); timer = setTimeout(compose, 80); }
  if (window.MutationObserver) new MutationObserver(later).observe(host, { childList: true, subtree: true });
  ['stylista:persona', 'stylista:weather', 'stylista:daily-rendered', 'wardrobe:navigate', 'storage'].forEach(function (n) { window.addEventListener(n, later); document.addEventListener(n, later); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', compose); else compose();
  later();
})();
