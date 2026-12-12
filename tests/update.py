"""Aggiornamento PWA: python3 tests/update.py  (versione precedente simulata -> versione attuale)."""
import os, re, sys, time, shutil, tempfile, threading, functools, subprocess, http.server
from playwright.sync_api import sync_playwright
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
tmp = tempfile.mkdtemp(); site = os.path.join(tmp, 'site')
ver = re.search(r'"version":"([\d.]+)"', open(os.path.join(root, 'version.json')).read()).group(1)
a, b_, c_ = ver.split('.'); old = '%s.%s.%d' % (a, b_, int(c_) - 1) if int(c_) else '%s.%d.99' % (a, int(b_) - 1)
stamp = [time.time() - 3600]
def deploy(v):
    shutil.rmtree(site, ignore_errors=True); shutil.copytree(root, site)
    if v != ver: subprocess.run(['node', os.path.join(site, 'tools/set-version.mjs'), v], check=True, capture_output=True)
    for d, _, fs in os.walk(site):  # date nuove: altrimenti il server risponde 304 ai file cambiati
        for f in fs: os.utime(os.path.join(d, f), (stamp[0], stamp[0]))
    stamp[0] += 60
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
deploy(old)
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=site))
threading.Thread(target=srv.serve_forever, daemon=True).start()
url = 'http://127.0.0.1:%d/' % srv.server_port
fails = []
def check(name, ok, extra=''):
    print(('OK  ' if ok else 'NO  ') + name + ('' if ok else ' ' + str(extra)))
    if not ok: fails.append(name)
def js_version(g): return g.evaluate("document.getElementById('updCurrent').textContent")
def caches(g): return g.evaluate("caches.keys()")
with sync_playwright() as p:
    br = p.chromium.launch(); ctx = br.new_context()
    ctx.add_init_script("for (const k of ['stylista_onboarding_v2','stylista_onboarding_done','stylista_tutor_done_v1','stylista_persona_locked']) localStorage.setItem(k,'1'); localStorage.setItem('stylista_persona','donna')")
    ctx.route(lambda u: not u.startswith(url), lambda r: r.abort())
    g = ctx.new_page(); errors = []; g.on('pageerror', lambda e: errors.append(str(e)))
    g.goto(url); g.evaluate("navigator.serviceWorker.ready"); g.reload(); g.wait_for_timeout(1500)
    check('installata la versione precedente', js_version(g) == old, js_version(g))
    g.evaluate("localStorage.setItem('prova_utente','resta')")
    thumb = "fetch('assets/hair/thumb/c1.jpg').then(r=>r.blob()).then(b=>b.size)"
    size0 = g.evaluate(thumb); g.wait_for_timeout(500)
    g.evaluate("caches.open('stylista-vendor-v3').then(c=>c.put('vendor/finto', new Response('x')))")
    deploy(ver)
    with open(os.path.join(site, 'assets/hair/thumb/c1.jpg'), 'ab') as f: f.write(b'0' * 777)
    if os.path.exists(os.path.join(site, 'tools/set-version.mjs')): subprocess.run(['node', os.path.join(site, 'tools/set-version.mjs')], check=True, capture_output=True)
    g.evaluate("navigator.serviceWorker.getRegistration().then(r=>r.update())")
    g.wait_for_function("navigator.serviceWorker.getRegistration().then(r=>!!r.waiting)", timeout=30000)
    check('nuova versione in attesa, pagina non ricaricata da sola', js_version(g) == old)
    g.wait_for_timeout(500)
    check('avviso di aggiornamento pronto', g.evaluate("!document.getElementById('pwaUpdate').hidden"))
    g.on('dialog', lambda d: d.accept())
    with g.expect_navigation(): g.evaluate("document.getElementById('pwaUpdate').click()")
    g.wait_for_load_state(); g.wait_for_timeout(2000)
    check('aggiornata senza cancellare la cache', js_version(g) == ver, js_version(g))
    check('dati utente conservati', g.evaluate("localStorage.getItem('prova_utente')") == 'resta')
    check('una sola cache dell\'app', len([n for n in caches(g) if n.startswith('stylista-shell-')]) == 1, caches(g))
    size1 = g.evaluate(thumb)
    check('miniatura sostituita visibile', size1 == size0 + 777, (size0, size1))
    ctx.set_offline(True)
    missing = g.evaluate("""async()=>{const u=[...document.querySelectorAll('script[src],link[rel=stylesheet]')].map(e=>e.src||e.href).filter(x=>x.startsWith(location.origin));const m=[];for(const x of u)if(!await caches.match(x,{ignoreSearch:true}))m.push(new URL(x).pathname);return m}""")
    check('tutti i file dell\'app disponibili offline', not missing, missing)
    g.reload(); g.wait_for_timeout(2000)
    check('riapertura offline', js_version(g) == ver)
    ctx.set_offline(False)
    ctx.set_offline(False)
    # "Pulisci cache" senza la spunta deve lasciare il rilevatore del viso
    g.evaluate("""()=>{const d=caches.delete.bind(caches);window.__deleted=[];caches.delete=n=>{localStorage.setItem('deleted',(localStorage.getItem('deleted')||'')+n+' ');return d(n)};document.getElementById('updClearVendor').checked=false;document.getElementById('updClear').click()}""")
    g.wait_for_timeout(1500)
    deleted = g.evaluate("localStorage.getItem('deleted')") or ''
    check('pulizia cache: il rilevatore del viso resta', 'stylista-vendor' not in deleted and deleted != '', deleted)
    check('nessun errore JS', not errors, errors[:3])
    br.close()
shutil.rmtree(tmp, ignore_errors=True)
print('\nTUTTO OK' if not fails else '\nFALLITI: %d' % len(fails)); sys.exit(1 if fails else 0)
