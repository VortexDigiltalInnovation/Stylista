/* Stylista · Controlla dati
   Mostra i capi i cui tag (formalità, calore) sono incoerenti con la sottocategoria e quelli esclusi dal motore.
   Il motore li corregge già a runtime; qui puoi confermare la correzione o tenere il tuo valore. */
(function () {
  'use strict';
  const E = () => window.StylistaOutfitEngine;
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  const LABEL = { formality: 'Formalità', warmth_level: 'Calore' };
  const WHY = {
    unclassified: 'Non riesco a capire che capo sia (sottocategoria mancante o generica): non lo uso negli outfit.',
    gender: 'Capo da donna ma il profilo è «uomo»: non lo uso negli outfit.',
    user: 'Escluso da te: non lo uso negli outfit.'
  };
  function persist() { try { if (window.stylistaPersistWardrobe) window.stylistaPersistWardrobe(); } catch (e) { /* storage pieno */ } }
  function btn(text, cls, fn) { const b = el('button', cls || 'secondary', text); b.type = 'button'; b.addEventListener('click', fn); return b; }

  function render() {
    const host = document.getElementById('dataCheckBody');
    if (!host || !E() || typeof state === 'undefined' || !Array.isArray(state.wardrobe)) return;
    host.replaceChildren();
    const eff = E().effectiveWardrobe(state.wardrobe, state.profile);
    const raw = new Map(state.wardrobe.map(i => [String(i.id), i]));
    const rows = [];
    eff.forEach(it => {
      it._e.fixes.forEach(f => rows.push({ kind: 'fix', it, f }));
      if (it._e.excluded && it._e.excluded !== 'skip') rows.push({ kind: 'ex', it });
    });
    const p = state.profile || {};
    const contradiction = /\buomo\b/i.test(String(p.summary || '')) && E().genderOf(p) === 'donna';
    if (contradiction) {
      const d = el('div', 'data-row is-warn');
      d.append(el('strong', '', 'Profilo incoerente'), el('p', 'sub', 'Il genere nel Profilo è «donna», ma la descrizione ricavata dalla foto parla di un uomo. Il genere cambia i requisiti dei codici di abbigliamento (abito/tailleur e décolleté invece di abito intero e stringate).'));
      const a = el('a', 'secondary', 'Apri il Profilo'); a.href = '#panel-profile'; a.dataset.route = 'profile';
      const ra = el('div', 'row-actions'); ra.append(a); d.append(ra);
      host.append(d);
    }
    if (!rows.length && !contradiction) { host.append(el('p', 'sub', 'Nessuna incoerenza: i tag dei tuoi capi sono coerenti con le sottocategorie.')); return; }
    if (rows.length) host.append(el('p', 'sub', rows.length + ' voci da controllare. Finché non decidi, il motore usa i valori corretti.'));
    rows.forEach(r => {
      const item = raw.get(String(r.it.id)); if (!item) return;
      const d = el('div', 'data-row');
      d.append(el('strong', '', (item.sub_category || 'Capo') + (item.primary_color ? ' · ' + item.primary_color : '')));
      const acts = el('div', 'row-actions');
      if (r.kind === 'fix') {
        d.append(el('p', 'sub', LABEL[r.f.field] + ': ' + (r.f.from == null ? 'n/d' : r.f.from) + ' → ' + r.f.to + '. ' + r.f.why + '.'));
        acts.append(
          btn('Applica correzione', 'secondary', () => { item[r.f.field] = r.f.to; if (item.locks) delete item.locks[r.f.field]; persist(); render(); }),
          btn('Tieni il mio valore', 'secondary', () => { item.locks = Object.assign({}, item.locks, { [r.f.field]: true }); persist(); render(); })
        );
      } else {
        d.append(el('p', 'sub', WHY[r.it._e.excluded] || 'Escluso dagli outfit.'));
        if (r.it._e.excluded === 'user') acts.append(btn('Rimetti in uso', 'secondary', () => { delete item.force_exclude; persist(); render(); }));
        else acts.append(btn('Usa comunque', 'secondary', () => { item.force_include = true; persist(); render(); }), btn('Escludi sempre', 'secondary', () => { item.force_exclude = true; delete item.force_include; persist(); render(); }));
      }
      d.append(acts); host.append(d);
    });
  }
  document.addEventListener('wardrobe:navigate', () => setTimeout(render, 0));
  document.addEventListener('DOMContentLoaded', () => setTimeout(render, 300));
  window.stylistaRenderDataCheck = render;
})();
