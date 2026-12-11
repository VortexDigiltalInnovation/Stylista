// Funzioni "guardaroba" separate da app.js: si caricano prima di app.js.
    async function straightenGarmentDataUrl(dataUrl, maxSide = 1200) {
      try {
        const blob = await (await fetch(dataUrl)).blob();
        const bmp = await createImageBitmap(blob);
        let W = bmp.width, H = bmp.height;
        if (W < 40 || H < 40) { if (bmp.close) bmp.close(); return dataUrl; }
        // downsample per analisi
        const s = 160;
        const sc = document.createElement('canvas'); sc.width = s; sc.height = s;
        const sx = sc.getContext('2d', { willReadFrequently: true });
        sx.drawImage(bmp, 0, 0, s, s);
        const d = sx.getImageData(0, 0, s, s).data;
        // stima sfondo dai 4 angoli
        const corner = (x, y) => { const i = (y * s + x) * 4; return [d[i], d[i + 1], d[i + 2]]; };
        const corners = [corner(2, 2), corner(s - 3, 2), corner(2, s - 3), corner(s - 3, s - 3)];
        const br = corners.reduce((a, c) => a + c[0], 0) / 4;
        const bg = corners.reduce((a, c) => a + c[1], 0) / 4;
        const bb = corners.reduce((a, c) => a + c[2], 0) / 4;
        const pts = [];
        for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
          const i = (y * s + x) * 4, a = d[i + 3];
          if (a < 40) continue;
          const dr = d[i] - br, dg = d[i + 1] - bg, dbv = d[i + 2] - bb;
          if (Math.sqrt(dr * dr + dg * dg + dbv * dbv) < 28 && a > 200) continue; // sfondo
          // luminanza bassa o saturazione → capo
          pts.push(x, y);
        }
        if (pts.length < 80) { if (bmp.close) bmp.close(); return dataUrl; }
        // centroid
        let cx = 0, cy = 0, n = pts.length / 2;
        for (let i = 0; i < pts.length; i += 2) { cx += pts[i]; cy += pts[i + 1]; }
        cx /= n; cy /= n;
        // covariance
        let cxx = 0, cyy = 0, cxy = 0;
        for (let i = 0; i < pts.length; i += 2) {
          const dx = pts[i] - cx, dy = pts[i + 1] - cy;
          cxx += dx * dx; cyy += dy * dy; cxy += dx * dy;
        }
        cxx /= n; cyy /= n; cxy /= n;
        // eigenvector principale
        const trace = cxx + cyy, det = cxx * cyy - cxy * cxy;
        const tmp = Math.sqrt(Math.max(0, trace * trace / 4 - det));
        const l1 = trace / 2 + tmp;
        let vx = cxy, vy = l1 - cxx;
        if (Math.abs(vx) + Math.abs(vy) < 1e-9) { vx = l1 - cyy; vy = cxy; }
        const ang = Math.atan2(vy, vx); // radianti
        // vogliamo l'asse lungo del capo verticale (≈ ±90°) oppure già vicino a 0 se è orizzontale (scarpe)
        // per abiti/pantaloni l'asse principale è spesso verticale → angolo ~ ±π/2
        // inclinazione = scostamento dal multiplo di 90° più vicino
        let deg = ang * 180 / Math.PI;
        // normalizza in [-90, 90]
        while (deg > 90) deg -= 180;
        while (deg < -90) deg += 180;
        // distanza dal multiplo di 90 più vicino
        let nearest = 0;
        if (Math.abs(deg) > 45) nearest = deg > 0 ? 90 : -90;
        let tilt = deg - nearest;
        // se l'asse è quasi orizzontale (scarpe/cintura) non forzare a verticale
        const aspect = Math.sqrt(l1 / Math.max(1e-9, trace - l1));
        if (aspect < 1.25 && Math.abs(tilt) < 8) { if (bmp.close) bmp.close(); return dataUrl; }
        // solo se storto in modo evidente
        if (Math.abs(tilt) < 2.5 || Math.abs(tilt) > 40) { if (bmp.close) bmp.close(); return dataUrl; }
        // ruota in senso opposto
        const rot = -tilt * Math.PI / 180;
        // output a piena risoluzione (cap)
        let ow = W, oh = H;
        if (Math.max(ow, oh) > maxSide) {
          const k = maxSide / Math.max(ow, oh); ow = Math.round(ow * k); oh = Math.round(oh * k);
        }
        const cos = Math.cos(rot), sin = Math.sin(rot);
        const nw = Math.ceil(Math.abs(ow * cos) + Math.abs(oh * sin));
        const nh = Math.ceil(Math.abs(ow * sin) + Math.abs(oh * cos));
        const out = document.createElement('canvas'); out.width = nw; out.height = nh;
        const ox = out.getContext('2d');
        ox.fillStyle = '#f1ede6'; ox.fillRect(0, 0, nw, nh);
        ox.translate(nw / 2, nh / 2); ox.rotate(rot);
        ox.drawImage(bmp, -ow / 2, -oh / 2, ow, oh);
        if (bmp.close) bmp.close();
        // preferisci png se c'era trasparenza, altrimenti jpeg
        const isPng = /image\/png/i.test(blob.type) || String(dataUrl).indexOf('image/png') >= 0;
        return out.toDataURL(isPng ? 'image/png' : 'image/jpeg', isPng ? undefined : 0.92);
      } catch (e) {
        console.warn('straightenGarmentDataUrl', e);
        return dataUrl;
      }
    }
    function persistWardrobeMeta() {
      const cleanMeta = state.wardrobe.map(({ imageDataUrl, ...meta }) => meta);
      localStorage.setItem(LS_KEYS.WARDROBE, JSON.stringify(cleanMeta));
    }
    async function migrateAndHydrateWardrobe() {
      let migrated = false;
      for (const item of state.wardrobe) {
        if (item.image && !item.imageId) {
          const imgId = 'img_' + item.id;
          await saveImageToIDB(imgId, item.image);
          item.imageId = imgId;
          delete item.image;
          migrated = true;
        }
        if (item.imageId) {
          item.imageDataUrl = await getImageFromIDB(item.imageId);
        }
      }
      if (migrated) {
        persistWardrobeMeta();
      }
      try {
        if (window.StylistaMemory) window.StylistaMemory.hydrateWardrobe(state.wardrobe);
      } catch (e) {}
    }
    function getFilteredWardrobe() {
      const minScore = Number(state.filters.minFitScore);
      const query = String(state.filters.search || '').trim().toLowerCase();
      const tagged = state.wardrobe
        .map((item, idx) => ({ item, idx }))
        .filter(({ item }) => {
          if (!item.macro_category && window.StylistaStandards) window.StylistaStandards.enrich(item, item);
          const itemCat = String(item.macro_category || item.category || '').toLowerCase().trim();
          const itemSubCat = String(item.sub_category || '').toLowerCase();
          const itemColor = String(item.primary_color || '').toLowerCase();
          const itemNote = String(item.suitability_note || '').toLowerCase();
          const itemWarmth = String(item.warmth_level ?? '').trim();
          const itemFitScore = Number(item.body_suitability_score);

          const matchSearch = !query || (
            itemSubCat.includes(query) ||
            String(item.sub_family || '').toLowerCase().includes(query) ||
            itemColor.includes(query) ||
            itemNote.includes(query) ||
            itemCat.includes(query)
          );
          const matchCat = state.filters.category === 'all' || itemCat === state.filters.category;
          const matchFormality = !state.filters.formality || state.filters.formality === 'all' || String(item.formality) === state.filters.formality;
          const matchLayer = !state.filters.layer || state.filters.layer === 'all' || item.layering_role === state.filters.layer;
          const matchWarmth = state.filters.warmth === 'all' || itemWarmth === state.filters.warmth;
          const matchFitScore = state.filters.minFitScore === 'all' || (!Number.isNaN(itemFitScore) && itemFitScore >= minScore);
          return matchSearch && matchCat && matchWarmth && matchFitScore && matchFormality && matchLayer;
        });

      const sortBy = state.filters.sortBy || 'inserted';
      if (sortBy !== 'inserted') {
        tagged.sort((a, b) => {
          if (sortBy === 'fit_desc' || sortBy === 'fit_asc') {
            const valA = Number.isNaN(Number(a.item.body_suitability_score)) ? -Infinity : Number(a.item.body_suitability_score);
            const valB = Number.isNaN(Number(b.item.body_suitability_score)) ? -Infinity : Number(b.item.body_suitability_score);
            if (valA !== valB) return sortBy === 'fit_desc' ? valB - valA : valA - valB;
          } else if (sortBy === 'warmth_desc' || sortBy === 'warmth_asc') {
            const valA = Number.isNaN(Number(a.item.warmth_level)) ? -Infinity : Number(a.item.warmth_level);
            const valB = Number.isNaN(Number(b.item.warmth_level)) ? -Infinity : Number(b.item.warmth_level);
            if (valA !== valB) return sortBy === 'warmth_desc' ? valB - valA : valA - valB;
          }
          return a.idx - b.idx;
        });
      }

      return tagged.map(({ item }) => item);
    }
    function getOutfitEligibleWardrobe(minFitValue, warmthFilterValue = 'all') {
      const hasMinFit = minFitValue !== 'all' && !Number.isNaN(Number(minFitValue));
      const threshold = hasMinFit ? Number(minFitValue) : null;

      return state.wardrobe.filter(item => {
        if (item.availability === 'wash' || item.availability === 'unavailable') return false;
        if (hasMinFit) {
          const score = Number(item.body_suitability_score);
          if (Number.isNaN(score) || score < threshold) return false;
        }
        return matchesWarmthFilter(item, warmthFilterValue);
      });
    }
    function getMissingOutfitItems(outfit, wardrobeList = state.wardrobe) {
      const ids = Array.isArray(outfit?.item_ids) ? outfit.item_ids : [];
      const existingIds = new Set((wardrobeList || []).map(item => item.id));
      return ids.filter(id => !existingIds.has(id));
    }
    function formatMissingItemsNotice(missingIds) {
      if (!Array.isArray(missingIds) || !missingIds.length) return '';
      const label = missingIds.length === 1 ? 'Capo non presente nell\'armadio attuale' : 'Capi non presenti nell\'armadio attuale';
      return `${label}: ${missingIds.join(', ')}.`;
    }
    async function existingWardrobeHashes() {
      const hashes = [];
      const items = (typeof state !== 'undefined' ? state.wardrobe : []) || [];
      for (const it of items.slice(0, 300)) {
        if (it.imageDataUrl) { const h = await perceptualHash(it.imageDataUrl); if (h) hashes.push(h); }
      }
      return hashes;
    }
    async function catalogGarmentWithFreeCollab({ prompt, dataUrl, responseSchema, onProgress }) {

      if(extendedAiEnabled()) {
        try {
          const r=await runExtendedCollaboration({kind:'catalog',prompt,dataUrl,responseSchema,onProgress});
          return {meta:normalizeCatalogMeta(r.data,r.label),usedFallback:r.partial,preSynthesisSummary:r.label};
        } catch (extErr) {
          // Fallback: prova un singolo fornitore visione invece di bloccare la catalogazione
          onProgress?.('Collaborazione multi-AI non disponibile, provo un singolo modello…');
          syncAiSettingsFromInputs();
          const hasOpenRouter = (hasProxy()||Boolean(state.openRouterKey));
          const hasGemini = (hasProxy()||Boolean(state.apiKey));
          if (hasGemini) {
            try {
              const gem = await callGemini({ prompt, dataUrls: [dataUrl], responseSchema });
              return { meta: normalizeCatalogMeta(gem, 'Gemini (fallback) · ' + (state.model||'')), usedFallback: true, preSynthesisSummary: 'Fallback singolo Gemini dopo errore collaborazione: ' + (extErr && extErr.message ? extErr.message : 'nessun contributo') };
            } catch (e2) { /* continua */ }
          }
          if (hasOpenRouter) {
            try {
              const or = await callOpenRouterFree({ prompt, dataUrl, systemPrompt: 'Rispondi ESCLUSIVAMENTE con un JSON valido contenente category, macro_category, sub_family, sub_category, primary_color, warmth_level, formality, fit_cut, fiber, layering_role, body_suitability_score, suitability_note.' });
              return { meta: normalizeCatalogMeta(or, 'OpenRouter (fallback)'), usedFallback: true, preSynthesisSummary: 'Fallback singolo OpenRouter dopo errore collaborazione' };
            } catch (e3) { /* continua */ }
          }
          // Ultimo fallback locale: arricchimento euristico senza AI
          const local = { category: 'top', macro_category: 'top', sub_category: 'Capo da foto', primary_color: 'non rilevato', warmth_level: 3, formality: 2, fit_cut: 'regular', fiber: 'mista', layering_role: 'stand_alone', body_suitability_score: 5, suitability_note: 'Catalogazione locale: le AI non hanno restituito un contributo valido. Modifica i campi a mano.' };
          try { if (window.StylistaStandards) window.StylistaStandards.enrich(local, local); } catch (e) {}
          return { meta: normalizeCatalogMeta(local, 'Locale (senza AI)'), usedFallback: true, preSynthesisSummary: 'Nessuna AI disponibile: scheda creata in locale. ' + (extErr && extErr.message ? extErr.message : '') };
        }
      }

      syncAiSettingsFromInputs();
      const mode = state.collabMode || 'all_available_auto';
      const hasOpenRouter = (hasProxy()||Boolean(state.openRouterKey));
      const hasGemini = (hasProxy()||Boolean(state.apiKey));

      if (!hasOpenRouter && !hasGemini) {
        throw new Error('Per catalogare capi con foto serve OpenRouter (gratis con supporto visione) oppure Gemini.');
      }

      if (mode === 'gemini_only') {
        if (!hasGemini) throw new Error('Modalità Solo Gemini selezionata ma Gemini API Key mancante.');
        onProgress?.('Catalogazione con Gemini...');
        const gem = await callGemini({ prompt, dataUrls: [dataUrl], responseSchema });
        return {
          meta: normalizeCatalogMeta(gem, `Gemini · ${state.model}`),
          usedFallback: false,
          preSynthesisSummary: `• Gemini [${state.model}]: ${gem.sub_category || gem.category} (${gem.primary_color}, calore ${gem.warmth_level}/5, fit ${gem.body_suitability_score}/10)`
        };
      }

      const sysJson = 'Rispondi ESCLUSIVAMENTE con un JSON valido contenente category, macro_category, sub_family, sub_category, primary_color, warmth_level, formality, fit_cut, fiber, layering_role, body_suitability_score, suitability_note.';

      if (mode === 'all_available_auto') {
        const { results, failures, breakdown, usedProvidersLabel } = await runAllAvailableAIs({
          prompt,
          dataUrl,
          systemPrompt: sysJson,
          responseSchema,
          includeTextOnlyProviders: false,
          stageLabel: 'Catalogazione Capo',
          onProgress
        });

        const metas = results.map(r => normalizeCatalogMeta(r.data, `${r.provider} · ${r.model}`));
        const primary = metas[0];
        const avgWarmth = Math.min(5, Math.max(1, Math.round(metas.reduce((acc, m) => acc + m.warmth_level, 0) / metas.length)));
        const avgFormality = Math.min(5, Math.max(1, Math.round(metas.reduce((acc, m) => acc + m.formality, 0) / metas.length)));
        const avgFitScore = Math.min(10, Math.max(1, Math.round(metas.reduce((acc, m) => acc + m.body_suitability_score, 0) / metas.length)));
        const notes = [...new Set(metas.map(m => m.suitability_note).filter(Boolean))];

        const perAiLines = breakdown.map(b => {
          if (b.status === 'ok') {
            return `• ${b.provider} [${b.model}]: ${b.data.sub_category || b.data.category} · ${b.data.primary_color} · calore ${b.data.warmth_level}/5 · fit ${b.data.body_suitability_score}/10`;
          }
          return `• ${b.provider} [${b.model}]: Errore — ${b.error}`;
        }).join('\n');

        return {
          meta: {
            ...primary,
            warmth_level: avgWarmth,
            formality: avgFormality,
            body_suitability_score: avgFitScore,
            suitability_note: notes.join(' | ') || primary.suitability_note,
            catalogSource: results.length > 1 ? `Tutte le AI (${usedProvidersLabel})` : primary.catalogSource
          },
          usedFallback: failures.length > 0,
          preSynthesisSummary: perAiLines
        };
      }

      if (hasOpenRouter) {
        try {
          onProgress?.(`Catalogazione gratuita via OpenRouter (${state.openRouterModel})...`);
          const orRes = await callOpenRouterFree({ prompt, dataUrl, systemPrompt: sysJson });
          if (orRes && (orRes.category || orRes.sub_category || orRes.primary_color)) {
            return {
              meta: normalizeCatalogMeta(orRes, `OpenRouter · ${state.openRouterModel}`),
              usedFallback: false,
              preSynthesisSummary: `• OpenRouter [${state.openRouterModel}]: ${orRes.sub_category || orRes.category} (${orRes.primary_color}, calore ${orRes.warmth_level}/5, fit ${orRes.body_suitability_score}/10)`
            };
          }
          throw new Error('Risposta OpenRouter incompleta.');
        } catch (orErr) {
          if (!hasGemini) {
            throw new Error(`Catalogazione gratuita OpenRouter fallita: ${orErr.message}`);
          }
          onProgress?.('OpenRouter non disponibile per visione/quota: fallback su Gemini...');
          const gem = await callGemini({ prompt, dataUrls: [dataUrl], responseSchema });
          return {
            meta: normalizeCatalogMeta(gem, `Fallback Gemini · ${state.model}`),
            usedFallback: true,
            preSynthesisSummary: `• OpenRouter [${state.openRouterModel}]: Errore — ${orErr.message}\n• Gemini [${state.model}]: ${gem.sub_category || gem.category} (${gem.primary_color}, calore ${gem.warmth_level}/5, fit ${gem.body_suitability_score}/10)`
          };
        }
      }

      onProgress?.('Catalogazione con Gemini (unico provider visione configurato)...');
      const gem = await callGemini({ prompt, dataUrls: [dataUrl], responseSchema });
      return {
        meta: normalizeCatalogMeta(gem, `Gemini · ${state.model}`),
        usedFallback: false,
        preSynthesisSummary: `• Gemini [${state.model}]: ${gem.sub_category || gem.category} (${gem.primary_color}, calore ${gem.warmth_level}/5, fit ${gem.body_suitability_score}/10)`
      };
    }
    function renderWardrobeStats() {
      const el = document.getElementById('wardrobeStats');
      if (!el) return;
      const items = state.wardrobe || [];
      if (!items.length) { el.innerHTML = '<p class="sub">Nessun dato disponibile.</p>'; return; }
      const byCat = {}, byWarmth = {}, byAvail = { disponibili: 0, 'da lavare': 0, 'non disponibili': 0 }, byColor = {};
      for (const it of items) {
        const c = it.category || '-';
        byCat[c] = (byCat[c] || 0) + 1;
        const w = it.warmth_level != null ? it.warmth_level : '-';
        byWarmth[w] = (byWarmth[w] || 0) + 1;
        if (it.availability === 'wash') byAvail['da lavare']++;
        else if (it.availability === 'unavailable') byAvail['non disponibili']++;
        else byAvail.disponibili++;
        const col = (it.primary_color || '-').toLowerCase();
        byColor[col] = (byColor[col] || 0) + 1;
      }
      const topColors = Object.entries(byColor).sort((a,b)=>b[1]-a[1]).slice(0,5);
      const avgFit = items.reduce((s,it)=>s+(it.body_suitability_score||0),0)/items.length;
      const bar = (label, val, max) => `<div class="stat-row"><span class="stat-label">${escapeHtml(label)}</span><span class="stat-bar"><span class="stat-fill" style="width:${max?Math.round(val/max*100):0}%"></span></span><span class="stat-val">${val}</span></div>`;
      let html = `<p class="sub"><strong>${items.length}</strong> capi totali · adeguatezza media <strong>${avgFit.toFixed(1)}/10</strong></p>`;
      html += '<h3 style="margin:8px 0 4px;font-size:.9rem;">Categorie</h3>';
      const maxCat = Math.max(...Object.values(byCat));
      for (const [k,v] of Object.entries(byCat).sort((a,b)=>b[1]-a[1])) html += bar(k, v, maxCat);
      html += '<h3 style="margin:8px 0 4px;font-size:.9rem;">Calore</h3>';
      const maxW = Math.max(...Object.values(byWarmth));
      for (const [k,v] of Object.entries(byWarmth).sort((a,b)=>a[0]-b[0])) html += bar('Livello ' + k, v, maxW);
      html += '<h3 style="margin:8px 0 4px;font-size:.9rem;">Disponibilità</h3>';
      for (const [k,v] of Object.entries(byAvail)) html += bar(k, v, items.length);
      html += '<h3 style="margin:8px 0 4px;font-size:.9rem;">Colori più frequenti</h3>';
      for (const [k,v] of topColors) html += bar(k, v, topColors[0][1]);
      el.innerHTML = html;
    }
    function renderWardrobe() {
      const total = state.wardrobe.length;
      const filtered = getFilteredWardrobe();
      renderWardrobeStats();
      wardrobeCount.textContent = total;
      filterSummary.textContent = `${filtered.length} / ${total} capi visibili`;

      if (!total) {
        wardrobeGrid.innerHTML = '<p class="sub">Nessun capo ancora catalogato.</p>';
        return;
      }

      if (!filtered.length) {
        wardrobeGrid.innerHTML = '<p class="sub">Nessun capo corrisponde ai filtri o alla ricerca.</p>';
        return;
      }

      const viewMode = (document.getElementById('wardrobeViewSelect') || {}).value || 'details';
      wardrobeGrid.dataset.view = viewMode;
      if (viewMode === 'photos' || viewMode === 'icons') {
        const catIcon = { top:'tshirt', bottom:'pants', outerwear:'coat2', shoes:'shoe', full_body:'dress', hat:'hat' };
        const icons = window.stylistaChoiceIcon || {};
        const availLabel = it => it.availability === 'wash' ? 'da lavare' : it.availability === 'unavailable' ? 'non disponibile' : 'disponibile';
        const isIcons = viewMode === 'icons';
        wardrobeGrid.innerHTML = filtered.map(item => {
          const url = safeImageUrl(item.imageDataUrl);
          const name = item.sub_category || item.category || 'Capo';
          const flag = item.availability === 'wash' ? (icons.drop || '') : item.availability === 'unavailable' ? (icons.ban || '') : '';
          return `<button type="button" class="photo-tile${isIcons ? ' photo-tile-icon' : ''}${item.availability === 'wash' || item.availability === 'unavailable' ? ' is-away' : ''}" data-item-id="${escapeHtml(item.id)}" title="${escapeHtml(name)}" aria-label="${escapeHtml(name + ', ' + (item.primary_color || '') + ', ' + availLabel(item) + '. Tocca per modificare')}" onclick="openEditItem(this.dataset.itemId)">`
            + (url ? `<img src="${escapeHtml(url)}" alt="" loading="lazy" />` : `<span class="pt-empty">${icons[catIcon[item.category]] || ''}</span>`)
            + (isIcons ? `<span class="pt-label">${escapeHtml(name)}</span>` : `<span class="pt-cat">${icons[catIcon[item.category]] || ''}</span>`)
            + (flag ? `<span class="pt-flag">${flag}</span>` : '')
            + `</button>`;
        }).join('');
        return;
      }
      wardrobeGrid.innerHTML = filtered.map(item => {
        const fitN = Number(item.body_suitability_score);
        const fitBadge = (item.body_suitability_score !== null && item.body_suitability_score !== undefined && item.body_suitability_score !== '' && !Number.isNaN(fitN)) ? `<span class="badge">Fit ${fitN}/10</span>` : '';
        const away = item.availability === 'wash' ? 'Da lavare' : item.availability === 'unavailable' ? 'Non disponibile' : '';
        const colorLabel = prettyLabel(item.primary_color, '');
        const noteTxt = sanitizeSummary(item.suitability_note || '', '');
        return `
        <div class="item-card">
          <img src="${escapeHtml(safeImageUrl(item.imageDataUrl))}" alt="${escapeHtml(item.sub_category || item.category)}" />
          <div class="item-body">
            <div>
              <strong>${escapeHtml(item.sub_category || item.category)}</strong>
              <div class="item-tags">
                ${colorLabel ? `<span class="badge">${escapeHtml(colorLabel)}</span>` : ''}
                ${away ? `<span class="badge badge-warn">${away}</span>` : ''}
              </div>
              <details class="item-more">
                <summary>Dettagli e azioni</summary>
                <div class="item-tags">${window.StylistaStandards.itemBadges(item)}${fitBadge}</div>
                ${noteTxt ? `<p class="sub">${escapeHtml(noteTxt)}</p>` : ''}
                <div class="card-actions">
                  <button type="button" class="secondary" data-item-id="${escapeHtml(item.id)}" onclick="openEditItem(this.dataset.itemId)">Modifica</button>
                  <button type="button" class="danger" data-item-id="${escapeHtml(item.id)}" onclick="deleteItem(this.dataset.itemId)">Rimuovi</button>
                </div>
              </details>
            </div>
          </div>
        </div>`;
      }).join('');
    }
    async function catalogAndStoreGarment(dataUrl, shouldRemoveBg, indexTag, statusEl, prefixMsg = '') {
      const fingerprint=await imageFingerprint(dataUrl);
      if(fingerprint&&state.wardrobe.some(item=>item.sourceFingerprint===fingerprint))return {duplicate:true,bgFallback:false,usedFallback:false};
      let processedUrl = dataUrl;
      let bgFallback = false;

      // Raddrizza capi storti prima di catalogare / rimuovere sfondo
      try {
        setStatus(statusEl, `${prefixMsg}Allineo il capo ${indexTag}...`);
        processedUrl = await straightenGarmentDataUrl(processedUrl);
      } catch (stErr) { console.warn('Straighten skip', stErr); }

      if (shouldRemoveBg) {
        setStatus(statusEl, `${prefixMsg}Rimozione sfondo ${indexTag}...`);
        try {
          processedUrl = await removeBackgroundFromDataUrl(processedUrl);
        } catch (bgErr) {
          console.warn('Background removal fallback:', bgErr);
          bgFallback = true;
        }
      }

      const profileContext = state.profile
        ? JSON.stringify(state.profile)
        : 'Profilo non ancora impostato: valuta vestibilità standard.';

      const prompt = `Cataloga questo capo d'abbigliamento ignorando lo sfondo.
Profilo fisico utente: ${profileContext}
Restituisci un JSON con:
- category (top | bottom | outerwear | shoes | full_body | hat | accessories | intimo — regole: full_body per smoking/tuxedo, completi, tute intere, abiti, jumpsuit, salopette; hat per cappelli, berretti; accessories per sciarpe, cinture, cravatte, borse, guanti; intimo per slip, boxer, reggiseno, calze, collant, maglie termiche)
${window.StylistaStandards.promptBlock()}
- primary_color
- warmth_level (1 = Molto Fresco >28°C, 2 = Leggero 22-28°C, 3 = Intermedio 15-22°C, 4 = Caldo 5-15°C, 5 = Termico <5°C)
- formality (1 = Sportivo/Casa, 2 = Casual, 3 = Smart Casual, 4 = Business Casual, 5 = Formale/Cerimonia)
- fit_cut (slim = Slim/Aderente | regular = Regular/Standard | oversize = Relaxed/Oversize)
- Armocromia (Guida Catalogazione): considera sottotono, valore, contrasto, intensità della palette (color_season). Colori vicino al viso (camicie, giacche, cravatte, sciarpe) devono appartenere alla palette stagionale; capo fuori palette ammesso solo nella parte bassa. Nero puro solo per Inverno; altre stagioni bilanciare con punto di bianco vicino al viso (bianco latte Estate, panna Autunno, avorio Primavera).
- Palette: Inverno (nero, bianco ottico, blu notte, grigio antracite, borgogna, verde smeraldo, rosso ciliegia, blu reale; argento/oro bianco/platino), Estate (blu avio, grigio perla, tortora freddo, bianco latte, azzurro polvere, rosa cipria, lavanda, verde salvia; argento satinato/oro bianco), Autunno (cammello, testa di moro, verde oliva, verde bosco, terracotta, senape, ottanio, bianco panna; oro giallo/bronzo/rame/ottone), Primavera (beige caldo, avorio, blu navy luminoso, corallo, pesca, verde mela, turchese, giallo girasole; oro giallo/oro rosa).
- fiber (naturale_estiva = cotone/lino | naturale_invernale = lana/cashmere | sintetica_tecnica = poliestere/nylon/Gore-Tex | mista)
- layering_role (base = a contatto con la pelle | mid_layer = isolamento termico | outer_layer = protezione esterna | stand_alone = pezzo unico)
- body_suitability_score (1-10 rispetto al profilo)
- suitability_note (max 12 parole).`;

      const { meta, usedFallback, preSynthesisSummary } = await catalogGarmentWithFreeCollab({
        prompt,
        dataUrl: processedUrl,
        responseSchema: ITEM_CATALOG_SCHEMA,
        onProgress: (msg) => setStatus(statusEl, `${prefixMsg}${msg} (${indexTag})`)
      });

      const itemId = 'item_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
      const imageId = 'img_' + itemId;
      await saveImageToIDB(imageId, processedUrl);
      const thumbUrl = await (typeof makeThumb === 'function' ? makeThumb : window.makeThumb)(processedUrl, 256, 0.6).catch(() => processedUrl);

      state.wardrobe.push({
        id: itemId,
        imageId,
        imageDataUrl: thumbUrl,
        sourceFingerprint:fingerprint,
        availability:'available',
        ...meta
      });
      try{persistWardrobeMeta();}catch(err){state.wardrobe.pop();try{await deleteImageFromIDB(imageId);}catch{}throw err;}
      renderWardrobe();
      renderSavedOutfits();
      try{window.stylistaOnItemAdded&&window.stylistaOnItemAdded(state.wardrobe[state.wardrobe.length-1]);}catch(e){}

      return { bgFallback, usedFallback, source: meta.catalogSource, preSynthesisSummary };
    }
    function normalizeDetectedGarments(raw) {
      if(!Array.isArray(raw)) throw new Error('Risposta senza lista garments.');
      return raw.slice(0,100).flatMap(g=>{
        const box=g?.box_2d;
        if(!Array.isArray(box)||box.length!==4||box.some(v=>typeof v!=='number'||!Number.isFinite(v)||v<0||v>1000)) return [];
        if(box[2]<=box[0]||box[3]<=box[1]) return [];
        return [{label:String(g.label||'Capo').slice(0,120),category:(window.stylistaInferCategory&&window.stylistaInferCategory(String(g.label||'')))||(['top','bottom','outerwear','shoes','full_body','hat'].includes(g.category)?g.category:'top'),box_2d:box}];
      });
    }
    function garmentBoxIoU(a,b) {
      const [ay,ax,ay2,ax2]=a,[by,bx,by2,bx2]=b;
      const intersection=Math.max(0,Math.min(ax2,bx2)-Math.max(ax,bx))*Math.max(0,Math.min(ay2,by2)-Math.max(ay,by));
      return intersection/((ax2-ax)*(ay2-ay)+(bx2-bx)*(by2-by)-intersection||1);
    }
    function mergeGarmentDetections(lists) {
      const merged=[];
      for(const {provider,garments} of lists) for(const garment of garments) {
        if(merged.some(g=>g.detectedBy.includes(provider)&&g.category===garment.category&&garmentBoxIoU(g.box_2d,garment.box_2d)>0.9)) continue;
        let best=null,score=0.45;
        for(const existing of merged) {
          if(existing.detectedBy.includes(provider)||existing.category!==garment.category) continue;
          const overlap=garmentBoxIoU(existing.box_2d,garment.box_2d);
          if(overlap>score) {best=existing;score=overlap;}
        }
        if(best) best.detectedBy.push(provider);
        else merged.push({...garment,detectedBy:[provider]});
      }
      return merged.map(g=>({...g,confirmed:g.detectedBy.length>1}));
    }
    async function detectGarmentsCollaborative(sceneUrl,prompt,responseSchema,onProgress) {
      syncAiSettingsFromInputs();
      if(!document.getElementById('allowAiTransfer').checked) throw new Error('Autorizza prima l’invio ai servizi AI.');
      const providers=[];
      if(hasProxy()||state.apiKey) providers.push({name:'Gemini',model:state.model,call:()=>callGemini({prompt,dataUrls:[sceneUrl],responseSchema})});
      if(hasProxy()||state.openRouterKey) providers.push({name:'OpenRouter',model:state.openRouterModel,call:()=>callOpenRouterFree({prompt,dataUrl:sceneUrl})});
      if(!providers.length) throw new Error('Serve Gemini o un modello OpenRouter compatibile con immagini.');
      onProgress?.('Rilevamento indipendente: '+providers.map(p=>p.name).join(' + ')+'…');
      const logs=[],lists=[];
      const runOne=async p=>{
        try {
          const data=await p.call();const garments=normalizeDetectedGarments(data?.garments);
          lists.push({provider:p.name,garments});
          logs.push({provider:p.name,model:p.model,status:'ok',stage:'Rilevamento visivo',data:{garments}});
        } catch(err) {logs.push({provider:p.name,model:p.model,status:'error',stage:'Rilevamento visivo',error:err.message});}
      };
      // Quota condivisa: con il proxy si usa un fornitore alla volta e ci si ferma al primo che risponde.
      if(hasProxy()){for(const p of providers){await runOne(p);if(lists.length)break;}}
      else await Promise.all(providers.map(runOne));
      // Keep merge results deterministic regardless of network completion order.
      lists.sort((a,b)=>a.provider.localeCompare(b.provider));
      if(!lists.length) {
        document.getElementById('extendedAiLog').textContent=JSON.stringify(logs,null,2);
        throw new Error('Nessun rilevamento valido. '+logs.map(l=>l.provider+': '+l.error).join(' | ').slice(0,500));
      }
      const garments=mergeGarmentDetections(lists);
      const confirmed=garments.filter(g=>g.confirmed).length;
      const summary=logs.map(l=>l.provider+': '+(l.status==='ok'?l.data.garments.length+' rilevamenti validi':l.error)).join('\n')+'\nCorrispondenze geometriche tra fornitori: '+confirmed+'. Non sono garanzie di correttezza: controlla tutti i ritagli.';
      document.getElementById('extendedAiLog').textContent=summary+'\n\n'+JSON.stringify(logs,null,2);
      state.lastIndividualAiResponses=logs;renderIndividualAiResponses(logs);
      return {garments,summary,sourceTag:lists.length>1?'Rilevamenti combinati':'Un solo rilevamento riuscito; nessuna verifica incrociata'};
    }
