"""Avvio guidato: nome, saluto vocale, campo nome nel Profilo.
Uso: python3 tests/onboarding.py   (serve: pip install playwright && playwright install chromium)"""
import os, threading, functools, http.server
from playwright.sync_api import sync_playwright
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=root))
threading.Thread(target=srv.serve_forever, daemon=True).start()
fails = []
def check(name, cond, extra=''):
    print(('OK  ' if cond else 'NO  ') + name + (' -> ' + str(extra) if not cond and extra != '' else ''))
    if not cond: fails.append(name)
# sintesi vocale finta: le voci arrivano in ritardo (come su alcuni telefoni) e c'è una voce non italiana per prima
FAKE = """
window.__spoken = []; const L = {};
const voices = [{lang:'en-US',name:'EN',localService:true},{lang:'it-IT',name:'IT',localService:true}];
let ready = false;
const fake = { speak:u=>window.__spoken.push({t:u.text,voice:u.voice&&u.voice.name,lang:u.lang}), cancel(){},
  getVoices(){ return ready ? voices : []; },
  addEventListener(n,f){ (L[n]=L[n]||[]).push(f); }, removeEventListener(n,f){ L[n]=(L[n]||[]).filter(x=>x!==f); } };
setTimeout(()=>{ ready = true; (L.voiceschanged||[]).slice().forEach(f=>f()); }, 300);
Object.defineProperty(window,'speechSynthesis',{value:fake,configurable:true});
window.SpeechSynthesisUtterance = function(t){ this.text = t; };
"""
with sync_playwright() as p:
    b = p.chromium.launch()
    c = b.new_context(viewport={'width': 390, 'height': 844}, service_workers='block')
    c.add_init_script(FAKE)
    c.route(lambda u: not u.startswith('http://127.0.0.1'), lambda r: r.abort())
    g = c.new_page(); g.set_default_timeout(8000); errors = []
    g.on('pageerror', lambda e: errors.append(str(e)))
    g.goto('http://127.0.0.1:%d/index.html' % srv.server_port); g.wait_for_selector('.onb2-card')
    check('primo passo = nome', g.inner_text('.onb2-card h2') == 'Come ti chiami?')
    check('passo 1 etichettato', g.inner_text('.onb2-kicker').upper() == 'PASSO 1')
    g.click('#onbNameGo'); check('nome vuoto bloccato', g.locator('.onb2-status.bad').count() == 1)
    g.fill('#onbName', 'A'); g.click('#onbNameGo'); check('nome di 1 lettera bloccato', g.inner_text('.onb2-card h2') == 'Come ti chiami?')
    g.fill('#onbName', 'Marco'); g.press('#onbName', 'Enter'); g.wait_for_timeout(1500)
    check('poi scelta del sesso (passo 2)', g.inner_text('.onb2-card h2') == 'Per chi è Stylista?' and g.inner_text('.onb2-kicker').upper() == 'PASSO 2')
    check('nome salvato', g.evaluate("localStorage.getItem('stylista_user_name_v1')") == 'Marco')
    sp = g.evaluate('window.__spoken')
    check('un solo messaggio vocale', len(sp) == 1, sp)
    if sp:
        t = sp[0]['t']
        check('voce = solo saluto + nome', t in ('Buongiorno, Marco.', 'Buon pomeriggio, Marco.', 'Buonasera, Marco.'), t)
        check('voce italiana scelta anche con voci in ritardo', sp[0]['voice'] == 'IT' and sp[0]['lang'] == 'it-IT', sp[0])
    g.wait_for_timeout(1500)
    check('nessun secondo saluto lo stesso giorno', len(g.evaluate('window.__spoken')) == 1)
    # Profilo: cambio nome
    g.evaluate("document.querySelector('.onb2')&&document.querySelector('.onb2').remove(); document.documentElement.classList.remove('onb2-open')")
    g.click('.tabs [data-tab="profile"]'); g.wait_for_selector('#pfNameInput', state='visible')
    check('Profilo mostra il nome', g.input_value('#pfNameInput') == 'Marco')
    g.fill('#pfNameInput', 'Giulia'); g.click('#pfNameSave'); g.wait_for_timeout(300)
    check('nome cambiato dal Profilo', g.evaluate("localStorage.getItem('stylista_user_name_v1')") == 'Giulia')
    g.click('.tabs [data-tab="home"]'); g.wait_for_timeout(600)
    check('Home saluta col nuovo nome', 'Giulia' in g.evaluate("(document.getElementById('morningEyebrow')||{}).textContent||''"))
    # interruttore saluto vocale
    check('interruttore saluto: acceso di default', g.is_checked('#pfGreetVoice'))
    g.click('.tabs [data-tab="profile"]'); g.uncheck('#pfGreetVoice')
    check('interruttore salvato', g.evaluate("localStorage.getItem('stylista_greet_voice_off')") == '1')
    g.evaluate("localStorage.removeItem('stylista_greet_spoken_'+new Date().toISOString().slice(0,10)); window.__spoken.length=0; window.StylistaMemoryAI.speakWelcome()")
    g.wait_for_timeout(500); check('spento: nessun saluto vocale', len(g.evaluate('window.__spoken')) == 0)
    g.check('#pfGreetVoice'); g.evaluate("window.StylistaMemoryAI.speakWelcome()"); g.wait_for_timeout(1500)
    check('riacceso: il saluto torna', len(g.evaluate('window.__spoken')) == 1)
    check('nessun errore JS', not errors, errors)
    b.close()
print('\nTUTTO OK' if not fails else '\nFALLITI: ' + ', '.join(fails))
raise SystemExit(1 if fails else 0)
