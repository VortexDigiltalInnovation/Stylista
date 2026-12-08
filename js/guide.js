/* Stylista · avvio semplice: toast, scelta Uomo/Donna al primo avvio (bloccata dopo la scelta)
   e guardaroba iniziale specifico per il sesso scelto così si può usare l'app subito.
   (Niente tour, niente guida a passi, niente impostazioni AI: l'app usa da sola il Worker di js/config.js.) */
(function () {
  'use strict';
  var ONB_KEY = 'stylista_onboarding_done';
  var PERSONA_KEY = 'stylista_persona';
  var STARTER_KEY = 'stylista_starter_seeded';
  var api = new Proxy({}, { get: function (_, k) { return (window.StylistaAPI || {})[k]; } });

  function stylistaToast(msg) {
    var t = document.createElement('div');
    t.className = 'stylista-toast';
    t.setAttribute('role', 'status');
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3200);
  }
  window.stylistaToast = stylistaToast;
  window.addEventListener('error', function (e) { console.error('Stylista error:', e.error || e.message); });
  window.addEventListener('unhandledrejection', function (e) { console.error('Stylista rejection:', e.reason); });

  function getPersona() { try { return localStorage.getItem(PERSONA_KEY) || ''; } catch (e) { return ''; } }
  function setPersona(p) {
    try { localStorage.setItem(PERSONA_KEY, p); } catch (e) {}
    document.body.dataset.persona = p;
    if (p === 'uomo' && document.body.dataset.screen === 'makeup' && window.WardrobeNavigation) window.WardrobeNavigation.go('fitting');
    var s = api.state;
    if (s && s.profile) {
      s.profile.gender = p;
      try { localStorage.setItem((api.LS_KEYS && api.LS_KEYS.PROFILE) ? api.LS_KEYS.PROFILE : 'stylista_profile', JSON.stringify(s.profile)); } catch (e) {}
      if (api.renderProfile) { try { api.renderProfile(); } catch (e) {} }
    }
    lockPersonaUI(p);
  }

  function lockPersonaUI(p) {
    var host = document.getElementById('personaHost');
    if (!host) return;
    var label = p === 'uomo' ? 'Uomo' : (p === 'donna' ? 'Donna' : 'Non specificato');
    host.innerHTML = '<label>Stile</label><p class="persona-locked" style="margin:6px 0 0;font-weight:600;">' + label +
      ' <span class="sub" style="font-weight:400;display:block;margin-top:2px;">Scelta fatta all\'avvio · non modificabile</span></p>';
  }

  /* Icone di fallback se stylistaIcon non è ancora pronto */
  function icon(name) {
    if (window.stylistaIcon) return window.stylistaIcon(name, 30);
    if (name === 'woman') return '♀';
    if (name === 'man') return '♂';
    return '';
  }

  /* ---------- Guardaroba iniziale (senza foto, pronto per outfit) ---------- */
  function uid() {
    try { return 'starter_' + crypto.randomUUID(); } catch (e) { return 'starter_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8); }
  }
  function item(base) {
    return Object.assign({
      id: uid(),
      imageId: null,
      imageDataUrl: null,
      availability: 'available',
      fit_cut: 'regular',
      fiber: 'mista',
      layering_role: 'stand_alone',
      body_suitability_score: 7,
      suitability_note: 'Capo iniziale di esempio: puoi modificarlo o sostituirlo con una tua foto.',
      catalogSource: 'Guardaroba iniziale'
    }, base);
  }

  function starterFor(persona) {
    if (persona === 'uomo') {
      return [
        item({ display_name: 'T-shirt bianca', category: 'top', sub_category: 'T-shirt girocollo', primary_color: 'bianco', warmth_level: 2, formality: 2, layering_role: 'base' }),
        item({ display_name: 'Camicia azzurra', category: 'top', sub_category: 'Camicia Oxford (button-down)', primary_color: 'azzurro', warmth_level: 2, formality: 4 }),
        item({ display_name: 'Maglione grigio', category: 'knit', sub_category: 'Maglione girocollo', primary_color: 'grigio', warmth_level: 4, formality: 3, layering_role: 'mid_layer' }),
        item({ display_name: 'Jeans blu scuro', category: 'bottom', sub_category: 'Jeans slim / regular', primary_color: 'blu scuro', warmth_level: 3, formality: 2 }),
        item({ display_name: 'Pantaloni chino beige', category: 'bottom', sub_category: 'Chino', primary_color: 'beige', warmth_level: 2, formality: 3 }),
        item({ display_name: 'Giacca blazer navy', category: 'outer', sub_category: 'Blazer / giacca sartoriale', primary_color: 'blu navy', warmth_level: 3, formality: 4, layering_role: 'outer_layer' }),
        item({ display_name: 'Piumino nero', category: 'outer', sub_category: 'Piumino (leggero / packable o pesante)', primary_color: 'nero', warmth_level: 5, formality: 2, layering_role: 'outer_layer' }),
        item({ display_name: 'Sneakers bianche', category: 'shoes', sub_category: 'Sneakers basse', primary_color: 'bianco', warmth_level: 2, formality: 2 }),
        item({ display_name: 'Scarpe stringate marroni', category: 'shoes', sub_category: 'Scarpe stringate / derby', primary_color: 'marrone', warmth_level: 3, formality: 4 }),
        item({ display_name: 'Felpa grigio melange', category: 'knit', sub_category: 'Felpa con cappuccio / senza', primary_color: 'grigio', warmth_level: 3, formality: 1, layering_role: 'mid_layer' })
      ];
    }
    // donna (default)
    return [
      item({ display_name: 'T-shirt bianca', category: 'top', sub_category: 'T-shirt girocollo', primary_color: 'bianco', warmth_level: 2, formality: 2, layering_role: 'base' }),
      item({ display_name: 'Camicia bianca', category: 'top', sub_category: 'Camicia classica formale (popeline, twill)', primary_color: 'bianco', warmth_level: 2, formality: 4 }),
      item({ display_name: 'Maglione nero', category: 'knit', sub_category: 'Maglione girocollo', primary_color: 'nero', warmth_level: 4, formality: 3, layering_role: 'mid_layer' }),
      item({ display_name: 'Jeans blu scuro', category: 'bottom', sub_category: 'Jeans slim / regular', primary_color: 'blu scuro', warmth_level: 3, formality: 2 }),
      item({ display_name: 'Pantaloni neri', category: 'bottom', sub_category: 'Pantalone sartoriale', primary_color: 'nero', warmth_level: 2, formality: 4 }),
      item({ display_name: 'Gonna midi nera', category: 'bottom', sub_category: 'Gonna midi', primary_color: 'nero', warmth_level: 2, formality: 3 }),
      item({ display_name: 'Blazer nero', category: 'outer', sub_category: 'Blazer / giacca sartoriale', primary_color: 'nero', warmth_level: 3, formality: 4, layering_role: 'outer_layer' }),
      item({ display_name: 'Cappotto camel', category: 'outer', sub_category: 'Cappotto monopetto o doppiopetto', primary_color: 'camel', warmth_level: 4, formality: 4, layering_role: 'outer_layer' }),
      item({ display_name: 'Sneakers bianche', category: 'shoes', sub_category: 'Sneakers basse', primary_color: 'bianco', warmth_level: 2, formality: 2 }),
      item({ display_name: 'Stivaletti neri', category: 'shoes', sub_category: 'Stivaletto / ankle boot', primary_color: 'nero', warmth_level: 3, formality: 3 }),
      item({ display_name: 'Abito nero semplice', category: 'full_body', sub_category: 'Abito midi / tubino', primary_color: 'nero', warmth_level: 2, formality: 4 })
    ];
  }

  function seedStarterWardrobe(persona) {
    try {
      if (localStorage.getItem(STARTER_KEY) === '1') return false;
    } catch (e) {}
    var s = api.state;
    if (!s || !Array.isArray(s.wardrobe)) return false;
    // Solo se l'armadio è vuoto
    if (s.wardrobe.length > 0) {
      try { localStorage.setItem(STARTER_KEY, '1'); } catch (e) {}
      return false;
    }
    var list = starterFor(persona);
    list.forEach(function (it) { s.wardrobe.push(it); });
    try {
      if (api.persistWardrobeMeta) api.persistWardrobeMeta();
      if (api.renderWardrobe) api.renderWardrobe();
      if (api.renderSavedOutfits) api.renderSavedOutfits();
    } catch (e) { console.warn('seed wardrobe', e); }
    try { localStorage.setItem(STARTER_KEY, '1'); } catch (e) {}
    return true;
  }

  /* Selettore nel Profilo: solo lettura dopo la scelta */
  var host = document.getElementById('personaHost');
  var current = getPersona();
  if (host) {
    if (current === 'uomo' || current === 'donna') {
      lockPersonaUI(current);
    } else if (!document.getElementById('personaSelect')) {
      // Non ancora scelto: non mostriamo il select (la scelta avviene solo nell'overlay)
      host.innerHTML = '<label>Stile</label><p class="sub" style="margin:6px 0 0;">Scegli all\'avvio (Uomo o Donna)</p>';
    }
  }

  /* Primo avvio: una sola domanda + seed armadio */
  var done = false;
  try { done = localStorage.getItem(ONB_KEY) === '1' || (getPersona() === 'uomo' || getPersona() === 'donna'); } catch (e) {}

  function finishOnboarding(persona) {
    setPersona(persona);
    try { localStorage.setItem(ONB_KEY, '1'); } catch (e) {}
    // Aspetta che StylistaAPI sia pronto (app.js carica prima, ma per sicurezza)
    function trySeed() {
      if (api.state && Array.isArray(api.state.wardrobe)) {
        var added = seedStarterWardrobe(persona);
        if (added) stylistaToast('Guardaroba iniziale caricato · puoi generare outfit subito');
        return true;
      }
      return false;
    }
    if (!trySeed()) {
      var n = 0;
      var t = setInterval(function () {
        n++;
        if (trySeed() || n > 40) clearInterval(t);
      }, 150);
    }
  }

  if (!done) {
    var overlay = document.createElement('div');
    overlay.className = 'onboarding-overlay';
    overlay.innerHTML = '<div class="onboarding-card" role="dialog" aria-modal="true" aria-labelledby="onbTitle">'
      + '<h2 id="onbTitle">Benvenuto in Stylista</h2>'
      + '<p>Come preferisci i consigli di stile?</p>'
      + '<p class="sub" style="margin-top:4px;">La scelta non si potrà più cambiare.</p>'
      + '<div class="persona-chips">'
      + '<button type="button" class="persona-chip" data-persona="donna"><span class="persona-icon" aria-hidden="true">' + icon('woman') + '</span>Donna</button>'
      + '<button type="button" class="persona-chip" data-persona="uomo"><span class="persona-icon" aria-hidden="true">' + icon('man') + '</span>Uomo</button>'
      + '</div>'
      + '<p class="sub" style="margin-top:12px;">Caricheremo un piccolo guardaroba di base per iniziare subito.</p>'
      + '</div>';
    document.body.appendChild(overlay);
    overlay.querySelectorAll('.persona-chip').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = b.dataset.persona;
        overlay.remove();
        finishOnboarding(p);
      });
    });
  } else {
    // Già scelto: assicurati UI bloccata e (se serve) seed mancante
    if (current === 'uomo' || current === 'donna') {
      lockPersonaUI(current);
      // Seed solo se armadio ancora vuoto e mai seedato
      function trySeedLater() {
        if (api.state && Array.isArray(api.state.wardrobe)) {
          seedStarterWardrobe(current);
          return true;
        }
        return false;
      }
      if (!trySeedLater()) {
        document.addEventListener('stylista:api-ready', function () { seedStarterWardrobe(current); }, { once: true });
        var n = 0;
        var t = setInterval(function () {
          n++;
          if (trySeedLater() || n > 40) clearInterval(t);
        }, 200);
      }
    }
  }
})();
