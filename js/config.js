/* Stylista - Worker AI. Indirizzo e token si vedono e si cambiano in Impostazioni (condivisi con le altre app).
   Il token NON va scritto qui: questo file è pubblico. */
window.STYLISTA_CONFIG = (function () {
  var DEF = 'https://bitter-lab-755f.vortexdigitalinnovation.workers.dev';
  function own() { try { return localStorage.getItem('stylista_worker_token') || ''; } catch (e) { return ''; } }
  /* Un token inserito a mano in Impostazioni ha la precedenza sulla sessione dell'account. */
  function manual() { return window.HubWorker ? HubWorker.token(own()) : own(); }
  function mode() { if (manual()) return 'full'; return window.StylistaAccount && StylistaAccount.session() ? 'guest' : 'none'; }
  return {
    mode: mode,
    defaultUrl: DEF, ownToken: own,
    get proxyUrl() { if (!manual() && window.StylistaAccount && StylistaAccount.session()) return DEF; return window.HubWorker ? HubWorker.url(DEF) : DEF; },
    get token() { var m = manual(); if (m) return m; var s = window.StylistaAccount ? StylistaAccount.session() : ''; return s || own(); }
  };
})();
document.addEventListener('DOMContentLoaded', function () {
  var c = window.STYLISTA_CONFIG;
  if (window.HubWorker) HubWorker.panel(document.getElementById('workerPanel'), {
    kind: 'stylista', defUrl: c.defaultUrl, ownToken: c.ownToken, savedText: 'Salvato. Riavvio l’app…',
    onSave: function () { try { localStorage.removeItem('stylista_worker_token'); } catch (e) {} setTimeout(function () { location.reload(); }, 900); }
  });
});

/* Stato dell'AI in Impostazioni: chi sei e cosa è disponibile. */
document.addEventListener('DOMContentLoaded', function () {
  var panel = document.getElementById('workerPanel'); if (!panel) return;
  var T = {
    full: ['Token inserito', 'Tutte le funzioni AI sono richieste al Worker. Tocca Prova per verificare il token.'],
    guest: ['Account invitato', 'Consigli e analisi sono disponibili. Le prove di capelli e vestiti con immagini generate richiedono il token del proprietario.'],
    none: ['AI non attiva', 'Accedi con un account oppure inserisci il token qui sotto e tocca Salva.']
  }[window.STYLISTA_CONFIG.mode()];
  var c = document.createElement('div'); c.className = 'card'; c.id = 'aiStatus'; c.setAttribute('role', 'status');
  c.innerHTML = '<b></b><p style="margin:6px 0 0"></p>'; c.firstChild.textContent = T[0]; c.lastChild.textContent = T[1];
  panel.parentNode.insertBefore(c, panel);
});
