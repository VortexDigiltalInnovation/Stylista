/* Stylista · avvio semplice: toast, scelta Uomo/Donna al primo avvio e selettore nel Profilo.
   (Niente tour, niente guida a passi, niente impostazioni AI: l'app usa da sola il Worker di js/config.js.) */
(function () {
  'use strict';
  var ONB_KEY = 'stylista_onboarding_done';
  var PERSONA_KEY = 'stylista_persona';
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
  function isLocked() { try { return localStorage.getItem('stylista_persona_locked') === '1' && !!getPersona(); } catch (e) { return false; } }
  function setPersona(p) {
    if (isLocked() && p !== getPersona()) { var s0 = document.getElementById('personaSelect'); if (s0) s0.value = getPersona(); return; }
    try { localStorage.setItem(PERSONA_KEY, p); } catch (e) {}
    document.body.dataset.persona = p;
    if (p === 'uomo' && document.body.dataset.screen === 'makeup' && window.WardrobeNavigation) window.WardrobeNavigation.go('fitting');
    var s = api.state;
    if (s && s.profile) {
      s.profile.gender = p;
      try { localStorage.setItem((api.LS_KEYS && api.LS_KEYS.PROFILE) ? api.LS_KEYS.PROFILE : 'stylista_profile', JSON.stringify(s.profile)); } catch (e) {}
      if (api.renderProfile) { try { api.renderProfile(); } catch (e) {} }
    }
    var sel = document.getElementById('personaSelect');
    if (sel) sel.value = p;
  }

  /* Selettore nel Profilo */
  var host = document.getElementById('personaHost');
  if (host && !document.getElementById('personaSelect')) {
    host.innerHTML = '<label for="personaSelect">Stile</label><select id="personaSelect"><option value="">Non specificato</option><option value="uomo">Uomo</option><option value="donna">Donna</option></select>';
    var sel = document.getElementById('personaSelect');
    sel.value = getPersona();
    if (isLocked()) { sel.disabled = true; var nt = document.createElement('p'); nt.className = 'sub'; nt.textContent = 'Scelta bloccata. Per cambiarla devi cancellare tutti i dati qui sotto e ricominciare.'; host.appendChild(nt); }
    sel.addEventListener('change', function () { setPersona(sel.value); });
    window.addEventListener('stylista:persona-locked', function () { sel.value = getPersona(); sel.disabled = true; });
  }

  /* Primo avvio: una sola domanda */
  var done = false;
  try { done = localStorage.getItem(ONB_KEY) === '1' || !!getPersona(); } catch (e) {}
  window.StylistaPersona = { get: getPersona, set: setPersona, isLocked: isLocked, lock: function () { try { localStorage.setItem('stylista_persona_locked', '1'); } catch (e) { } window.dispatchEvent(new Event('stylista:persona-locked')); } };
  // Il percorso di avvio completo è in onboarding.js; qui resta solo come ripiego se quel file non si carica
  if (!done && !window.__stylistaOnb) {
    var overlay = document.createElement('div');
    overlay.className = 'onboarding-overlay';
    overlay.innerHTML = '<div class="onboarding-card" role="dialog" aria-modal="true" aria-labelledby="onbTitle">'
      + '<h2 id="onbTitle">Benvenuto in Stylista</h2><p>Come preferisci i consigli di stile?</p>'
      + '<div class="persona-chips">'
      + '<button type="button" class="persona-chip" data-persona="donna"><span class="persona-icon">' + (window.stylistaIcon ? window.stylistaIcon('woman', 30) : '') + '</span>Donna</button>'
      + '<button type="button" class="persona-chip" data-persona="uomo"><span class="persona-icon">' + (window.stylistaIcon ? window.stylistaIcon('man', 30) : '') + '</span>Uomo</button>'
      + '</div></div>';
    document.body.appendChild(overlay);
    overlay.querySelectorAll('.persona-chip').forEach(function (b) {
      b.addEventListener('click', function () {
        setPersona(b.dataset.persona);
        try { localStorage.setItem(ONB_KEY, '1'); } catch (e) {}
        overlay.remove();
      });
    });
  }
})();

/* 4.15.0: se la scelta è bloccata, nel Profilo si mostra solo il valore */
(function () {
  function show() {
    var host = document.getElementById('personaHost'), P = window.StylistaPersona;
    if (!host || !P || !P.isLocked()) return;
    var v = document.getElementById('personaValue');
    if (!v) { v = document.createElement('p'); v.id = 'personaValue'; var l = host.querySelector('label'); if (l) l.after(v); else host.prepend(v); }
    v.textContent = P.get() === 'uomo' ? 'Uomo' : 'Donna';
    host.classList.add('persona-locked');
  }
  window.addEventListener('stylista:persona-locked', show); show();
})();
