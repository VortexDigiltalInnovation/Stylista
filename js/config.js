/* Stylista - Worker AI. Indirizzo e token si vedono e si cambiano in Impostazioni (condivisi con le altre app).
   Il token NON va scritto qui: questo file è pubblico. */
window.STYLISTA_CONFIG = (function () {
  var DEF = 'https://bitter-lab-755f.vortexdigitalinnovation.workers.dev';
  function own() { try { return localStorage.getItem('stylista_worker_token') || ''; } catch (e) { return ''; } }
  /* Un token inserito a mano in Impostazioni ha la precedenza sulla sessione dell'account. */
  function manual() { return window.HubWorker ? HubWorker.token(own()) : own(); }
  return {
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
