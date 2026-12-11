/**
 * Stylista — Style Memory UI (v1)
 * ------------------------------------------------
 * Interfaccia visibile per il motore locale:
 *  - Card "Indossa di più" in home
 *  - Pulsanti Mi piace / Non mi piace sugli outfit
 *  - Badge leggero di "memoria" sui capi (opzionale)
 *
 * Dipende da window.StylistaMemory (style-memory.js)
 */
(function () {
  'use strict';

  const UNDERUSED_LIMIT = 5;

  function $(id) { return document.getElementById(id); }

  function ensureUnderusedCard() {
    let card = $('memoryUnderusedCard');
    if (card) return card;

    const home = $('panel-home');
    if (!home) return null;

    card = document.createElement('section');
    card.id = 'memoryUnderusedCard';
    card.className = 'card memory-underused';
    card.setAttribute('aria-label', 'Capi da riscoprire');
    card.hidden = true;
    card.innerHTML = `
      <div class="memory-head">
        <h2>Indossa di più</h2>
        <p class="sub">Capi che hai usato poco o da tempo. Riscoprirli rende l’armadio più vivo.</p>
      </div>
      <div class="memory-grid" id="memoryUnderusedGrid"></div>
      <p class="sub memory-empty" id="memoryUnderusedEmpty" hidden>Ancora pochi dati: usa e salva qualche outfit e qui compariranno i capi da riscoprire.</p>
    `;

    // Inserisci dopo la card dell’outfit del giorno, prima dell’invito install / saved
    const daily = $('dailyOutfitCard');
    const install = $('installInvitation');
    const saved = $('savedHomeSection');
    const anchor = daily || install || saved;
    if (anchor && anchor.parentNode) {
      anchor.parentNode.insertBefore(card, anchor.nextSibling);
    } else {
      home.appendChild(card);
    }
    return card;
  }

  function renderUnderused() {
    if (!window.StylistaMemory || !window.state || !Array.isArray(state.wardrobe)) return;

    const card = ensureUnderusedCard();
    if (!card) return;

    const grid = $('memoryUnderusedGrid');
    const empty = $('memoryUnderusedEmpty');
    if (!grid) return;

    const list = window.StylistaMemory.getUnderusedItems(state.wardrobe, UNDERUSED_LIMIT);
    grid.replaceChildren();

    if (!list.length) {
      card.hidden = state.wardrobe.length < 4; // nascondi solo se armadio quasi vuoto
      if (empty) empty.hidden = false;
      return;
    }

    card.hidden = false;
    if (empty) empty.hidden = true;

    list.forEach(({ item, days, timesUsed }) => {
      const el = document.createElement('article');
      el.className = 'memory-item';
      el.dataset.id = item.id;

      const imgSrc = item.imageDataUrl || '';
      const title = item.sub_category || item.category || 'Capo';
      const color = item.primary_color || '';
      const daysLabel = timesUsed === 0
        ? 'Mai usato'
        : (days >= 60 ? 'Oltre 2 mesi' : days >= 30 ? 'Oltre 1 mese' : days >= 14 ? '2+ settimane' : 'Di recente poco');

      el.innerHTML = `
        <div class="memory-thumb">${imgSrc ? `<img src="${imgSrc}" alt="" loading="lazy">` : '<span class="memory-ph">◇</span>'}</div>
        <div class="memory-meta">
          <strong>${escapeHtml(title)}</strong>
          <span>${escapeHtml(color)}</span>
          <small>${daysLabel}</small>
        </div>
        <button type="button" class="secondary memory-use" data-id="${item.id}">Usa in un look</button>
      `;
      grid.appendChild(el);
    });
  }

  function escapeHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /** Aggiunge i pulsanti feedback a una card outfit già renderizzata */
  function enhanceOutfitCard(card, itemIds, items) {
    if (!card || !window.StylistaMemory) return;
    if (card.querySelector('.memory-feedback')) return; // già presente

    const bar = document.createElement('div');
    bar.className = 'memory-feedback';
    bar.innerHTML = `
      <span class="memory-feedback-label">Ti piace?</span>
      <button type="button" class="memory-btn memory-like" title="Mi piace" aria-label="Mi piace">♥</button>
      <button type="button" class="memory-btn memory-dislike" title="Non fa per me" aria-label="Non fa per me">✕</button>
      <button type="button" class="memory-btn memory-worn secondary" title="L’ho indossato" aria-label="L’ho indossato">Indossato</button>
    `;

    const like = bar.querySelector('.memory-like');
    const dislike = bar.querySelector('.memory-dislike');
    const worn = bar.querySelector('.memory-worn');

    const lock = () => {
      like.disabled = true;
      dislike.disabled = true;
      worn.disabled = true;
    };

    like.addEventListener('click', () => {
      window.StylistaMemory.recordFeedback(itemIds, 'like', items);
      lock();
      like.classList.add('on');
      toast('Preferenza salvata · l’app impara');
      renderUnderused();
    });

    dislike.addEventListener('click', () => {
      window.StylistaMemory.recordFeedback(itemIds, 'dislike', items);
      lock();
      dislike.classList.add('on');
      toast('Segnalato · terrò conto');
      renderUnderused();
    });

    worn.addEventListener('click', () => {
      window.StylistaMemory.recordWorn(itemIds);
      lock();
      worn.classList.add('on');
      worn.textContent = 'Indossato ✓';
      toast('Registrato come indossato');
      renderUnderused();
    });

    card.appendChild(bar);
  }

  function toast(msg) {
    try {
      // riusa eventuale sistema toast esistente
      if (window.setStatus && document.getElementById('outfitStatus')) {
        window.setStatus(document.getElementById('outfitStatus'), msg, 'ok');
        return;
      }
    } catch (e) {}
    // fallback leggero
    let t = document.getElementById('memoryToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'memoryToast';
      t.className = 'memory-toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('show'), 2200);
  }

  /** Osserva il contenitore degli outfit generati e aggiunge i feedback */
  function watchOutfitResults() {
    const results = $('outfitResults');
    if (!results || results._memoryObserved) return;
    results._memoryObserved = true;

    const observer = new MutationObserver(() => {
      results.querySelectorAll('.outfit-card').forEach(card => {
        if (card.querySelector('.memory-feedback')) return;
        let ids = [];
        if (card.dataset.itemIds) {
          ids = card.dataset.itemIds.split(',').map(s => s.trim()).filter(Boolean);
        }
        if (!ids.length) {
          card.querySelectorAll('[data-item-id]').forEach(n => {
            if (n.dataset.itemId) ids.push(n.dataset.itemId);
          });
        }
        if (!ids.length) {
          card.querySelectorAll('img[data-id], [data-id]').forEach(n => {
            if (n.dataset.id && !ids.includes(n.dataset.id)) ids.push(n.dataset.id);
          });
        }
        if (!ids.length) return;
        const items = ids.map(id => (window.state && state.wardrobe || []).find(x => x.id === id)).filter(Boolean);
        enhanceOutfitCard(card, ids, items);
      });
    });

    observer.observe(results, { childList: true, subtree: true });
  }

  /** Click su "Usa in un look" → porta all’outfit generator con quel capo in evidenza */
  function wireUnderusedClicks() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.memory-use');
      if (!btn) return;
      const id = btn.dataset.id;
      if (!id) return;
      try {
        // naviga alla sezione stylist / outfit e pre-seleziona se possibile
        if (window.WardrobeNavigation) window.WardrobeNavigation.go('stylist');
        // evidenzia il capo se c’è una UI di selezione
        const item = (state.wardrobe || []).find(x => x.id === id);
        if (item) {
          toast((item.sub_category || item.category || 'Capo') + ' · usalo come base del prossimo look');
        }
      } catch (err) {}
    });
  }

  function injectStyles() {
    if (document.getElementById('style-memory-ui-css')) return;
    const style = document.createElement('style');
    style.id = 'style-memory-ui-css';
    style.textContent = `
      .memory-underused { margin-top: 18px; }
      .memory-head h2 { margin: 0 0 4px; font-size: 1.15rem; }
      .memory-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
        gap: 12px;
        margin-top: 12px;
      }
      .memory-item {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 10px;
        border-radius: 14px;
        background: color-mix(in srgb, var(--card, #f6f2ea) 88%, #000 4%);
        border: 1px solid color-mix(in srgb, currentColor 8%, transparent);
      }
      .memory-thumb {
        aspect-ratio: 1;
        border-radius: 10px;
        overflow: hidden;
        background: color-mix(in srgb, currentColor 6%, transparent);
        display: grid;
        place-items: center;
      }
      .memory-thumb img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      .memory-ph { opacity: 0.35; font-size: 1.4rem; }
      .memory-meta { display: flex; flex-direction: column; gap: 2px; min-height: 3.2em; }
      .memory-meta strong { font-size: 0.92rem; line-height: 1.2; }
      .memory-meta span { font-size: 0.8rem; opacity: 0.75; }
      .memory-meta small { font-size: 0.72rem; opacity: 0.6; }
      .memory-use { width: 100%; font-size: 0.8rem; padding: 6px 8px; }

      .memory-feedback {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-top: 12px;
        padding-top: 10px;
        border-top: 1px solid color-mix(in srgb, currentColor 10%, transparent);
        flex-wrap: wrap;
      }
      .memory-feedback-label { font-size: 0.82rem; opacity: 0.7; margin-right: 4px; }
      .memory-btn {
        border: 1px solid color-mix(in srgb, currentColor 18%, transparent);
        background: transparent;
        border-radius: 999px;
        padding: 6px 12px;
        font-size: 0.85rem;
        cursor: pointer;
        line-height: 1;
      }
      .memory-btn:hover { background: color-mix(in srgb, currentColor 6%, transparent); }
      .memory-btn.on { background: color-mix(in srgb, currentColor 12%, transparent); font-weight: 600; }
      .memory-btn:disabled { opacity: 0.55; cursor: default; }
      .memory-like.on { color: #c45; }
      .memory-worn { margin-left: auto; }

      .memory-toast {
        position: fixed;
        bottom: 88px;
        left: 50%;
        transform: translateX(-50%) translateY(12px);
        background: #1c1917;
        color: #faf7f2;
        padding: 10px 16px;
        border-radius: 999px;
        font-size: 0.88rem;
        opacity: 0;
        pointer-events: none;
        transition: opacity .25s, transform .25s;
        z-index: 9999;
        max-width: 90vw;
        text-align: center;
      }
      .memory-toast.show {
        opacity: 1;
        transform: translateX(-50%) translateY(0);
      }

      @media (max-width: 480px) {
        .memory-grid { grid-template-columns: repeat(2, 1fr); }
      }
    `;
    document.head.appendChild(style);
  }

  function boot() {
    injectStyles();
    ensureUnderusedCard();
    renderUnderused();
    watchOutfitResults();
    wireUnderusedClicks();

    // ricalcola quando cambia armadio o si naviga in home
    document.addEventListener('wardrobe:navigate', (e) => {
      if (e.detail && e.detail.screen === 'home') renderUnderused();
    });
    document.addEventListener('stylista:scripts-ready', () => {
      setTimeout(renderUnderused, 400);
    });

    // aggiorna periodicamente leggero (dopo salvataggi)
    const origPersist = window.stylistaPersistWardrobe;
    if (typeof origPersist === 'function') {
      window.stylistaPersistWardrobe = function () {
        const r = origPersist.apply(this, arguments);
        try { renderUnderused(); } catch (e) {}
        return r;
      };
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  // esponi per debug / refresh manuale
  window.StylistaMemoryUI = {
    renderUnderused,
    enhanceOutfitCard,
    refresh: renderUnderused
  };
})();
