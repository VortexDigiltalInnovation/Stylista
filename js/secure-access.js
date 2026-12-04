/* Stylista - accesso protetto al proxy AI.
   1) Il token e' cifrato in config.js: si sblocca con la passphrase.
   2) Dopo lo sblocco si puo' attivare la biometria (Face ID / impronta) tramite WebAuthn:
      - con l'estensione PRF il token e' cifrato con una chiave derivata dal sensore: senza biometria non si apre;
      - senza PRF (browser meno recenti) una chiave non esportabile resta nel dispositivo e l'uso e' protetto da verifica biometrica.
   Il token resta solo in memoria durante la sessione e non viene mai scritto in chiaro. */
(function () {
  'use strict';
  var LS = 'stylista_bio_v1', DB = 'stylista_secure', STORE = 'k';
  var enc = new TextEncoder(), dec = new TextDecoder();
  var cached = '', pending = null;

  function b64(buf) { var u = new Uint8Array(buf), s = ''; for (var i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); }
  function unb64(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function rnd(n) { return crypto.getRandomValues(new Uint8Array(n)); }
  function cfg() { return (typeof window !== 'undefined' && window.STYLISTA_CONFIG) || {}; }
  function blobReady() { var b = cfg().tokenBlob; return !!(b && b.salt && b.iv && b.ct); }
  function getBio() { try { return JSON.parse(localStorage.getItem(LS) || 'null'); } catch (e) { return null; } }

  /* ---- passphrase ---- */
  async function decryptWithPassphrase(pass) {
    var b = cfg().tokenBlob;
    var base = await crypto.subtle.importKey('raw', enc.encode(String(pass)), 'PBKDF2', false, ['deriveKey']);
    var key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: unb64(b.salt), iterations: b.iter || 310000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    var pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(b.iv) }, key, unb64(b.ct));
    return dec.decode(pt);
  }

  /* ---- IndexedDB (chiave non esportabile per la modalita' senza PRF) ---- */
  function idb() {
    return new Promise(function (res, rej) {
      var r = indexedDB.open(DB, 1);
      r.onupgradeneeded = function () { r.result.createObjectStore(STORE); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
  }
  async function idbGet(k) { var d = await idb(); return new Promise(function (res, rej) { var q = d.transaction(STORE).objectStore(STORE).get(k); q.onsuccess = function () { res(q.result); }; q.onerror = function () { rej(q.error); }; }); }
  async function idbSet(k, v) { var d = await idb(); return new Promise(function (res, rej) { var t = d.transaction(STORE, 'readwrite'); t.objectStore(STORE).put(v, k); t.oncomplete = res; t.onerror = function () { rej(t.error); }; }); }
  async function idbDel(k) { try { var d = await idb(); return new Promise(function (res) { var t = d.transaction(STORE, 'readwrite'); t.objectStore(STORE).delete(k); t.oncomplete = res; t.onerror = res; }); } catch (e) { } }

  /* ---- biometria ---- */
  async function bioAvailable() {
    try { return !!(window.PublicKeyCredential && window.isSecureContext && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()); } catch (e) { return false; }
  }
  async function assertion(id, salt) {
    var opts = { publicKey: { challenge: rnd(32), allowCredentials: [{ type: 'public-key', id: unb64(id) }], userVerification: 'required', timeout: 60000 } };
    if (salt) opts.publicKey.extensions = { prf: { eval: { first: unb64(salt) } } };
    return navigator.credentials.get(opts);
  }
  function bioErrorText(e) {
    var n = (e && e.name) || '';
    if (n === 'NotAllowedError' || n === 'AbortError') return 'Verifica biometrica annullata o scaduta.';
    if (n === 'NotSupportedError') return 'Questo browser o dispositivo non supporta le chiavi di accesso (passkey).';
    if (n === 'SecurityError') return 'Il browser non consente la biometria per questo indirizzo (serve HTTPS).';
    return 'La biometria non e\u2019 disponibile su questo dispositivo (' + (n || 'errore') + '). Su Android servono un blocco schermo attivo e Google Password Manager abilitato. Puoi continuare con la passphrase.';
  }
  // Alcuni dispositivi Android (Credential Manager) rifiutano l'estensione PRF o la chiave "residente": provo varianti sempre piu' semplici.
  var VARIANTS = [{ prf: true, rk: 'preferred' }, { prf: false, rk: 'preferred' }, { prf: false, rk: 'discouraged' }];
  function createCredential(v) {
    var sel = { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: v.rk, requireResidentKey: v.rk === 'required' };
    var pk = { challenge: rnd(32), rp: { name: 'Stylista' }, user: { id: rnd(16), name: 'stylista', displayName: 'Stylista' },
      pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }], authenticatorSelection: sel, timeout: 60000 };
    if (v.prf) pk.extensions = { prf: {} };
    return navigator.credentials.create({ publicKey: pk });
  }
  async function enableBiometric(token) {
    if (!token) throw new Error('Sblocca prima con la passphrase.');
    if (!(await bioAvailable())) throw new Error('Questo dispositivo non offre la verifica biometrica per le app web.');
    var cred = null, usedPrf = false, lastErr = null;
    for (var i = 0; i < VARIANTS.length && !cred; i++) {
      try { cred = await createCredential(VARIANTS[i]); usedPrf = VARIANTS[i].prf; }
      catch (e) { lastErr = e; if (e && (e.name === 'NotAllowedError' || e.name === 'AbortError')) break; }
    }
    if (!cred) throw new Error(bioErrorText(lastErr));
    var id = b64(cred.rawId), ext = cred.getClientExtensionResults ? cred.getClientExtensionResults() : {};
    var iv = rnd(12), blob = null;
    if (usedPrf && ext.prf && ext.prf.enabled) {
      try {
        var salt = b64(rnd(32)), a = await assertion(id, salt), r = a.getClientExtensionResults && a.getClientExtensionResults().prf;
        if (r && r.results && r.results.first) {
          var k = await crypto.subtle.importKey('raw', r.results.first, 'AES-GCM', false, ['encrypt']);
          blob = { mode: 'prf', id: id, salt: salt, iv: b64(iv), ct: b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, k, enc.encode(token))) };
        }
      } catch (e) { blob = null; }
    }
    if (!blob) {
      try { await assertion(id, null); } catch (e) { throw new Error(bioErrorText(e)); }
      var gk = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
      await idbSet('gate', gk);
      blob = { mode: 'gate', id: id, iv: b64(iv), ct: b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, gk, enc.encode(token))) };
    }
    localStorage.setItem(LS, JSON.stringify(blob));
    return blob.mode;
  }
  async function unlockBiometric() {
    var blob = getBio(); if (!blob) return '';
    var a = await assertion(blob.id, blob.mode === 'prf' ? blob.salt : null), key;
    if (blob.mode === 'prf') {
      var r = a.getClientExtensionResults && a.getClientExtensionResults().prf;
      if (!r || !r.results || !r.results.first) throw new Error('Biometria non disponibile.');
      key = await crypto.subtle.importKey('raw', r.results.first, 'AES-GCM', false, ['decrypt']);
    } else { key = await idbGet('gate'); if (!key) throw new Error('Chiave biometrica mancante.'); }
    return dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(blob.iv) }, key, unb64(blob.ct)));
  }
  async function disableBiometric() { try { localStorage.removeItem(LS); } catch (e) { } await idbDel('gate'); cached = ''; }

  /* ---- interfaccia ---- */
  var cssDone = false;
  function css() {
    if (cssDone) return; cssDone = true;
    var s = document.createElement('style');
    s.textContent = '.sx-overlay{position:fixed;inset:0;z-index:9999;margin:0;border:0;width:100%;height:100%;max-width:none;max-height:none;box-sizing:border-box;color:inherit;display:flex;align-items:flex-end;justify-content:center;background:rgba(20,16,26,.55);padding:16px;padding-bottom:calc(16px + env(safe-area-inset-bottom,0px));padding-top:calc(16px + env(safe-area-inset-top,0px))}'
      + '.sx-card{width:100%;max-width:420px;background:var(--surface,#fff);color:var(--text,#222);border:1px solid var(--border,#ddd);border-radius:var(--radius,20px);padding:20px;box-shadow:0 12px 40px rgba(0,0,0,.25)}'
      + '.sx-card h2{margin:0 0 6px;font-size:1.15rem}.sx-card p{margin:0 0 14px;font-size:.92rem;opacity:.8}'
      + '.sx-card input{width:100%;min-height:48px;box-sizing:border-box;font-size:16px;padding:0 14px;border-radius:12px;border:1px solid var(--border,#ccc);background:transparent;color:inherit}'
      + '.sx-err{color:var(--err,#ba4757);min-height:1.2em;margin:8px 0 0;font-size:.88rem}'
      + '.sx-row{display:flex;gap:10px;margin-top:14px}.sx-row button{flex:1;min-height:48px}';
    document.head.appendChild(s);
  }
  function dialog(opts) { // restituisce Promise<string|null>; opts: {title,text,ask,ok,cancel}
    css();
    return new Promise(function (resolve) {
      var o = document.createElement('dialog'); o.className = 'sx-overlay'; o.setAttribute('aria-modal', 'true');
      o.innerHTML = '<div class="sx-card"><h2></h2><p></p>' + (opts.ask ? '<input type="password" autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="Passphrase"/>' : '') + '<div class="sx-err" role="alert"></div><div class="sx-row"><button type="button" class="secondary" data-x="c"></button><button type="button" class="primary" data-x="o"></button></div></div>';
      o.querySelector('h2').textContent = opts.title; o.querySelector('p').textContent = opts.text;
      o.querySelector('[data-x=c]').textContent = opts.cancel || 'Annulla'; o.querySelector('[data-x=o]').textContent = opts.ok || 'Continua';
      var input = o.querySelector('input'), err = o.querySelector('.sx-err'), ok = o.querySelector('[data-x=o]');
      function close(v) { try { o.close(); } catch (e) { } o.remove(); resolve(v); }
      o.addEventListener('cancel', function (e) { e.preventDefault(); close(null); });
      async function go() {
        if (opts.ask) {
          var v = input.value; if (!v) { err.textContent = 'Inserisci la passphrase.'; return; }
          ok.disabled = true; err.textContent = 'Verifica in corso…';
          try { var t = await opts.verify(v); close(t); } catch (e) { ok.disabled = false; err.textContent = 'Passphrase non corretta.'; input.select(); }
        } else close(true);
      }
      ok.addEventListener('click', go); o.querySelector('[data-x=c]').addEventListener('click', function () { close(null); });
      if (input) input.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
      document.body.appendChild(o); if (typeof o.showModal === 'function') o.showModal(); else o.setAttribute('open', ''); if (input) input.focus();
    });
  }
  function askPassphrase() {
    return dialog({ title: 'Accesso protetto', text: 'Inserisci la passphrase per usare le funzioni AI condivise.', ask: true, ok: 'Sblocca', verify: decryptWithPassphrase });
  }

  /* ---- flusso principale ---- */
  async function unlock() {
    if (cached) return cached;
    if (!blobReady()) return '';
    if (getBio() && (await bioAvailable())) {
      try { cached = await unlockBiometric(); if (cached) return cached; } catch (e) { /* annullata o fallita: si passa alla passphrase */ }
    }
    var t = await askPassphrase();
    if (!t) throw new Error('Accesso AI annullato.');
    cached = t;
    if (!getBio() && localStorage.getItem('stylista_bio_declined') !== '1' && (await bioAvailable())) {
      var yes = await dialog({ title: 'Usare la biometria?', text: 'La prossima volta potrai sbloccare con Face ID o impronta, senza digitare la passphrase.', ok: 'Attiva', cancel: 'Non ora' });
      if (yes) { try { await enableBiometric(cached); } catch (e) { try { localStorage.setItem('stylista_bio_declined', '1'); } catch (x) { } if (window.stylistaToast) window.stylistaToast(e.message || 'Biometria non attivata.'); } } else { try { localStorage.setItem('stylista_bio_declined', '1'); } catch (e) { } }
    }
    return cached;
  }
  function ensureToken() { if (cached) return Promise.resolve(cached); if (!pending) pending = unlock().finally(function () { pending = null; }); return pending; }

  window.StylistaSecure = { ensureToken: ensureToken, enableBiometric: enableBiometric, disableBiometric: disableBiometric, _decryptWithPassphrase: decryptWithPassphrase, isLocked: function () { return !cached; } };

  /* ---- sezione nelle Impostazioni ---- */
  function mountSettings() {
    var btn = document.getElementById('proxySaveBtn'); if (!btn || document.getElementById('secureAccessBox')) return !!document.getElementById('secureAccessBox');
    var card = btn.closest('section'); if (!card || !blobReady()) return true;
    var box = document.createElement('div'); box.id = 'secureAccessBox';
    box.innerHTML = '<h3 style="margin:16px 0 6px;font-size:1rem">Accesso protetto</h3><p class="sub" id="secureAccessStatus"></p><div class="btn-row"><button type="button" class="secondary" id="secureBioBtn" style="min-height:44px"></button><button type="button" class="secondary" id="secureLockBtn" style="min-height:44px">Blocca e dimentica</button></div>';
    card.appendChild(box);
    var st = box.querySelector('#secureAccessStatus'), bb = box.querySelector('#secureBioBtn');
    function refresh() {
      var bio = getBio();
      st.textContent = bio ? 'Biometria attiva' + (bio.mode === 'prf' ? ' (token legato al sensore).' : ' (verifica biometrica prima dell\'uso).') : 'Si sblocca con la passphrase.';
      bb.textContent = bio ? 'Disattiva biometria' : 'Attiva biometria'; bb.hidden = !bio && !blobReady();
    }
    bb.addEventListener('click', async function () {
      try {
        if (getBio()) { await disableBiometric(); }
        else { var t = await ensureToken(); localStorage.removeItem('stylista_bio_declined'); await enableBiometric(t); }
      } catch (e) { if (window.stylistaToast) window.stylistaToast(e.message || 'Operazione non riuscita.'); }
      refresh();
    });
    box.querySelector('#secureLockBtn').addEventListener('click', async function () { cached = ''; await disableBiometric(); try { localStorage.removeItem('stylista_bio_declined'); } catch (e) { } refresh(); if (window.stylistaToast) window.stylistaToast('Accesso bloccato su questo dispositivo.'); });
    refresh(); return true;
  }
  if (typeof document !== 'undefined') {
    var tries = 0, tm = setInterval(function () { if (mountSettings() || ++tries > 20) clearInterval(tm); }, 400);
  }
})();
