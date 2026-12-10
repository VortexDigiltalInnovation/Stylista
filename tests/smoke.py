"""Prova rapida: python3 tests/smoke.py foto_volto.jpg  (serve: pip install playwright && playwright install chromium)"""
import sys, os, threading, functools, http.server
from playwright.sync_api import sync_playwright
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); face = sys.argv[1]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=root))
threading.Thread(target=srv.serve_forever, daemon=True).start()
fails = []
def step(name, fn):
    try:
        ok = fn(); print(('OK  ' if ok is not False else 'NO  ') + name)
        if ok is False: fails.append(name)
    except Exception as e:
        print('NO  ' + name + ' -> ' + str(e)[:600]); fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    c = b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, service_workers='block', accept_downloads=True)
    c.add_init_script("for (const k of ['stylista_onboarding_v2','stylista_onboarding_done','stylista_tutor_done_v1','stylista_persona_locked']) localStorage.setItem(k,'1'); localStorage.setItem('stylista_persona','donna')")
    c.route(lambda u: not u.startswith('http://127.0.0.1'), lambda r: r.abort())
    g = c.new_page(); g.set_default_timeout(12000); errors = []
    g.on('pageerror', lambda e: errors.append(str(e)))
    g.goto('http://127.0.0.1:%d/index.html' % srv.server_port); g.wait_for_timeout(2000)
    px = lambda: g.evaluate("document.getElementById('mkCanvas').toDataURL()")
    for t in ('wardrobe', 'fitting', 'profile', 'home'):
        step('scheda ' + t, lambda: (g.click('.tabs [data-tab="%s"]' % t), g.wait_for_selector('#panel-%s.active' % t))[0] and None)
    step('Prova > Trucco', lambda: (g.click('.tabs [data-tab="fitting"]'), g.click('#panel-fitting [data-route="makeup"]'), g.wait_for_selector('#panel-makeup.active')) and None)
    def load():
        g.set_input_files('#mkFileInput', face); g.wait_for_selector('#mkCanvas', state='visible', timeout=60000); g.wait_for_timeout(6000)
    step('carica foto', load)
    def makeup():
        a = px()
        g.get_by_role('button', name='Occhi', exact=True).last.click()
        g.locator('#mkEditor button:visible', has_text='Matita').first.click()
        g.locator('.mk-liner', has_text='Felina').click(); g.wait_for_timeout(2000)
        return px() != a
    step('applica trucco (matita)', makeup)
    def before():
        g.locator('#mkBeforeBtn').click(); g.wait_for_timeout(800); ok = g.locator('#mkBefore').is_visible()
        g.locator('#mkBeforeBtn').click(); return ok
    step('Prima/Dopo', before)
    def save():
        g.click('#mkSave'); g.wait_for_timeout(2000); g.screenshot(path='/tmp/save.png')
    step('Salva tutto visibile', lambda: (lambda r: r['x'] >= 0 and r['x'] + r['width'] <= 390)(g.locator('#mkSave').bounding_box()))
    step('salva (senza errori)', save)
    step('Indietro', lambda: (g.go_back(), g.wait_for_timeout(1500), g.screenshot(path='/tmp/back.png')) and None)
    step('nessun errore JavaScript', lambda: (print(errors[:4]) if errors else None, not errors)[1])
    b.close()
print('FALLITI:', fails or 'nessuno')
