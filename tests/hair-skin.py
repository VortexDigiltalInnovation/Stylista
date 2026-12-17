"""Tinta capelli scura: la correzione locale non deve toccare la pelle che la maschera scambia per capello (fronte, collo, spalle).
Scena sintetica: capelli castani, viso e collo/spalle color pelle, maschera che sconfina su fronte e sulla spalla sinistra.
Uso: python3 tests/hair-skin.py   (serve: pip install playwright && playwright install chromium)"""
import os, threading, functools, http.server
from playwright.sync_api import sync_playwright
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=root))
threading.Thread(target=srv.serve_forever, daemon=True).start()
JS = """async (useGuard) => {
  const W = 400, H = 420, SK = '#c99a82', HAIR = '#3a2a22';
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
  x.fillStyle = HAIR; x.beginPath(); x.ellipse(200, 190, 125, 150, 0, 0, 7); x.fill();              // capelli
  x.fillStyle = SK; x.beginPath(); x.ellipse(200, 205, 78, 108, 0, 0, 7); x.fill();                  // viso
  x.fillRect(60, 340, 280, 80);                                                                      // spalle e petto
  x.fillStyle = HAIR; x.fillRect(110, 110, 180, 60); x.fillStyle = SK; x.beginPath(); x.ellipse(200, 205, 78, 108, 0, 0, 7); x.fill(); // frangia dietro il viso
  const m = document.createElement('canvas'); m.width = W; m.height = H; const mx = m.getContext('2d');
  mx.fillStyle = '#fff'; mx.beginPath(); mx.ellipse(200, 190, 125, 150, 0, 0, 7); mx.fill();          // maschera = capelli…
  mx.fillRect(150, 112, 100, 70);                                                                    // …che sconfina sulla fronte
  mx.fillRect(60, 340, 140, 80);                                                                     // …e sulla spalla sinistra
  const pts = Array.from({ length: 468 }, () => ({ x: 200, y: 200 }));
  const set = (i, X, Y) => { pts[i] = { x: X, y: Y }; };
  set(234, 122, 205); set(454, 278, 205); set(205, 160, 230); set(425, 240, 230); set(50, 165, 215); set(280, 235, 215);
  set(151, 200, 120); set(152, 200, 313); set(33, 170, 175); set(263, 230, 175); set(10, 200, 100);
  const OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
  OVAL.forEach((idx, n) => { const a = -Math.PI / 2 + n / OVAL.length * Math.PI * 2; set(idx, 200 + 78 * Math.cos(a), 205 + 108 * Math.sin(a)); });
  const px = (X, Y) => Array.from(x.getImageData(X, Y, 1, 1).data.slice(0, 3));
  const before = { forehead: px(190, 135), shoulder: px(100, 380), hair: px(88, 230) };
  const T = [0x6a, 0x30, 0x44]; // «Borgogna» a metà strada tra i capelli naturali e lo swatch
  window.StylistaMakeupStudio._postTint(c, m, W, H, T[0], T[1], T[2], useGuard ? { pts } : null);
  const after = { forehead: px(190, 135), shoulder: px(100, 380), hair: px(88, 230) };
  return { before, after };
}"""
fails = []
def check(name, ok):
    print(('OK  ' if ok else 'NO  ') + name)
    if not ok: fails.append(name)
dist = lambda a, b: sum(abs(p - q) for p, q in zip(a, b))
with sync_playwright() as p:
    b = p.chromium.launch()
    c = b.new_context(viewport={'width': 390, 'height': 844}, service_workers='block')
    c.add_init_script("for (const k of ['stylista_onboarding_v2','stylista_onboarding_done','stylista_tutor_done_v1']) localStorage.setItem(k,'1')")
    c.route(lambda u: not u.startswith('http://127.0.0.1'), lambda r: r.abort())
    g = c.new_page(); errors = []; g.on('pageerror', lambda e: errors.append(str(e)))
    g.goto('http://127.0.0.1:%d/index.html' % srv.server_port); g.wait_for_timeout(2500)
    nog = g.evaluate(JS, False)   # comportamento di prima per le tinte scure
    yes = g.evaluate(JS, True)    # con la protezione della pelle
    print('senza protezione: fronte', nog['before']['forehead'], '->', nog['after']['forehead'], '| spalla', nog['before']['shoulder'], '->', nog['after']['shoulder'])
    print('con protezione  : fronte', yes['before']['forehead'], '->', yes['after']['forehead'], '| spalla', yes['before']['shoulder'], '->', yes['after']['shoulder'])
    check('(riproduzione) senza protezione la pelle viene ridipinta', dist(nog['before']['shoulder'], nog['after']['shoulder']) > 40)
    check('con protezione la fronte resta com\'è', dist(yes['before']['forehead'], yes['after']['forehead']) <= 6)
    check('con protezione la spalla resta com\'è', dist(yes['before']['shoulder'], yes['after']['shoulder']) <= 6)
    check('con protezione i capelli vengono comunque tinti', dist(yes['before']['hair'], yes['after']['hair']) > 12)
    src = open(os.path.join(root, 'js', 'makeup-studio.js'), encoding='utf8').read()
    check('applyHairTint passa sempre la protezione della pelle', 'lightSwatch ? { pts } : null' not in src and 'tr, tg, tb, { pts }); return;' in src)
    check('nessun errore JS', not errors)
    b.close()
print('\nTUTTO OK' if not fails else '\nFALLITI: %d' % len(fails))
