/* Trucco+ — proposta del giorno indipendente dall'outfit, adattata a meteo, occasione e armocromia.
   Regole locali, nessuna analisi di pelle o viso. */
(function () {
  'use strict';
  var PAL = {
    nude: { label: 'Nude', sw: ['#e2c9a0', '#f0a48a', '#c9857a'] },
    rose: { label: 'Rosa', sw: ['#d8a38e', '#e98aa0', '#e0788f'] },
    peach: { label: 'Pesca', sw: ['#e8c3a0', '#f0a48a', '#e99a80'] },
    plum: { label: 'Prugna', sw: ['#b58a9c', '#c8708a', '#8e3f63'] }
  };
  var ORDER = ['nude', 'rose', 'peach', 'plum'];
  var STR = { minimal: 'leggero', soft: 'morbido', signature: 'definito', bold: 'intenso' };
  var alt = 0;
  function esc(t) { return String(t).replace(/[<>&"]/g, function (c) { return { '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]; }); }
  function base() {
    var mk = window.__stylistaMk; if (!mk) return null;
    var s = mk.suggest([]); if (!s) return null;
    var out = { palette: s.palette, strength: s.strength, reason: s.reason, evLabel: mk.evLabel(), arm: s.armocromiaNote || '' };
    if (alt) { out.palette = ORDER[(ORDER.indexOf(s.palette) + alt) % ORDER.length]; }
    return out;
  }
  function tips(wx, ev) {
    var t = [];
    if (wx) {
      if (wx.rain) t.push('Pioggia in vista: mascara waterproof, matita occhi a lunga tenuta, niente eyeliner liquido sfumato.');
      if (wx.cold) t.push('Freddo: base idratante e balsamo labbra sotto il rossetto; il vento secca la pelle, meglio finish luminoso che matte totale.');
      if (wx.warm) t.push('Caldo: poca base, texture leggere, fissa solo la zona T con cipria; stick/crema per guance e labbra resistono meglio.');
    }
    if (/sera|cerimonia/i.test(ev)) t.push('Luce serale: puoi osare di più su un solo punto (occhi o labbra), non su entrambi.');
    if (/sport/i.test(ev)) t.push('Sport: solo crema colorata, mascara waterproof e balsamo con SPF.');
    if (/lavoro/i.test(ev)) t.push('Lavoro: guance e labbra nello stesso tono, occhi sobri.');
    return t;
  }
  function routine(b) {
    var strong = b.strength === 'bold' || b.strength === 'signature';
    var eye = b.palette === 'plum' ? 'ombretto prugna/taupe nella piega' : b.palette === 'rose' ? 'ombretto rosa-bronzo' : b.palette === 'peach' ? 'ombretto pesca-ambra' : 'ombretto beige-champagne';
    return [
      'Pelle: idratante, poi base o BB cream leggera dove serve; correttore solo sotto gli occhi.',
      'Occhi: ' + eye + (strong ? ', linea sottile alla radice delle ciglia' : '') + ', mascara.',
      'Guance: blush ' + (PAL[b.palette] ? PAL[b.palette].label.toLowerCase() : '') + ' sul sorriso, sfumato verso le tempie.',
      'Labbra: ' + (strong ? 'rossetto pieno nel tono ' : 'tinta o balsamo colorato nel tono ') + (PAL[b.palette] ? PAL[b.palette].label.toLowerCase() : '') + '.',
      'Fine: un velo di cipria sulla zona T, spray fissante se la giornata è lunga.'
    ];
  }
  function buyLinks(b) {
    var p = (PAL[b.palette] || PAL.nude).label;
    var q = 'trucco ' + p.toLowerCase() + ' rossetto blush ombretto';
    var stores = [
      ['Notino', 'https://www.notino.it/search.asp?q=' + encodeURIComponent(q)],
      ['Sephora', 'https://www.sephora.it/search?text=' + encodeURIComponent(q)],
      ['Douglas', 'https://www.douglas.it/it/search?q=' + encodeURIComponent(q)],
      ['Google Shopping', 'https://www.google.com/search?tbm=shop&q=' + encodeURIComponent(q + ' makeup')]
    ];
    return '<details class="mkp-buy"><summary>Dove comprare</summary>' +
      '<p class="sub">Cerca prodotti nella palette <strong>' + esc(p) + '</strong> (composizione colori suggerita). Controlla sempre gli ingredienti (INCI) se hai allergie o preferenze clean.</p>' +
      '<div class="mkp-shops">' + stores.map(function (s) {
        return '<a class="wish-link" href="' + s[1] + '" target="_blank" rel="noopener noreferrer">' + s[0] + '</a>';
      }).join('') + '</div></details>';
  }
  function card(b, wx, compact) {
    var sw = (PAL[b.palette] || PAL.nude).sw.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join('');
    var tp = tips(wx, b.evLabel).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
    var rt = routine(b).map(function (x, i) { return '<li>' + esc(x) + '</li>'; }).join('');
    return '<div class="mkp-head"><span class="mkp-sw">' + sw + '</span><div><strong>' + esc((PAL[b.palette] || PAL.nude).label) + ' · ' + esc(STR[b.strength] || b.strength) + '</strong><small>' + esc(b.evLabel) + (b.arm ? ' · ' + esc(b.arm.replace(/_/g,' ')) : '') + '</small></div></div>' +
      (tp ? '<ul class="mkp-tips">' + tp + '</ul>' : '') +
      '<details class="mkp-routine"><summary>Routine in 5 passi</summary><ol>' + rt + '</ol></details>' +
      buyLinks(b) +
      '<div class="mkp-actions"><button type="button" class="secondary" data-mkp="alt">Altra palette</button><button type="button" class="primary" data-mkp="apply">Provala sulla mia foto</button></div>';
  }
  function render(host, compact) {
    if (!host) return; var b = base(); if (!b) return;
    var wx = null; try { wx = window.__stylistaMk.weather(); } catch (e) {}
    host.innerHTML = card(b, wx, compact); host.__mkp = b;
  }
  function ensurePanelCard() {
    var panel = document.getElementById('panel-makeup'); if (!panel) return null;
    var el = document.getElementById('mkpToday');
    if (!el) {
      el = document.createElement('section'); el.id = 'mkpToday'; el.className = 'card mkp-card'; el.dataset.mktab = 'photo';
      el.innerHTML = '<h2>Trucco di oggi</h2><div id="mkpBody"></div>';
    }
    var anchor = document.getElementById('mkTabs') || panel.querySelector(':scope > .screen-intro');
    if (anchor) { if (anchor.nextElementSibling !== el) anchor.insertAdjacentElement('afterend', el); }
    else if (!el.parentNode) panel.insertBefore(el, panel.firstChild);
    return el;
  }
  function renderPanel() { if (document.body.dataset.persona === 'uomo') return; var c = ensurePanelCard(); if (c) render(c.querySelector('#mkpBody')); }
  function renderHome() {
    if (document.body.dataset.persona === 'uomo') return;
    var cta = document.querySelector('#dailyOutfitCard .makeup-cta'); if (!cta) return;
    var b = base(); if (!b) return;
    var small = cta.querySelector('small'); var strong = cta.querySelector('strong');
    if (strong) strong.textContent = 'Trucco di oggi';
    if (small) small.textContent = (PAL[b.palette] || PAL.nude).label + ' · ' + (STR[b.strength] || b.strength) + ' — tocca per la routine';
    var mkBox = document.getElementById('dailyMakeupSuggestion'); if (mkBox) mkBox.innerHTML = '';
  }
  function apply(b) {
    document.dispatchEvent(new CustomEvent('wardrobe:makeup-look', { detail: { palette: b.palette, strength: b.strength } }));
    try { document.querySelector('#panel-makeup .mk-tab, #panel-makeup [data-mk-tab="look"]'); } catch (e) {}
  }
  document.addEventListener('click', function (ev) {
    var t = ev.target.closest && ev.target.closest('[data-mkp]'); if (!t) return;
    var host = t.closest('#mkpBody'); if (!host) return;
    if (t.dataset.mkp === 'alt') { alt = (alt + 1) % ORDER.length; render(host); }
    else if (t.dataset.mkp === 'apply' && host.__mkp) apply(host.__mkp);
  });
  document.addEventListener('wardrobe:navigate', function (e) { if (e.detail && e.detail.screen === 'makeup') renderPanel(); });
  document.addEventListener('stylista:daily-rendered', function () { alt = 0; try { renderHome(); } catch (e) {} });
  document.addEventListener('stylista:weather', function () { try { renderHome(); if (!document.getElementById('panel-makeup').hidden) renderPanel(); } catch (e) {} });
  window.StylistaMakeupPlus = { renderHome: renderHome, renderPanel: renderPanel };
})();
