/* Stylista - configurazione del Worker AI (unico punto da modificare).
   proxyUrl: indirizzo del Cloudflare Worker che custodisce le chiavi Gemini / Groq / OpenRouter.
   token:    token di accesso (ACCESS_TOKEN del Worker). Incollalo tra gli apici: l'app lo usa da sola, senza passphrase.
             Se il Worker non richiede un token (ACCESS_TOKEN non impostato) lascia la stringa vuota. */
window.STYLISTA_CONFIG = {
  proxyUrl: 'https://bitter-lab-755f.vortexdigitalinnovation.workers.dev',
  token: '86?!MFMGBN.43'
};
