/* Stylista · percorso di avvio
   1) sesso (scelta definitiva) → 2) foto a figura intera (silhouette) → 3) foto del volto (colori, trucco, occhiali)
   → 4) guardaroba iniziale specifico per la scelta. Le foto sono facoltative; tutto resta sul dispositivo. */
(function () {
  'use strict';
  window.__stylistaOnb = true;
  var KEY = 'stylista_onboarding_v2';
  var api = new Proxy({}, { get: function (_, k) { return (window.StylistaAPI || {})[k]; } });
  var $ = function (h) { var d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstChild; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  /* ---------- Illustrazioni dei capi (SVG, nessuna immagine esterna) ---------- */
  var COLORS = {
    'bianco': '#f4f2ee', 'nero': '#25221f', 'grigio': '#9a9da2', 'grigio scuro': '#55585d', 'blu navy': '#233459', 'azzurro': '#a9c7e6',
    'jeans blu scuro': '#2f4570', 'beige': '#d9c6a3', 'cammello': '#b98a55', 'marrone': '#6d4a32', 'rosa cipria': '#e4bcbc', 'verde oliva': '#66693f', 'bordeaux': '#6b1f2f'
  };
  function shade(hex, k) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; var f = function (v) { return Math.max(0, Math.min(255, Math.round(v * k))); }; return '#' + [f(r), f(g), f(b)].map(function (v) { return ('0' + v.toString(16)).slice(-2); }).join(''); }
  var P = {
    tee: 'M60 40 L88 30 Q100 46 112 30 L140 40 L172 78 L148 96 L138 84 L138 205 L62 205 L62 84 L52 96 L28 78 Z',
    long: 'M60 40 L88 30 Q100 46 112 30 L140 40 L182 176 L158 184 L138 98 L138 205 L62 205 L62 98 L42 184 L18 176 Z',
    pants: 'M64 22 H136 L148 222 H108 L100 84 L92 222 H52 Z',
    shorts: 'M64 22 H136 L150 120 H106 L100 70 L94 120 H50 Z',
    skirt: 'M68 30 H132 L160 205 H40 Z',
    dress: 'M82 20 L92 20 Q100 38 108 20 L118 20 L128 72 L120 88 L164 218 H36 L80 88 L72 72 Z',
    coat: 'M58 30 L88 24 Q100 40 112 24 L142 30 L184 190 L160 198 L142 104 L146 232 H54 L58 104 L40 198 L16 190 Z',
    sneaker: 'M24 150 Q24 118 58 116 L92 130 Q118 142 152 142 Q178 144 180 162 L180 176 H24 Z',
    loafer: 'M24 158 Q26 128 62 126 L96 140 Q130 146 164 150 Q182 154 182 168 L182 178 H24 Z',
    boot: 'M64 36 H112 L112 118 Q152 124 176 150 V182 H58 Z',
    heel: 'M30 70 L64 70 L70 118 Q120 130 176 168 L176 176 L48 176 L40 170 Z',
    flat: 'M26 150 Q60 128 100 146 Q150 158 176 160 Q182 176 168 178 L34 178 Q20 172 26 150 Z',
    bag: 'M46 98 H154 L166 210 H34 Z',
    scarf: 'M60 30 H110 Q126 30 126 46 V196 L104 212 L82 196 L60 212 Z',
    belt: 'M16 104 H184 V132 H16 Z'
  };
  function garmentSvg(kind, color) {
    var c = COLORS[color] || '#9a9da2', d = shade(c, .72), l = shade(c, 1.12), body = '', st = 'stroke="' + d + '" stroke-width="2.4" stroke-linejoin="round"';
    var path = function (k, extra) { return '<path d="' + P[k] + '" fill="' + c + '" ' + st + (extra || '') + '/>'; };
    var line = function (dd, w) { return '<path d="' + dd + '" fill="none" stroke="' + d + '" stroke-width="' + (w || 2) + '" stroke-linecap="round"/>'; };
    switch (kind) {
      case 'tee': body = path('tee') + line('M88 31 Q100 52 112 31', 3); break;
      case 'long': body = path('long') + line('M88 31 Q100 52 112 31', 3); break;
      case 'polo': body = path('tee') + '<path d="M88 31 L100 56 L112 31 L124 40 L100 70 L76 40 Z" fill="' + l + '" ' + st + '/>' + line('M100 56 V100', 2) + '<circle cx="100" cy="76" r="2" fill="' + d + '"/><circle cx="100" cy="90" r="2" fill="' + d + '"/>'; break;
      case 'shirt': body = path('long') + '<path d="M86 29 L100 58 L114 29 L128 38 L100 76 L72 38 Z" fill="' + l + '" ' + st + '/>' + line('M100 58 V204', 2) + [96, 120, 144, 168, 190].map(function (y) { return '<circle cx="100" cy="' + y + '" r="2" fill="' + d + '"/>'; }).join(''); break;
      case 'sweater': body = path('long') + line('M88 31 Q100 50 112 31', 4) + line('M62 196 H138', 5) + line('M20 172 L42 180', 5) + line('M180 172 L158 180', 5); break;
      case 'cardigan': body = path('long') + line('M100 40 V205', 2.4) + [70, 100, 130, 160, 190].map(function (y) { return '<circle cx="104" cy="' + y + '" r="3" fill="' + d + '"/>'; }).join('') + line('M62 198 H138', 4); break;
      case 'blazer': body = path('coat').replace('Z', 'Z') + '<path d="M88 26 L100 120 L112 26 L128 34 L112 128 L100 120 L88 128 L72 34 Z" fill="' + l + '" ' + st + '/>' + line('M100 120 V232', 2) + line('M70 170 H92', 2.4) + line('M108 170 H130', 2.4); break;
      case 'jacket': body = path('long') + line('M100 40 V205', 2.6) + '<path d="M88 31 L100 52 L112 31 L124 40 L100 62 L76 40 Z" fill="' + l + '" ' + st + '/>' + line('M70 150 H94', 2.4) + line('M106 150 H130', 2.4); break;
      case 'coat': body = path('coat') + '<path d="M88 26 L100 110 L112 26 L128 34 L108 140 L100 110 L92 140 L72 34 Z" fill="' + l + '" ' + st + '/>' + line('M100 110 V232', 2) + [150, 180, 210].map(function (y) { return '<circle cx="104" cy="' + y + '" r="3" fill="' + d + '"/>'; }).join(''); break;
      case 'jeans': body = path('pants') + line('M66 38 H134', 2.4) + line('M74 40 Q82 62 96 62', 1.8) + line('M126 40 Q118 62 104 62', 1.8) + line('M100 62 V84', 1.8); break;
      case 'trousers': body = path('pants') + line('M64 36 H136', 2.4) + line('M100 36 V84', 1.8) + line('M80 36 L78 150', 1.4) + line('M120 36 L122 150', 1.4); break;
      case 'shorts': body = path('shorts') + line('M64 36 H136', 2.4); break;
      case 'skirt': body = path('skirt') + line('M68 44 H132', 3) + line('M84 44 L70 200', 1.2) + line('M100 44 V205', 1.2) + line('M116 44 L130 200', 1.2); break;
      case 'dress': body = path('dress') + line('M92 22 Q100 40 108 22', 2.4) + line('M76 90 H124', 3); break;
      case 'sneaker': body = path('sneaker') + '<path d="M24 164 H180 V176 H24 Z" fill="' + shade(c, 1.35) + '" ' + st + '/>' + line('M70 120 L98 134', 2) + line('M82 126 L106 138', 2) + line('M96 132 L116 142', 2); break;
      case 'loafer': body = path('loafer') + '<path d="M24 170 H182 V178 H24 Z" fill="' + shade(c, .6) + '" ' + st + '/>' + line('M70 134 Q96 148 124 148', 2); break;
      case 'boot': body = path('boot') + '<path d="M58 172 H176 V184 H58 Z" fill="' + shade(c, .6) + '" ' + st + '/>' + line('M64 64 H112', 2) + line('M64 80 H112', 2); break;
      case 'heel': body = path('heel') + line('M48 176 H176', 3); break;
      case 'flat': body = path('flat'); break;
      case 'bag': body = '<path d="M70 98 Q70 40 100 40 Q130 40 130 98" fill="none" stroke="' + d + '" stroke-width="6" stroke-linecap="round"/>' + path('bag') + line('M46 130 H154', 2) + '<rect x="92" y="122" width="16" height="16" rx="3" fill="' + l + '" ' + st + '/>'; break;
      case 'scarf': body = path('scarf') + [60, 100, 140].map(function (y) { return line('M60 ' + y + ' H126', 2); }).join(''); break;
      case 'belt': body = path('belt') + '<rect x="84" y="98" width="32" height="40" rx="4" fill="none" stroke="' + shade('#b9a36a', .8) + '" stroke-width="5"/>'; break;
      default: body = path('tee');
    }
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240" width="400" height="480"><ellipse cx="100" cy="228" rx="64" ry="6" fill="rgba(0,0,0,.10)"/>' + body + '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  /* ---------- Guardaroba iniziale ---------- */
  var STARTER = {
    donna: [
      ['T-shirt girocollo', 'tee', 'bianco', 'T-shirt bianca'], ['T-shirt manica lunga (longsleeve)', 'long', 'nero', 'Maglia a manica lunga nera'],
      ['Camicia classica formale (popeline, twill)', 'shirt', 'bianco', 'Camicia bianca'], ['Blusa morbida', 'shirt', 'rosa cipria', 'Blusa rosa cipria'],
      ['Maglione girocollo', 'sweater', 'beige', 'Maglione beige'], ['Cardigan con bottoni', 'cardigan', 'grigio', 'Cardigan grigio'],
      ['Jeans slim', 'jeans', 'jeans blu scuro', 'Jeans slim blu scuro'], ['Pantalone sartoriale / elegante (con o senza pinces)', 'trousers', 'nero', 'Pantalone nero elegante'],
      ['Chino', 'trousers', 'beige', 'Chino beige'], ['Gonna midi', 'skirt', 'nero', 'Gonna midi nera'],
      ['Tubino', 'dress', 'nero', 'Tubino nero'], ['Abito casual', 'dress', 'blu navy', 'Abito blu navy'],
      ['Blazer (strutturato o destrutturato)', 'blazer', 'nero', 'Blazer nero'], ['Trench', 'coat', 'beige', 'Trench beige'],
      ['Cappotto monopetto o doppiopetto', 'coat', 'cammello', 'Cappotto cammello'], ['Giubbotto in pelle (chiodo, racer)', 'jacket', 'nero', 'Giubbotto in pelle nero'],
      ['Sneakers basse', 'sneaker', 'bianco', 'Sneakers bianche'], ['Décolleté', 'heel', 'nero', 'Décolleté nere'],
      ['Ballerine', 'flat', 'beige', 'Ballerine beige'], ['Chelsea boots', 'boot', 'nero', 'Stivaletti Chelsea neri'],
      ['Borsa a tracolla', 'bag', 'cammello', 'Borsa a tracolla'], ['Sciarpa', 'scarf', 'grigio', 'Sciarpa grigia']
    ],
    uomo: [
      ['T-shirt girocollo', 'tee', 'bianco', 'T-shirt bianca'], ['T-shirt girocollo', 'tee', 'nero', 'T-shirt nera'],
      ['Polo a manica corta o lunga', 'polo', 'blu navy', 'Polo blu navy'], ['Camicia Oxford (button-down)', 'shirt', 'azzurro', 'Camicia Oxford azzurra'],
      ['Camicia classica formale (popeline, twill)', 'shirt', 'bianco', 'Camicia bianca'], ['Maglione girocollo', 'sweater', 'grigio', 'Maglione grigio'],
      ['Felpa girocollo (crewneck)', 'sweater', 'grigio scuro', 'Felpa grigio scuro'], ['Jeans slim', 'jeans', 'jeans blu scuro', 'Jeans slim blu scuro'],
      ['Chino', 'trousers', 'beige', 'Chino beige'], ['Pantalone sartoriale / elegante (con o senza pinces)', 'trousers', 'grigio', 'Pantalone grigio elegante'],
      ['Blazer (strutturato o destrutturato)', 'blazer', 'blu navy', 'Blazer blu navy'], ['Bomber', 'jacket', 'verde oliva', 'Bomber verde oliva'],
      ['Cappotto monopetto o doppiopetto', 'coat', 'grigio scuro', 'Cappotto grigio scuro'], ['Piumino (leggero / packable o pesante)', 'jacket', 'nero', 'Piumino nero'],
      ['Sneakers basse', 'sneaker', 'bianco', 'Sneakers bianche'], ['Stringate (Oxford, Derby)', 'loafer', 'marrone', 'Stringate marroni'],
      ['Chelsea boots', 'boot', 'nero', 'Stivaletti Chelsea neri'], ['Cintura classica in pelle', 'belt', 'marrone', 'Cintura in pelle marrone'],
      ['Sciarpa', 'scarf', 'grigio', 'Sciarpa grigia']
    ]
  };
  // L'app accetta come immagini solo JPEG/PNG/WebP in base64: disegno l'SVG su canvas e lo salvo in PNG
  function garmentPng(kind, color) {
    return new Promise(function (res) {
      var i = new Image();
      i.onload = function () { var c = document.createElement('canvas'); c.width = 400; c.height = 480; c.getContext('2d').drawImage(i, 0, 0, 400, 480); res(c.toDataURL('image/png')); };
      i.onerror = function () { res(''); }; i.src = garmentSvg(kind, color);
    });
  }
  async function starterList(p) {
    var out = [], rows = STARTER[p] || STARTER.donna;
    for (var k = 0; k < rows.length; k++) { var r = rows[k], img = await garmentPng(r[1], r[2]); if (img) out.push({ sub_category: r[0], color: r[2], name: r[3], image: img }); }
    return out;
  }

  /* ---------- Analisi foto ---------- */
  async function fileToCanvas(file, max) {
    var bmp = null;
    try { bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch (e1) {
      try { bmp = await createImageBitmap(file); } catch (e2) { bmp = null; }
    }
    if (bmp) {
      var k = Math.min(1, max / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(bmp.width * k)); c.height = Math.max(1, Math.round(bmp.height * k));
      c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
      if (bmp.close) try { bmp.close(); } catch (e) { }
      return c;
    }
    return new Promise(function (res, rej) {
      var url = URL.createObjectURL(file), i = new Image();
      i.onload = function () {
        var k2 = Math.min(1, max / Math.max(i.naturalWidth, i.naturalHeight)), c2 = document.createElement('canvas');
        c2.width = Math.max(1, Math.round(i.naturalWidth * k2)); c2.height = Math.max(1, Math.round(i.naturalHeight * k2));
        c2.getContext('2d').drawImage(i, 0, 0, c2.width, c2.height); URL.revokeObjectURL(url); res(c2);
      };
      i.onerror = function () { URL.revokeObjectURL(url); rej(new Error('Foto non leggibile')); }; i.src = url;
    });
  }
  var S = { persona: '', body: null, face: null, faceUrl: null, steps: [], i: 0, fromProfile: false };

  /* ---------- Interfaccia ---------- */
  var overlay = null;
  function shell() {
    if (overlay) return overlay;
    overlay = document.createElement('div'); overlay.className = 'onb2'; overlay.setAttribute('role', 'dialog'); overlay.setAttribute('aria-modal', 'true');
    document.body.appendChild(overlay); document.documentElement.classList.add('onb2-open'); return overlay;
  }
  function close() { if (overlay) { overlay.remove(); overlay = null; } document.documentElement.classList.remove('onb2-open'); try { localStorage.setItem(KEY, '1'); localStorage.setItem('stylista_onboarding_done', '1'); } catch (e) { } }
  function frame(stepLabel, title, body, actions) {
    var o = shell(), dots = S.steps.map(function (_, k) { return '<i class="' + (k === S.i ? 'on' : k < S.i ? 'done' : '') + '"></i>'; }).join('');
    o.innerHTML = '<div class="onb2-card"><div class="onb2-dots" aria-hidden="true">' + dots + '</div><p class="onb2-kicker">' + esc(stepLabel) + '</p><h2>' + title + '</h2><div class="onb2-body">' + body + '</div><div class="onb2-actions">' + actions + '</div></div>';
    return o;
  }
  var next = function () { S.i++; run(); };

  function stepSex() {
    var icon = function (n) { return window.stylistaIcon ? window.stylistaIcon(n, 34) : ''; };
    var o = frame('Passo 1', 'Per chi è Stylista?', '<p>Adatto consigli, capi di base e strumenti alla tua scelta.</p>' +
      '<div class="onb2-sex"><button type="button" data-p="donna"><span>' + icon('woman') + '</span>Donna</button><button type="button" data-p="uomo"><span>' + icon('man') + '</span>Uomo</button></div>' +
      '<p class="onb2-note">È una scelta definitiva: potrai cambiarla solo cancellando tutti i dati dell’app.</p>', '');
    o.querySelectorAll('[data-p]').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = b.dataset.p, lab = p === 'donna' ? 'Donna' : 'Uomo';
        var o2 = frame('Conferma', 'Confermi «' + lab + '»?', '<p>Dopo la conferma non potrai più cambiare questa scelta.</p>',
          '<button type="button" class="primary" id="onbOk">Sì, conferma</button><button type="button" class="secondary" id="onbNo">Indietro</button>');
        o2.querySelector('#onbNo').addEventListener('click', stepSex);
        o2.querySelector('#onbOk').addEventListener('click', function () {
          S.persona = p; var pe = window.StylistaPersona; if (pe) { pe.set(p); pe.lock(); } else { try { localStorage.setItem('stylista_persona', p); localStorage.setItem('stylista_persona_locked', '1'); } catch (e) { } document.body.dataset.persona = p; }
          next();
        });
      });
    });
  }

  function photoStep(kind) {
    var isBody = kind === 'body', man = S.persona === 'uomo';
    var title = isBody ? 'Foto a figura intera' : 'Foto del volto';
    var tips = isBody
      ? '<p>Serve per capire la tua <b>silhouette</b> e consigliarti tagli e vestibilità.</p><ul><li>In piedi, di fronte, dalla testa ai piedi</li><li>Buona luce, sfondo semplice</li><li>Abiti aderenti, braccia leggermente staccate dal corpo</li></ul>'
      : '<p>Serve per i <b>colori</b> che ti valorizzano, ' + (man ? 'il taglio dei capelli e gli occhiali.' : 'i trucchi, il taglio dei capelli e gli occhiali.') + '</p><ul><li>Selfie frontale, viso intero e ben illuminato</li><li>Capelli lontani dal viso, niente filtri</li></ul>';
    var o = frame(isBody ? 'Passo 2' : 'Passo 3', title, tips + '<p class="onb2-note">Resta tutto sul tuo dispositivo: nulla viene inviato.</p><p class="onb2-status" id="onbSt" role="status" aria-live="polite"></p>',
      '<label class="primary onb2-file">Scatta o carica una foto<input type="file" accept="image/*" id="onbFile" hidden></label><button type="button" class="secondary" id="onbSkip">Salta per ora</button>');
    var st = o.querySelector('#onbSt'), setSt = function (t, bad) { st.textContent = t; st.className = 'onb2-status' + (bad ? ' bad' : ''); };
    o.querySelector('#onbSkip').addEventListener('click', next);
    o.querySelector('#onbFile').addEventListener('change', async function (e) {
      var f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return;
      var E = window.StylistaMakeupEngine; o.querySelectorAll('button,label').forEach(function (b) { b.style.pointerEvents = 'none'; b.style.opacity = '.5'; });
      try {
        setSt('Analizzo la foto…'); var cv = await fileToCanvas(f, 1100), msg = function (m) { setSt(m || 'Analizzo la foto…'); };
        if (!E) throw new Error('Motore di analisi non caricato. Ricarica la pagina e riprova');
        if (isBody) {
          if (!E.detectPose || !E.analyzeBody) throw new Error('Analisi del corpo non disponibile');
          var pd = null, ba = null, tries = [cv];
          // foto schiarita e versione più piccola: su telefono la posa fallisce spesso con immagini scure o troppo grandi
          try {
            var bright = document.createElement('canvas'); bright.width = cv.width; bright.height = cv.height;
            var bx = bright.getContext('2d'); bx.filter = 'brightness(1.2) contrast(1.1)'; bx.drawImage(cv, 0, 0); tries.push(bright);
          } catch (eB) { }
          if (Math.max(cv.width, cv.height) > 720) {
            var k = 720 / Math.max(cv.width, cv.height), small = document.createElement('canvas');
            small.width = Math.round(cv.width * k); small.height = Math.round(cv.height * k);
            small.getContext('2d').drawImage(cv, 0, 0, small.width, small.height); tries.push(small);
          }
          for (var ti = 0; ti < tries.length && !ba; ti++) {
            try {
              msg(ti === 0 ? 'Riconosco la figura…' : 'Riprovo con un’altra esposizione…');
              pd = await E.detectPose(tries[ti], msg);
              if (pd && pd.landmarks) ba = E.analyzeBody(pd.landmarks, tries[ti].width, tries[ti].height);
            } catch (eT) { console.warn('Pose tentativo', ti, eT); }
          }
          if (!ba || !ba.body_shape) throw new Error('Non vedo tutta la figura: foto frontale a corpo intero, buona luce, braccia leggermente staccate');
          S.body = ba; done('Silhouette riconosciuta: ' + String(ba.body_shape).replace(/_/g, ' ') + '.');
        } else {
          if (!E.detect || !E.analyze) throw new Error('Analisi del volto non disponibile');
          var det = null, lastFaceErr = null;
          try { det = await E.detect(cv, msg); } catch (eF) { lastFaceErr = eF; }
          if (!det || !det.landmarks || det.landmarks.length < 468) {
            try {
              msg('Riprovo sul volto…');
              var fb = document.createElement('canvas'); fb.width = cv.width; fb.height = cv.height;
              var fx = fb.getContext('2d'); fx.filter = 'brightness(1.25) contrast(1.15)'; fx.drawImage(cv, 0, 0);
              det = await E.detect(fb, msg);
            } catch (eF2) { lastFaceErr = eF2; }
          }
          if (!det || !det.landmarks || det.landmarks.length < 468) {
            throw new Error((lastFaceErr && lastFaceErr.message) ? lastFaceErr.message : 'Non vedo un volto: selfie frontale, viso intero e ben illuminato');
          }
          var pts = E.toPixels(det.landmarks, cv.width, cv.height), fa = E.analyze(cv, pts);
          S.face = fa; var big = await fileToCanvas(f, 1280); S.faceUrl = big.toDataURL('image/jpeg', .9);
          done('Viso riconosciuto' + (fa && fa.shape ? ' · forma ' + fa.shape : '') + (fa && fa.season ? ' · stagione ' + fa.season : '') + '.');
        }
      } catch (err) {
        o.querySelectorAll('button,label').forEach(function (b) { b.style.pointerEvents = ''; b.style.opacity = ''; });
        setSt((err && err.message ? err.message : 'Non riesco ad analizzare la foto') + '. Riprova con un’altra foto o salta.', true);
      }
      function done(text) {
        o.querySelector('.onb2-actions').innerHTML = '<button type="button" class="primary" id="onbGo">Continua</button>';
        setSt(text); o.querySelector('#onbGo').addEventListener('click', next);
      }
    });
  }

  async function finish() {
    var o = frame('Ultimo passo', 'Il tuo guardaroba di base', '<p class="onb2-status" id="onbSt" role="status" aria-live="polite">Preparo il profilo…</p>', '');
    var st = o.querySelector('#onbSt'), E = window.StylistaMakeupEngine, st0 = api.state;
    try {
      if ((S.face || S.body) && E && E.buildLocalProfile && st0) {
        var lp = E.buildLocalProfile(S.face || null, { body_shape: (S.body && S.body.body_shape) || 'non_definita', body: S.body || null, fit_preference: 'regular' });
        if (lp) { lp.gender = S.persona || window.StylistaPersona && window.StylistaPersona.get() || ''; st0.profile = lp; try { localStorage.setItem(api.LS_KEYS.PROFILE, JSON.stringify(lp)); } catch (e) { } try { api.renderProfile(); } catch (e) { } }
      }
      if (S.faceUrl && api.saveImageToIDB) { try { await api.saveImageToIDB('profile_face', S.faceUrl); window.dispatchEvent(new Event('stylista:profile-face')); } catch (e) { } }
    } catch (e) { console.warn('Profilo iniziale non salvato', e); }
    var persona = S.persona || (window.StylistaPersona && window.StylistaPersona.get()) || 'donna', has = st0 && st0.wardrobe && st0.wardrobe.length, list = await starterList(persona);
    if (has) {
      o.querySelector('.onb2-body').innerHTML = '<p>Hai già dei capi nell’armadio. Vuoi aggiungere anche i <b>' + list.length + ' capi di base</b> (' + (persona === 'uomo' ? 'uomo' : 'donna') + ')?</p>';
      o.querySelector('.onb2-actions').innerHTML = '<button type="button" class="primary" id="onbAdd">Aggiungi i capi di base</button><button type="button" class="secondary" id="onbEnd">No, grazie</button>';
      o.querySelector('#onbEnd').addEventListener('click', close);
      o.querySelector('#onbAdd').addEventListener('click', async function () { await seed(list, persona); });
    } else { await seed(list, persona); }
    async function seed(l, per) {
      var body = o.querySelector('.onb2-body'); body.innerHTML = '<p class="onb2-status">Aggiungo ' + l.length + ' capi di base…</p>'; o.querySelector('.onb2-actions').innerHTML = '';
      var n = 0; try { n = await api.addStarterItems(l); } catch (e) { console.warn(e); }
      body.innerHTML = '<p>Ho aggiunto <b>' + n + ' capi di base ' + (per === 'uomo' ? 'da uomo' : 'da donna') + '</b>: li trovi nell’Armadio, con le loro illustrazioni. Puoi sostituirli con le foto dei tuoi capi o eliminarli quando vuoi.</p>' + (S.body || S.face ? '<p>Profilo creato dalle tue foto.</p>' : '<p class="onb2-note">Puoi analizzare le foto più tardi dal Profilo.</p>');
      o.querySelector('.onb2-actions').innerHTML = '<button type="button" class="primary" id="onbEnd2">Inizia</button>'; o.querySelector('#onbEnd2').addEventListener('click', close);
    }
  }

  function run() {
    var s = S.steps[S.i];
    if (s === 'sex') stepSex(); else if (s === 'body') photoStep('body'); else if (s === 'face') photoStep('face'); else finish();
  }
  function start(opts) {
    opts = opts || {}; var per = window.StylistaPersona ? window.StylistaPersona.get() : (function () { try { return localStorage.getItem('stylista_persona') || ''; } catch (e) { return ''; } })();
    S = { persona: per, body: null, face: null, faceUrl: null, steps: per ? ['body', 'face', 'end'] : ['sex', 'body', 'face', 'end'], i: 0, fromProfile: !!opts.fromProfile };
    run();
  }
  window.StylistaOnboarding = { open: start, starterList: starterList, garmentSvg: garmentSvg };

  /* Primo avvio: solo se non c'è ancora una scelta */
  function maybeStart() {
    var done = false; try { done = localStorage.getItem(KEY) === '1' || !!localStorage.getItem('stylista_persona') || localStorage.getItem('stylista_onboarding_done') === '1'; } catch (e) { }
    if (!done) start();
  }
  /* Pulsante nel Profilo per rifare le foto e aggiungere i capi di base */
  function addProfileButton() {
    var host = document.getElementById('personaHost'); if (!host || document.getElementById('onbRedo')) return;
    var b = document.createElement('button'); b.type = 'button'; b.id = 'onbRedo'; b.className = 'secondary'; b.textContent = 'Rifai l’avvio guidato (foto e capi di base)';
    b.style.marginTop = '.6rem'; b.addEventListener('click', function () { start({ fromProfile: true }); }); host.appendChild(b);
  }
  setTimeout(function () { maybeStart(); addProfileButton(); }, 0);
  window.addEventListener('load', addProfileButton);
})();
