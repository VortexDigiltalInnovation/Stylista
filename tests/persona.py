"""Studio capelli per profilo: donna senza tagli maschili, uomo con tagli maschili + barba e baffi.
Uso: python3 tests/persona.py"""
import os, threading, functools, http.server
from playwright.sync_api import sync_playwright
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=root))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = 'http://127.0.0.1:%d/index.html' % srv.server_port
fails = []
def check(name, cond, extra=''):
    print(('OK  ' if cond else 'NO  ') + name + (' -> ' + str(extra) if not cond and extra != '' else ''))
    if not cond: fails.append(name)
MALE = {'Sfumato basso', 'Undercut', 'Pompadour', 'Barba corta', 'Pizzetto', 'Baffi a manubrio', 'Taper fade', 'Man bun'}
def open_hair(g, persona):
    g.add_init_script("localStorage.setItem('stylista_persona','%s');localStorage.setItem('stylista_persona_locked','1');localStorage.setItem('stylista_user_name_v1','Test');localStorage.setItem('stylista_onboarding_done','1');localStorage.setItem('stylista_onboarding_v2','1')" % persona)
    g.goto(URL + '#panel-makeup'); g.wait_for_selector('#mkCatbar .mk-cat', state='attached')
    g.evaluate("document.querySelectorAll('.onb2').forEach(e=>e.remove())")
    g.evaluate("document.querySelector('#mkCatbar .mk-cat[data-cat=hair]').click()")
    g.wait_for_selector('#mkControls .mk-hair-presets', state='attached')
def tabs(g): return g.evaluate("[...document.querySelectorAll('#mkControls .mk-hair-tabs .mk-pill')].map(b=>b.textContent)")
def names(g): return g.evaluate("[...document.querySelectorAll('#mkControls .mk-hair-presets .mk-look b')].map(b=>b.textContent)")
def click_tab(g, label):
    g.evaluate("(l)=>[...document.querySelectorAll('#mkControls .mk-hair-tabs .mk-pill')].find(b=>b.textContent===l).click()", label)
with sync_playwright() as p:
    b = p.chromium.launch()
    # ---- DONNA ----
    c = b.new_context(viewport={'width': 390, 'height': 844}, service_workers='block'); g = c.new_page(); errs = []
    g.on('pageerror', lambda e: errs.append(str(e)))
    open_hair(g, 'donna')
    check('donna: nessun selettore Femminile/Maschile', g.locator('#mkControls .mk-hair-gender').count() == 0)
    t = tabs(g); check('donna: nessuna scheda Uomo / Barba', 'Uomo' not in t and 'Barba e baffi' not in t and len(t) == 6, t)
    seen = set()
    for lab in t:
        click_tab(g, lab); seen |= set(names(g))
    check('donna: nessun taglio maschile in nessuna scheda', not (seen & MALE), seen & MALE)
    check('donna: capelli lunghi presenti', 'Lunghi lisci' in seen and 'Bob classico' in seen)
    check('donna: nessuna scheda Barba nemmeno forzando lo stato', g.evaluate("(()=>{const S=window.StylistaMakeupStudio.state; S.hair.gender='m'; S.hair.tab='barba'; document.querySelector('#mkCatbar .mk-cat[data-cat=hair]').click(); return [...document.querySelectorAll('#mkControls .mk-hair-tabs .mk-pill')].map(b=>b.textContent).includes('Barba e baffi')})()") is False)
    c.close()
    # ---- UOMO ----
    c = b.new_context(viewport={'width': 390, 'height': 844}, service_workers='block'); g = c.new_page()
    g.on('pageerror', lambda e: errs.append(str(e)))
    open_hair(g, 'uomo')
    check('uomo: lo studio resta aperto (nessun rimando a Capi)', g.evaluate("document.getElementById('panel-makeup').classList.contains('active')"))
    check('uomo: barra con la sola voce «Capelli e barba»', g.evaluate("[...document.querySelectorAll('#mkCatbar .mk-cat')].map(b=>b.textContent.trim())") == ['Capelli e barba'])
    check('uomo: nessun selettore Femminile/Maschile', g.locator('#mkControls .mk-hair-gender').count() == 0)
    check('uomo: schede Uomo + Barba e baffi', tabs(g) == ['Uomo', 'Barba e baffi'], tabs(g))
    n = names(g); check('uomo: tagli maschili (25 + 12 nuovi)', len(n) == 37 and 'Sfumato basso' in n and 'Taper fade' in n and 'Lunghi lisci' not in n, len(n))
    click_tab(g, 'Barba e baffi'); n = names(g)
    check('uomo: barba e baffi (17 stili)', len(n) == 17 and 'Barba corta' in n and 'Baffi a manubrio' in n and 'Pizzetto' in n, n)
    check('uomo: schede barba con miniatura', g.evaluate("document.querySelectorAll('#mkControls .mk-hair-presets .hc-th svg').length") == 17)
    check('uomo: consulente trucco nascosto', not g.evaluate("(()=>{const e=document.querySelector('.makeup-adviser');return e&&getComputedStyle(e).display!=='none'})()"))
    check('uomo: interruttore Prova mostra «Capelli e barba»', g.evaluate("(()=>{const a=document.querySelector('#panel-makeup .prova-switch [data-route=makeup] .only-m');return !!a&&getComputedStyle(a).display!=='none'})()"))
    txt = g.evaluate("(()=>{const p=document.getElementById('panel-makeup');return [...p.querySelectorAll('*')].filter(e=>e.children.length===0&&e.offsetParent!==null).map(e=>e.textContent.trim()).filter(Boolean).join(' | ')})()")
    check('uomo: nessun testo su trucco/rossetto/ombretto nello Studio', not __import__('re').search(r'trucc|rossett|ombrett|mascara|blush', txt, __import__('re').I), txt[:200])
    # scelta taglio + barba insieme
    g.evaluate("[...document.querySelectorAll('#mkControls .mk-hair-presets .mk-look')].find(b=>b.textContent.startsWith('Barba corta')).click()")
    click_tab(g, 'Uomo'); g.evaluate("[...document.querySelectorAll('#mkControls .mk-hair-presets .mk-look')].find(b=>b.textContent.startsWith('Sfumato basso')).click()")
    st = g.evaluate("(()=>{const h=window.StylistaMakeupStudio.state.hair;return [h.selectedId,h.beardId]})()")
    check('uomo: taglio e barba selezionabili insieme', st == ['u2', 'b3'], st)
    # cambio profilo dal vivo: uomo -> donna
    g.evaluate("localStorage.setItem('stylista_persona','donna'); document.body.dataset.persona='donna'; window.dispatchEvent(new Event('stylista:persona'))")
    g.wait_for_timeout(300)
    check('cambio profilo: la barra torna completa', g.evaluate("document.querySelectorAll('#mkCatbar .mk-cat').length") == 8)
    g.evaluate("document.querySelector('#mkCatbar .mk-cat[data-cat=hair]').click()"); g.wait_for_timeout(200)
    check('cambio profilo: niente tagli maschili né barba', 'Uomo' not in tabs(g) and 'Barba e baffi' not in tabs(g) and not (set(names(g)) & MALE), tabs(g))
    check('cambio profilo: selezioni maschili azzerate', g.evaluate("(()=>{const h=window.StylistaMakeupStudio.state.hair;return [h.selectedId||null,h.beardId||null]})()") == [None, None])
    check('nessun errore JS', not errs, errs)
    b.close()
print('\nTUTTO OK' if not fails else '\nFALLITI: ' + ', '.join(fails))
raise SystemExit(1 if fails else 0)
