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
        '<div class="hv2-row"><div class="hv2-hl"><h2 class="hv2-hello" id="hv2Hello"></h2><p class="hv2-ask" id="hv2Ask"></p></div>' +
        '<div class="hv2-tools" id="hv2Tools"><button type="button" class="hv2-wx" id="hv2Wx" aria-controls="homeWeatherBox" aria-expanded="false"><span class="hv2-wx-ic" id="hv2WxIc" aria-hidden="true"></span><span id="hv2WxText">Meteo</span></button></div></div>' +
        '<div class="hv2-name" id="hv2Name" hidden><label for="hv2NameInput">Come ti chiami?</label><span><input id="hv2NameInput" type="text" maxlength="40" autocomplete="given-name" placeholder="Il tuo nome"/><button type="button" class="secondary" id="hv2NameSave">Salva</button></span></div>';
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
    var ic = body && body.querySelector('.hw-icon'), icBox = $('hv2WxIc'), svg = ic ? ic.innerHTML : '';
    if (icBox && icBox.innerHTML !== svg) icBox.innerHTML = svg;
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

  /* Banner «Il look di oggi»: riassunto visivo dei pezzi scelti e del trucco; i dettagli stanno nella scheda sotto */
  var PAL = { nude: ['#e2c9a0', '#f0a48a', '#c9857a'], rose: ['#d8a38e', '#e98aa0', '#e0788f'], peach: ['#e8c3a0', '#f0a48a', '#e99a80'], plum: ['#b58a9c', '#c8708a', '#8e3f63'] };
  function safeImg(v) { return (typeof v === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=\s]+$/.test(v)) ? v : ''; }
  function todayPieces() {
    var ids = window.stylistaDailyPieceIds || [], st = (typeof state !== 'undefined' && state) || window.state, w = (st && st.wardrobe) || [];
    return ids.map(function (id) { return w.find(function (x) { return x.id === id; }); }).filter(Boolean);
  }
  function heroBuild() {
    if ($('hv2Hero')) return;
    var h = document.createElement('section');
    h.id = 'hv2Hero'; h.className = 'hv2-hero'; h.setAttribute('aria-label', 'Il look di oggi');
    h.innerHTML = '<div class="hv2-hero-tx"><p class="hv2-hero-t">Il look<br><em>di oggi</em></p><p class="hv2-hero-s" id="hv2HeroSub"></p><button type="button" class="hv2-hero-btn" id="hv2HeroBtn">Vedi dettagli look</button></div><div class="hv2-hero-art" id="hv2HeroArt" aria-hidden="true"></div>';
    var g = $('hv2Greet'); host.insertBefore(h, g ? g.nextSibling : host.firstChild);
    $('hv2HeroBtn').addEventListener('click', function () { var d = $('dailyOutfitCard'); if (d) d.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  }
  function heroUpdate(p) {
    heroBuild();
    var ps = todayPieces(), mk = null;
    if (p !== 'uomo' && window.__stylistaMk && ps.length) { try { mk = window.__stylistaMk.suggest(ps); } catch (e) { mk = null; } }
    setText($('hv2HeroSub'), !ps.length ? 'Aggiungi capi all’armadio per il look di oggi' : (p === 'uomo' ? 'Outfit consigliato per te' : 'Outfit e trucco consigliati per te'));
    var art = $('hv2HeroArt'); if (!art) return;
    var sig = ps.map(function (it) { return it.id + (safeImg(it.imageDataUrl) ? '+' : '-'); }).join(',') + '|' + (mk ? mk.palette : '');
    if (art.dataset.sig === sig) return;
    art.dataset.sig = sig;
    var shots = ps.slice(0, 4), html = '';
    if (shots.length) {
      html += '<div class="hv2-col n' + shots.length + '">' + shots.map(function (it) {
        var im = safeImg(it.imageDataUrl);
        return '<span>' + (im ? '<img alt="" src="' + im + '"/>' : '<i style="background:' + (/^#[0-9a-f]{3,8}$/i.test(it.hex || '') ? it.hex : '#d9cdb5') + '"></i>') + '</span>';
      }).join('') + '</div>';
    }
    if (mk && PAL[mk.palette]) {
      var c = PAL[mk.palette];
      html += '<div class="hv2-mk"><span><svg viewBox="0 0 40 40" aria-hidden="true"><rect x="16" y="20" width="8" height="14" rx="1.5" fill="#b8a27a"/><rect x="15" y="16" width="10" height="5" rx="1" fill="#8d7b57"/><path d="M17 16V8.5L23 5v11z" fill="' + c[2] + '"/></svg></span><span><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M5 27c4-12 13-17 30-13-2 13-12 20-30 13z" fill="' + c[0] + '"/><path d="M12 25c4-7 10-10 20-9-2 8-9 12-20 9z" fill="' + c[1] + '" opacity=".85"/></svg></span></div>';
    }
    art.innerHTML = html;
  }

  /* Avatar nell'intestazione: la tua foto del Profilo, altrimenti l'iniziale del nome */
  function avatar() {
    var hd = document.querySelector('header'); if (!hd) return;
    var a = $('hv2Avatar');
    if (!a) {
      a = document.createElement('a'); a.id = 'hv2Avatar'; a.className = 'hv2-avatar'; a.href = '#panel-profile'; a.setAttribute('data-route', 'profile'); a.setAttribute('aria-label', 'Profilo');
      hd.appendChild(a);
      var load = function () {
        try {
          if (typeof getImageFromIDB !== 'function') return;
          Promise.resolve(getImageFromIDB('profile_face')).then(function (u) {
            if (u && /^data:image\//.test(u)) { a.dataset.photo = '1'; a.style.backgroundImage = 'url("' + u + '")'; a.textContent = ''; }
          }).catch(function () {});
        } catch (e) {}
      };
      load(); window.addEventListener('stylista:profile-face', load);
    }
    if (!a.dataset.photo) { var n = userName(); setText(a, n ? n.trim().charAt(0).toUpperCase() : 'S'); }
  }

  function compose() {
    try {
      build();
      var p = persona(), name = userName();
      setText($('hv2Hello'), hello(name));
      setText($('hv2Ask'), ask(p));
      var nr = $('hv2Name'); if (nr) nr.hidden = !!name;
      tiles(p);
      weatherPill();
      heroUpdate(p);
      avatar();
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
