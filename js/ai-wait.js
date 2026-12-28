/* Attese AI: scheda con skeleton, tempo trascorso, Annulla e messaggio d'errore utile. */
(function () {
  'use strict';
  const real = window.fetch.bind(window), live = new Set();
  let box, timer, hideT, start = 0, blockedUntil = 0;
  const isAI = (u, m) => m === 'POST' && /workers\.dev|generativelanguage\.googleapis|openrouter\.ai|api\.openai\.com/.test(u);
  function ui() {
    if (box) return box;
    box = document.createElement('div'); box.className = 'ai-wait'; box.hidden = true; box.setAttribute('role', 'status');
    box.innerHTML = '<p class="ai-wait-msg"></p><div class="ai-wait-sk"><span class="skeleton line"></span><span class="skeleton line s"></span></div><div class="ai-wait-row"><small></small><button type="button"></button></div>';
    box.querySelector('button').addEventListener('click', () => {
      if (live.size) { window.stylistaAICancelled = Date.now(); blockedUntil = Date.now() + 3000; live.forEach(c => c.abort()); }
      close();
    });
    document.body.appendChild(box); return box;
  }
  const q = s => ui().querySelector(s);
  function close() { clearInterval(timer); clearTimeout(hideT); timer = 0; ui().hidden = true; }
  function tick() {
    const s = Math.round((Date.now() - start) / 1000);
    q('small').textContent = s + ' s';
    q('.ai-wait-msg').textContent = s < 8 ? 'Sto elaborando…' : s < 30 ? 'Ci vuole ancora un momento…' : 'Sta impiegando più del solito. Puoi aspettare o annullare.';
  }
  function open() {
    clearTimeout(hideT);
    if (!timer) { start = Date.now(); timer = setInterval(tick, 1000); tick(); }
    ui().hidden = false; q('.ai-wait-sk').hidden = false; q('button').textContent = 'Annulla';
  }
  function fail(text) {
    clearInterval(timer); timer = 0; ui().hidden = false;
    q('.ai-wait-msg').textContent = text; q('.ai-wait-sk').hidden = true; q('small').textContent = ''; q('button').textContent = 'Chiudi';
  }
  const denied = status => {
    const m = window.STYLISTA_CONFIG && STYLISTA_CONFIG.mode ? STYLISTA_CONFIG.mode() : '';
    if (m === 'none') return 'Per usare l’AI accedi oppure inserisci il token in Profilo, Impostazioni e dati.';
    if (m === 'guest') return status === 403 ? 'Questa funzione non è inclusa nell’account invitato: serve il token del proprietario.' : 'Sessione scaduta: accedi di nuovo da Profilo, Impostazioni e dati.';
    return status === 403 ? 'Il Worker non accetta l’indirizzo di questa app (403).' : 'Il token è stato rifiutato. Controllalo in Profilo, Impostazioni e dati.';
  };
  const why = status => !navigator.onLine ? 'Sei offline. Controlla la connessione e riprova.'
    : status === 429 ? 'Limite di richieste raggiunto. Riprova tra qualche minuto.'
    : status === 401 || status === 403 ? denied(status)
    : status >= 500 ? 'Il servizio AI non è disponibile ora. Riprova tra poco.'
    : 'L’AI non ha risposto. Riprova; con una foto più piccola è più veloce.';
  window.fetch = async function (input, init) {
    const url = String(input && input.url || input), method = String(init && init.method || input && input.method || 'GET').toUpperCase();
    if (!isAI(url, method)) return real(input, init);
    if (Date.now() < blockedUntil) throw new DOMException('Annullato', 'AbortError');
    const ctl = new AbortController(), outer = init && init.signal || input && input.signal;
    if (outer) { if (outer.aborted) ctl.abort(); else outer.addEventListener('abort', () => ctl.abort(), { once: true }); }
    live.add(ctl); open();
    const limit = setTimeout(() => ctl.abort(), 150000); // nessuna attesa infinita
    let status = 0, ok = false;
    try { const res = await real(input, Object.assign({}, init, { signal: ctl.signal })); status = res.status; ok = res.ok; return res; }
    finally {
      live.delete(ctl); clearTimeout(limit);
      // piccola attesa: l'app può passare subito a un modello di riserva
      if (!live.size && Date.now() >= blockedUntil) hideT = setTimeout(() => ok ? close() : fail(why(status)), 1200);
    }
  };
})();
