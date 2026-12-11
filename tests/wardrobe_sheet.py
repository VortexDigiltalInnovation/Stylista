"""Regressione del foglio «Aggiungi capi» con l'armadio già pieno.
Uso: python3 tests/wardrobe_sheet.py   (serve: pip install playwright && playwright install chromium)"""
import os, sys, base64, tempfile, threading, functools, http.server
from playwright.sync_api import sync_playwright
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=root))
threading.Thread(target=srv.serve_forever, daemon=True).start()
png = base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==')
tmp = tempfile.mkdtemp(); imgs = []
for i in range(3):
    p = os.path.join(tmp, 'capo%d.png' % i); open(p, 'wb').write(png); imgs.append(p)
fails = []
def check(name, ok):
    print(('OK  ' if ok else 'NO  ') + name)
    if not ok: fails.append(name)
    return ok
vis = "s=>{const e=document.querySelector(s);return !!e&&!!(e.offsetWidth||e.offsetHeight)&&getComputedStyle(e).visibility!=='hidden'}"
with sync_playwright() as p:
    b = p.chromium.launch()
    c = b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, service_workers='block')
    c.add_init_script("for (const k of ['stylista_onboarding_v2','stylista_onboarding_done','stylista_tutor_done_v1','stylista_persona_locked']) localStorage.setItem(k,'1'); localStorage.setItem('stylista_persona','uomo'); localStorage.setItem('wardrobe_mvp_wardrobe_meta', JSON.stringify([{id:'a'},{id:'b'}]))")
    c.route(lambda u: not u.startswith('http://127.0.0.1'), lambda r: r.abort())
    g = c.new_page(); errors = []; g.on('pageerror', lambda e: errors.append(str(e)))
    g.goto('http://127.0.0.1:%d/index.html' % srv.server_port); g.wait_for_timeout(2500)
    g.click('.tabs [data-tab="wardrobe"]'); g.wait_for_timeout(500)
    g.click('#addFab'); g.wait_for_timeout(400)
    check('pannello aperto', g.evaluate("document.getElementById('panel-wardrobe').classList.contains('adding')"))
    for s in ['#addClose', '#addHub .add-tile', '.add-pick button', '#uploadWardrobeBtn', '#addFoot']:
        check('visibile ' + s, g.evaluate(vis, s))
    check('Cataloga attenuato senza foto', g.evaluate("document.getElementById('uploadWardrobeBtn').classList.contains('is-empty')"))
    g.set_input_files('#wardrobePhotosInput', imgs); g.wait_for_timeout(300)
    check('3 miniature', g.evaluate("document.querySelectorAll('#addThumbs img').length") == 3)
    check('Cataloga attivo con foto', not g.evaluate("document.getElementById('uploadWardrobeBtn').classList.contains('is-empty')"))
    sy = g.evaluate("scrollY")
    g.go_back(); g.wait_for_timeout(400)
    check('indietro chiude il pannello', not g.evaluate("document.getElementById('panel-wardrobe').classList.contains('adding')"))
    check('indietro resta sul guardaroba', g.evaluate("document.body.dataset.screen") == 'wardrobe')
    g.click('#addFab'); g.wait_for_timeout(300); g.click('#addClose'); g.wait_for_timeout(400)
    check('Chiudi chiude il pannello', not g.evaluate("document.getElementById('panel-wardrobe').classList.contains('adding')"))
    check('Chiudi non lascia la schermata', g.evaluate("document.body.dataset.screen") == 'wardrobe')
    g.click('#addFab'); g.wait_for_timeout(300)
    box = g.locator('#addBar').bounding_box()
    cdp = c.new_cdp_session(g); x = box['x'] + 30; y = box['y'] + 10
    cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x, 'y': y}]})
    for d in (40, 90, 140): cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': x, 'y': y + d}]})
    cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); g.wait_for_timeout(400)
    check('trascinare giù chiude il pannello', not g.evaluate("document.getElementById('panel-wardrobe').classList.contains('adding')"))
    if len(sys.argv) > 1:
        g.click('#addFab'); g.wait_for_timeout(300); g.set_input_files('#wardrobePhotosInput', imgs); g.wait_for_timeout(300); g.screenshot(path=sys.argv[1])
    check('nessun errore JavaScript', not errors) or print(errors)
    b.close()
print('Esito:', 'tutto ok' if not fails else '%d controlli falliti' % len(fails)); sys.exit(1 if fails else 0)
