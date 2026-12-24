/* Accesso a Stylista: stesso server di Neura, account separati (app "stylista").
   La sessione sta in una chiave propria: non tocca il token Worker condiviso tra le app. */
(function () {
  'use strict';
  var API = 'https://neura-api.vortexdigitalinnovation.workers.dev', KA = 'stylista-auth', KN = 'stylista-noaccount';
  function read() { try { return JSON.parse(localStorage.getItem(KA)); } catch (e) { return null; } }
  function keep(a) { try { if (a) localStorage.setItem(KA, JSON.stringify(a)); else localStorage.removeItem(KA); } catch (e) {} }
  function guest() { var a = read(); return !!(a && a.role === 'user'); }
  window.StylistaAccount = { session: function () { return guest() ? read().t : ''; } };

  function api(method, path, body, token) {
    var h = { 'Content-Type': 'application/json' };
    if (token) h.Authorization = 'Bearer ' + token;
    return fetch(API + path, { method: method, headers: h, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(20000) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, status: r.status, j: j }; }); });
  }
  var msgOf = function (r) { return (r.j && r.j.error && r.j.error.message) || 'Operazione non riuscita (' + r.status + ').'; };
  var OFF = 'Server non raggiungibile: controlla la connessione.';

  var PRIVACY = 'Salviamo su Cloudflare nome utente, password e codice di recupero cifrati, date di accesso e dichiarazione di maggiore età. Armadio e foto restano su questo dispositivo, ma le foto e i testi che mandi all’IA escono dal telefono per essere elaborati (per gli invitati da Cloudflare Workers AI). Puoi scaricare i dati dell’account o eliminarlo dalle Impostazioni. Gestore: Vortex. Contatto: <a href="mailto:vortexdigitalinnovation@gmail.com">vortexdigitalinnovation@gmail.com</a>.';
  var CSS = '#styGate{position:fixed;inset:0;z-index:100000;overflow:auto;background:Canvas;color:CanvasText;padding:24px 18px calc(24px + env(safe-area-inset-bottom,0px))}#styGate form,#styAcc{display:grid;gap:10px}#styGate>div{max-width:420px;margin:0 auto;display:grid;gap:12px}#styGate input:not([type=checkbox]),#styAcc input{min-height:44px;font-size:16px;padding:8px 10px;width:100%;box-sizing:border-box}#styGate button,#styAcc button{min-height:44px;padding:8px 14px;font:inherit}body.sty-guest #workerPanel{display:none!important}';

  function field(label, name, type, auto, extra) {
    return '<label>' + label + '<input name="' + name + '" type="' + type + '" autocomplete="' + auto + '" autocapitalize="off" spellcheck="false" required ' + (extra || '') + '></label>';
  }
  function gate(mode, note) {
    var g = document.getElementById('styGate') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'styGate' }));
    g.setAttribute('role', 'dialog'); g.setAttribute('aria-modal', 'true'); g.setAttribute('aria-label', 'Accesso a Stylista');
    var reg = mode === 'register', res = mode === 'reset';
    g.innerHTML = '<div><h2>' + (reg ? 'Crea account' : res ? 'Password dimenticata' : 'Accedi a Stylista') + '</h2><form>' +
      field('Nome utente', 'username', 'text', 'username') +
      (res ? field('Codice di recupero', 'recovery', 'text', 'off') : '') +
      field(res ? 'Nuova password' : 'Password', 'password', 'password', reg || res ? 'new-password' : 'current-password', reg || res ? 'minlength="8" maxlength="128"' : '') +
      (reg ? field('Codice di invito', 'invite', 'text', 'off') + '<label><input type="checkbox" name="adult" required> Dichiaro di essere maggiorenne e di aver letto l’informativa</label><details><summary>Informativa privacy</summary><small>' + PRIVACY + '</small></details>' : '') +
      '<button type="submit">' + (reg ? 'Crea account' : res ? 'Cambia password' : 'Accedi') + '</button></form><p role="status"></p>' +
      (mode !== 'login' ? '<button type="button" data-m="login">Ho già un account</button>' : '<button type="button" data-m="register">Crea account</button><button type="button" data-m="reset">Password dimenticata?</button>') +
      '<button type="button" data-m="skip">Continua senza account</button><small>Armadio e foto sono del dispositivo: chi usa questo telefono con un altro account vede gli stessi capi.</small></div>';
    var say = function (t) { g.querySelector('[role=status]').textContent = t; };
    if (note) say(note);
    g.querySelectorAll('[data-m]').forEach(function (b) {
      b.onclick = function () { if (b.dataset.m !== 'skip') return gate(b.dataset.m); try { localStorage.setItem(KN, '1'); } catch (e) {} g.remove(); };
    });
    g.querySelector('form').onsubmit = function (ev) {
      ev.preventDefault();
      var d = Object.fromEntries(new FormData(ev.target));
      d.app = 'stylista'; if (reg) d.adult = d.adult === 'on';
      var btn = ev.target.querySelector('[type=submit]'); btn.disabled = true; say('Un momento…');
      api('POST', '/auth/' + mode, d).then(function (r) {
        btn.disabled = false;
        if (!r.ok) return say(msgOf(r));
        keep({ t: r.j.token, u: r.j.user.username, role: r.j.user.role });
        if (!r.j.recovery) return location.reload();
        g.innerHTML = '<div><h2>Codice di recupero</h2><p>È l’unico modo per rientrare se dimentichi la password. Salvalo ora.</p><p><strong></strong></p><button type="button">L’ho salvato</button></div>';
        g.querySelector('strong').textContent = r.j.recovery;
        g.querySelector('button').onclick = function () { location.reload(); };
      }).catch(function () { btn.disabled = false; say(OFF); });
    };
  }

  function card() {
    var panel = document.getElementById('workerPanel'), a = read();
    if (!panel) return;
    var c = document.createElement('div'); c.className = 'card'; c.id = 'styAcc';
    if (!a) {
      c.innerHTML = '<b>Account</b><button type="button">Accedi o crea un account</button>';
      c.querySelector('button').onclick = function () { gate('login'); };
    } else {
      c.innerHTML = '<b></b><button type="button" data-a="export">Scarica i dati dell’account</button><button type="button" data-a="out">Esci</button><details><summary>Elimina account</summary><label>Password<input type="password" autocomplete="current-password"></label><button type="button" data-a="del">Elimina definitivamente</button></details><small role="status"></small><details><summary>Informativa privacy</summary><small>' + PRIVACY + '</small></details>';
      c.querySelector('b').textContent = 'Account: ' + a.u;
      var say = function (t) { c.querySelector('[role=status]').textContent = t; };
      var out = function () { keep(null); try { localStorage.removeItem(KN); } catch (e) {} location.reload(); };
      c.querySelector('[data-a=out]').onclick = out;
      c.querySelector('[data-a=export]').onclick = function () {
        api('GET', '/account/export', null, read().t).then(function (r) {
          if (!r.ok) return say(msgOf(r));
          var l = document.createElement('a'); l.href = URL.createObjectURL(new Blob([JSON.stringify(r.j, null, 2)], { type: 'application/json' }));
          l.download = 'stylista-account.json'; l.click(); setTimeout(function () { URL.revokeObjectURL(l.href); }, 5000);
        }).catch(function () { say(OFF); });
      };
      c.querySelector('[data-a=del]').onclick = function () {
        api('DELETE', '/account', { password: c.querySelector('input').value }, read().t).then(function (r) { if (r.ok) out(); else say(msgOf(r)); }).catch(function () { say(OFF); });
      };
    }
    panel.parentNode.insertBefore(c, panel);
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.head.appendChild(document.createElement('style')).textContent = CSS;
    document.body.classList.toggle('sty-guest', guest());
    card();
    var a = read(), skipped; try { skipped = localStorage.getItem(KN); } catch (e) {}
    if (!a) { if (!skipped) gate('login'); return; }
    api('GET', '/me', null, a.t).then(function (r) {
      if (r.status === 401) { keep(null); gate('login', 'Sessione scaduta: accedi di nuovo.'); }
      else if (r.ok) keep({ t: r.j.token, u: r.j.user.username, role: r.j.user.role });
    }).catch(function () {});
  });
})();
