/* Stylista · toast, persona Uomo/Donna (bloccabile) e selettore nel Profilo.
   (Niente tour, niente guida a passi, niente impostazioni AI: l'app usa da sola il Worker di js/config.js.) */
(function () {
  'use strict';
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

  window.StylistaPersona = { get: getPersona, set: setPersona, isLocked: isLocked, lock: function () { try { localStorage.setItem('stylista_persona_locked', '1'); } catch (e) { } window.dispatchEvent(new Event('stylista:persona-locked')); } };
  // L'avvio guidato (nome, sesso, foto, capi di base) è solo in onboarding.js.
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
