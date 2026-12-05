// Stylista AI Proxy — Cloudflare Worker
// Segreti: GEMINI_API_KEY, GROQ_API_KEY, OPENROUTER_API_KEY, ACCESS_TOKEN (facoltativo: se impostato va copiato in js/config.js dell'app).
// Variabili consigliate:
//   ALLOWED_ORIGIN  origini autorizzate, separate da virgola (es. https://tuonome.github.io). Se vuota accetta qualsiasi origine.
//   DAILY_USER_LIMIT   richieste AI al giorno per persona (default 40). Ogni persona e' riconosciuta da un ID casuale generato dall'app (X-Stylista-User).
//   OPENROUTER_DAILY_CAP / GROQ_DAILY_CAP / GEMINI_DAILY_CAP   tetto giornaliero TOTALE per fornitore, condiviso da tutti (default 45 / 900 / illimitato).
//     OpenRouter gratuito concede 50 richieste/giorno per account, Groq 1.000: i tetti evitano che una persona consumi la quota di tutte.
//   I contatori sono persistenti solo con il KV RATE_KV (consigliato: senza, si azzerano a ogni riavvio dell'isolate). Il giorno cambia a mezzanotte (Europe/Rome).
//   GEMINI_MODEL    modello Gemini preferito (default: gemini-3.6-flash). Se non esiste piu', il Worker prova i modelli di riserva.
// Limite di richieste (in ordine di preferenza):
//   1) binding "Rate Limiting" RATE_LIMITER (limite atomico, per token+IP)
//   2) KV RATE_KV (30/ora; lettura+scrittura non atomiche: un picco di richieste parallele può superare di poco il limite)
//   3) memoria dell'isolate (si azzera spesso: solo come ultima rete di sicurezza)
const RATE_LIMIT_PER_HOUR = 30;
const MAX_BODY_BYTES = 12 * 1024 * 1024;
const MAX_IMAGES = 6;

// Accetta anche indirizzi scritti con barra finale o percorso (es. https://nome.github.io/Stylista/): si confronta solo l'origine.
function normOrigin(x) { try { return new URL(x).origin; } catch (e) { return String(x).replace(/\/+$/, ''); } }
function allowedOrigins(env) { return String(env.ALLOWED_ORIGIN || '').split(',').map(x => normOrigin(x.trim())).filter(Boolean); }
function corsFor(request, env) {
  const list = allowedOrigins(env), origin = request.headers.get('Origin') || '';
  const h = { 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, X-Stylista-Token, X-Stylista-User', 'Access-Control-Max-Age': '86400', 'Vary': 'Origin' };
  h['Access-Control-Allow-Origin'] = list.length ? (list.includes(origin) ? origin : list[0]) : '*';
  return h;
}
function json(obj, status, cors) { return new Response(JSON.stringify(obj), { status: status || 200, headers: { 'Content-Type': 'application/json', ...cors } }); }

async function sha256(text) { return new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))); }
async function safeEqual(a, b) { // confronto a tempo costante sugli hash
  const x = await sha256(a), y = await sha256(b); let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}
const hex = bytes => Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');

async function rateLimited(env, token, ip) {
  const key = 'rl:' + hex(await sha256(token)) + ':' + ip;
  if (env.RATE_LIMITER && typeof env.RATE_LIMITER.limit === 'function') {
    const { success } = await env.RATE_LIMITER.limit({ key });
    return !success;
  }
  if (env.RATE_KV) {
    const count = parseInt(await env.RATE_KV.get(key) || '0', 10);
    if (count >= RATE_LIMIT_PER_HOUR) return true;
    await env.RATE_KV.put(key, String(count + 1), { expirationTtl: 3600 });
    return false;
  }
  const now = Date.now(); globalThis.__rate = globalThis.__rate || {};
  const slot = globalThis.__rate[key];
  if (!slot || now - slot.t > 3600000) { globalThis.__rate[key] = { t: now, n: 1 }; return false; }
  if (slot.n >= RATE_LIMIT_PER_HOUR) return true;
  slot.n++; return false;
}

// ---------- Budget giornaliero (per persona e per fornitore) ----------
const DEFAULT_CAPS = { openrouter: 45, groq: 900, gemini: 0, 'gemini-image': 0 };
function dayKey() { return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Rome' }).format(new Date()); }
function sanitizeUser(v, ip) { const u = String(v || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64); return u ? 'u:' + u : 'ip:' + ip; }
async function counterGet(env, key) {
  if (env.RATE_KV) return parseInt(await env.RATE_KV.get(key) || '0', 10) || 0;
  globalThis.__bud = globalThis.__bud || {}; return globalThis.__bud[key] || 0;
}
async function counterAdd(env, key) {
  const n = (await counterGet(env, key)) + 1;
  if (env.RATE_KV) await env.RATE_KV.put(key, String(n), { expirationTtl: 172800 });
  else globalThis.__bud[key] = n;
  return n;
}
function userLimit(env) { const n = parseInt(env.DAILY_USER_LIMIT || '', 10); return n > 0 ? n : 40; }
function providerCap(env, provider) {
  const name = provider === 'openrouter' ? 'OPENROUTER_DAILY_CAP' : provider === 'groq' ? 'GROQ_DAILY_CAP' : 'GEMINI_DAILY_CAP';
  const v = parseInt(env[name] || '', 10); return Number.isFinite(v) && v >= 0 ? v : (DEFAULT_CAPS[provider] || 0);
}
async function usageOf(env, uid) { const used = await counterGet(env, 'bud:' + dayKey() + ':' + uid), limit = userLimit(env); return { used, limit, remaining: Math.max(0, limit - used) }; }

export default {
  async fetch(request, env) {
    const cors = corsFor(request, env);
    const reqOrigin = request.headers.get('Origin') || '';
    // La preflight e l'errore 403 riflettono l'origine: cosi' il browser mostra "Origine non autorizzata" invece di un generico "Failed to fetch".
    // L'accesso resta protetto: le richieste POST da origini non elencate vengono comunque rifiutate piu' sotto.
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...cors, 'Access-Control-Allow-Origin': reqOrigin || cors['Access-Control-Allow-Origin'] } });
    if (request.method !== 'POST') return json({ error: 'Metodo non consentito' }, 405, cors);
    const list = allowedOrigins(env), origin = request.headers.get('Origin') || '';
    if (list.length && !list.includes(origin)) return json({ error: 'Origine non autorizzata: aggiungi ' + origin + ' ad ALLOWED_ORIGIN nel Worker.' }, 403, { ...cors, 'Access-Control-Allow-Origin': origin || '*' });
    const token = request.headers.get('X-Stylista-Token') || '', expected = env.ACCESS_TOKEN || '';
    // ACCESS_TOKEN e' opzionale: se non e' impostato l'accesso e' protetto da ALLOWED_ORIGIN e dai limiti per persona.
    if (expected && !(await safeEqual(token, expected))) return json({ error: 'Token di accesso non valido o mancante.' }, 401, cors);
    const length = Number(request.headers.get('Content-Length') || 0);
    if (length > MAX_BODY_BYTES) return json({ error: 'Richiesta troppo grande.' }, 413, cors);
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const uid = sanitizeUser(request.headers.get('X-Stylista-User'), ip);
    let body;
    try { body = await request.json(); } catch (e) { return json({ error: 'JSON non valido' }, 400, cors); }
    // Controllo del contatore: non consuma richieste e non chiama nessun fornitore.
    if (body && body.action === 'usage') return json({ usage: await usageOf(env, uid) }, 200, cors);
    if (await rateLimited(env, token, ip)) return json({ error: 'Troppe richieste in poco tempo. Riprova tra qualche minuto.', code: 'rate' }, 429, cors);
    if (!String(body.prompt || '')) return json({ error: 'Prompt mancante' }, 400, cors);
    const provider = String(body.provider || '');
    if (!['gemini', 'gemini-image', 'groq', 'openrouter'].includes(provider)) return json({ error: 'Provider non supportato' }, 400, cors);
    const before = await usageOf(env, uid);
    if (before.remaining <= 0) return json({ error: 'Hai finito le ' + before.limit + ' richieste AI di oggi. Si azzerano a mezzanotte: nel frattempo restano le funzioni locali.', code: 'budget', usage: before }, 429, cors);
    const pcap = providerCap(env, provider), pkey = 'bud:' + dayKey() + ':p:' + provider;
    if (pcap > 0 && (await counterGet(env, pkey)) >= pcap) return json({ error: 'Quota giornaliera condivisa di ' + provider + ' esaurita (' + pcap + ').', code: 'provider_cap', usage: before }, 429, cors);
    try {
      const out = provider === 'gemini' ? await callGemini(env, body) : provider === 'gemini-image' ? await callGeminiImage(env, body) : await callOpenAICompatible(env, body, provider);
      await counterAdd(env, 'bud:' + dayKey() + ':' + uid); await counterAdd(env, pkey); // si conta solo se il fornitore ha risposto
      return json({ ...out, usage: { used: before.used + 1, limit: before.limit, remaining: Math.max(0, before.remaining - 1) } }, 200, cors);
    } catch (e) { return json({ error: String(e && e.message ? e.message : e), usage: before }, 502, cors); }
  },
};

function parseDataUrl(url) {
  const m = /^data:([a-z0-9.+\/-]+);base64,([A-Za-z0-9+\/=]+)$/i.exec(String(url || ''));
  return m ? { mimeType: m[1], data: m[2] } : null;
}
function lowerSchemaTypes(node) { // lo schema dell'app usa OBJECT/STRING…: GenerateContent accetta anche minuscolo, ma uniformiamo
  if (Array.isArray(node)) return node.map(lowerSchemaTypes);
  if (node && typeof node === 'object') return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, k === 'type' && typeof v === 'string' ? v.toLowerCase() : lowerSchemaTypes(v)]));
  return node;
}
// gemini-2.0-flash e' stato dismesso (data indicata da Google: 1 giugno 2026): non va piu' usato come predefinito.
// L'ultimo (3.1 flash-lite) e' l'unico che la pagina prezzi di Google indica come gratuito: con un account free gli altri possono dare 403/429.
const GEMINI_FALLBACKS = ['gemini-3.6-flash', 'gemini-flash-latest', 'gemini-3.1-flash-lite'];
async function callGemini(env, body) {
  const key = env.GEMINI_API_KEY;
  if (!key) throw new Error('GEMINI_API_KEY non configurata sul proxy');
  const requested = String(body.model || '').replace(/^models\//, '');
  const chain = [];
  for (const m of [/^gemini-[a-z0-9.\-]+$/i.test(requested) ? requested : '', env.GEMINI_MODEL, ...GEMINI_FALLBACKS]) if (m && !chain.includes(m)) chain.push(m);
  const parts = [{ text: String(body.prompt) }];
  for (const url of (Array.isArray(body.dataUrls) ? body.dataUrls : []).slice(0, MAX_IMAGES)) {
    const img = parseDataUrl(url); if (img) parts.push({ inlineData: img });
  }
  // L'app chiede sempre JSON. I modelli Gemini 2.5+/3 usano parte dei token per il ragionamento: 2048 token troncavano la risposta (JSON non valido).
  const generationConfig = { temperature: 0.7, maxOutputTokens: 8192, responseMimeType: 'application/json' };
  if (body.responseSchema && typeof body.responseSchema === 'object') generationConfig.responseSchema = lowerSchemaTypes(body.responseSchema);
  let lastError = 'nessun modello Gemini disponibile';
  for (const model of chain) {
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      lastError = ((data.error && data.error.message) || ('Gemini HTTP ' + res.status)) + ' [' + model + ']';
      if (res.status === 404 || res.status === 403 || res.status === 429 || (res.status === 400 && /model/i.test(lastError) && /not found|not supported|no longer|deprecat/i.test(lastError))) continue; // inesistente, dismesso o non incluso nel piano gratuito: provo il successivo
      throw new Error(lastError);
    }
    const out = data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts || [];
    const text = out.filter(p => !p.thought).map(p => p.text || '').join('');
    if (!text.trim()) throw new Error('Gemini non ha restituito testo (' + ((data.candidates && data.candidates[0] && data.candidates[0].finishReason) || (data.promptFeedback && data.promptFeedback.blockReason) || 'motivo sconosciuto') + ') [' + model + ']');
    return { answer: text };
  }
  throw new Error(lastError);
}
// Generazione/modifica immagini (prova vestito dello Studio). Variabile opzionale: GEMINI_IMAGE_MODEL.
const IMAGE_FALLBACKS = ['gemini-3.1-flash-image', 'gemini-3.1-flash-lite-image', 'gemini-2.5-flash-image'];
async function callGeminiImage(env, body) {
  const key = env.GEMINI_API_KEY;
  if (!key) throw new Error('GEMINI_API_KEY non configurata sul proxy');
  const requested = String(body.model || '').replace(/^models\//, '');
  const chain = [];
  for (const m of [/^gemini-[a-z0-9.\-]+$/i.test(requested) ? requested : '', env.GEMINI_IMAGE_MODEL, ...IMAGE_FALLBACKS]) if (m && !chain.includes(m)) chain.push(m);
  const parts = [{ text: String(body.prompt) }];
  for (const b64 of (Array.isArray(body.images) ? body.images : []).slice(0, MAX_IMAGES + 1)) {
    if (/^[A-Za-z0-9+\/=]+$/.test(String(b64))) parts.push({ inlineData: { mimeType: 'image/jpeg', data: String(b64) } });
  }
  let lastError = 'nessun modello immagine disponibile';
  for (const model of chain) {
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig: { responseModalities: ['TEXT', 'IMAGE'] } }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      lastError = ((data.error && data.error.message) || ('Gemini HTTP ' + res.status)) + ' [' + model + ']';
      if (res.status === 404 || (res.status === 400 && /not found|not supported|no longer|deprecat/i.test(lastError))) continue;
      throw new Error(lastError);
    }
    const out = data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts || [];
    const img = out.map(p => p.inlineData || p.inline_data).find(Boolean);
    if (img && img.data) return { image: { mime: img.mimeType || img.mime_type || 'image/png', data: img.data } };
    const txt = out.map(p => p.text || '').join(' ').trim().slice(0, 180);
    const block = data.promptFeedback && data.promptFeedback.blockReason;
    throw new Error('Il modello non ha restituito un\u2019immagine' + (block ? ' (richiesta bloccata: ' + block + ')' : '') + (txt ? ': ' + txt : '.') + ' [' + model + ']');
  }
  throw new Error(lastError);
}
async function callOpenAICompatible(env, body, provider) {
  const key = provider === 'groq' ? env.GROQ_API_KEY : env.OPENROUTER_API_KEY;
  if (!key) throw new Error((provider === 'groq' ? 'GROQ_API_KEY' : 'OPENROUTER_API_KEY') + ' non configurata sul proxy');
  const url = provider === 'groq' ? 'https://api.groq.com/openai/v1/chat/completions' : 'https://openrouter.ai/api/v1/chat/completions';
  const model = provider === 'groq' ? (env.GROQ_MODEL || 'llama-3.3-70b-versatile') : (env.OPENROUTER_MODEL || 'openrouter/free');
  const messages = [];
  if (body.systemPrompt) messages.push({ role: 'system', content: String(body.systemPrompt) });
  const image = provider === 'openrouter' ? parseDataUrl(body.dataUrl) : null; // Groq (Llama 3.3) non accetta immagini
  messages.push({ role: 'user', content: image ? [{ type: 'text', text: String(body.prompt) }, { type: 'image_url', image_url: { url: body.dataUrl } }] : String(body.prompt) });
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + key }, body: JSON.stringify({ model, messages, temperature: 0.7, max_tokens: 4096 }) });
  const data = await res.json();
  if (!res.ok) throw new Error((data.error && data.error.message) || (provider + ' HTTP ' + res.status));
  return { answer: data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content || '' };
}
