/* Stylista - configurazione del Worker AI (unico punto da modificare).
   proxyUrl: indirizzo del Cloudflare Worker che custodisce le chiavi Gemini / Groq / OpenRouter.
   token:    token di accesso (ACCESS_TOKEN del Worker). Incollalo tra gli apici: l'app lo usa da sola, senza passphrase.
             Se il Worker non richiede un token (ACCESS_TOKEN non impostato) lascia la stringa vuota. */
window.STYLISTA_CONFIG = {
  proxyUrl: 'https://bitter-lab-755f.vortexdigitalinnovation.workers.dev',
  get token() {
    try { return localStorage.getItem('stylista_worker_token') || '86?!MFMGBN.43'; } catch (e) { return '86?!MFMGBN.43'; }
  }
};

/* Cambio del token dalle Impostazioni: il valore salvato sul dispositivo ha la precedenza. */
document.addEventListener('DOMContentLoaded', function () {
  var input = document.getElementById('workerTokenInput');
  var msg = document.getElementById('workerTokenStatus');
  if (!input || !msg) return;
  var KEY = 'stylista_worker_token';
  try { if (localStorage.getItem(KEY)) msg.textContent = 'Stai usando un token salvato su questo dispositivo.'; } catch (e) {}
  document.getElementById('workerTokenSave').addEventListener('click', function () {
    var v = input.value.trim().replace(/^Bearer\s+/i, '');
    if (!v || /[^\x21-\x7e]/.test(v)) { msg.textContent = 'Token non valido: controlla spazi e caratteri.'; return; }
    try { localStorage.setItem(KEY, v); location.reload(); } catch (e) { msg.textContent = 'Impossibile salvare su questo dispositivo.'; }
  });
  document.getElementById('workerTokenReset').addEventListener('click', function () {
    try { localStorage.removeItem(KEY); location.reload(); } catch (e) { msg.textContent = 'Impossibile ripristinare.'; }
  });
});
