/* Configurazione predefinita del proxy AI (Cloudflare Worker).
   proxyUrl: indirizzo del Worker, usato se l'utente non ne ha impostato uno nelle Impostazioni.
   tokenBlob: token di accesso CIFRATO (PBKDF2-SHA256 310.000 iterazioni + AES-256-GCM).
   Il token in chiaro non e' presente nell'app: si sblocca con la passphrase (poi con la biometria).
   Per cambiare token o passphrase: node tools/encrypt-token.mjs "<token>" "<passphrase>" e incolla il risultato qui sotto. */
window.STYLISTA_CONFIG = {
  proxyUrl: 'https://bitter-lab-755f.vortexdigitalinnovation.workers.dev',
  tokenBlob: {"v": 1, "iter": 310000, "salt": "/TE+bGneKP3cm8ZKrxHhLg==", "iv": "Oa8QfGRjfTJm/4ih", "ct": "0+8GsjRGMqLA2f8s3mtfhx5uA6D/iNtUfScyleY="}
};
