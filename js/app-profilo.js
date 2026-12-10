// Funzioni "profilo" separate da app.js: si caricano prima di app.js.
    function normalizeProfileData(raw, fallbackFitPref = 'regular', sourceLabel = '') {
      const rules = Array.isArray(raw?.styling_rules)
        ? raw.styling_rules.map(r => String(r || '').trim()).filter(Boolean)
        : [];
      const out = {
        body_shape: String(raw?.body_shape || 'non_definita').trim(),
        color_season: String(raw?.color_season || 'non_definita').trim(),
        fit_preference: String(raw?.fit_preference || fallbackFitPref || 'regular').trim(),
        summary: String(raw?.summary || '').trim(),
        styling_rules: rules,
        profileSource: sourceLabel || ''
      };
      if (raw && raw.face && typeof raw.face === 'object') out.face = raw.face;
      return out;
    }
    async function analyzeProfileWithFreeCollab({ prompt, dataUrl, responseSchema, fallbackFitPref, onProgress }) {

      if(extendedAiEnabled()) {
        const r=await runExtendedCollaboration({kind:'profile',prompt,dataUrl,responseSchema,onProgress});
        return {profile:normalizeProfileData(r.data,fallbackFitPref,r.label),usedFallback:r.partial,preSynthesisSummary:r.label};
      }

      syncAiSettingsFromInputs();
      const mode = state.collabMode || 'all_available_auto';
      const hasOpenRouter = (hasProxy()||Boolean(state.openRouterKey));
      const hasGemini = (hasProxy()||Boolean(state.apiKey));

      if (!hasOpenRouter && !hasGemini) {
        throw new Error('Per analizzare la foto profilo serve OpenRouter (gratis con supporto visione) oppure Gemini.');
      }

      if (mode === 'gemini_only') {
        if (!hasGemini) throw new Error('Modalità Solo Gemini selezionata ma Gemini API Key mancante.');
        onProgress?.('Analisi profilo con Gemini...');
        const gem = await callGemini({ prompt, dataUrls: [dataUrl], responseSchema });
        return {
          profile: normalizeProfileData(gem, fallbackFitPref, `Gemini · ${state.model}`),
          usedFallback: false,
          preSynthesisSummary: `• Gemini [${state.model}]: OK`
        };
      }

      const sysJson = 'Rispondi ESCLUSIVAMENTE con un JSON valido contenente body_shape, color_season, fit_preference, summary e styling_rules (array di stringhe).';

      if (mode === 'all_available_auto') {
        const { results, failures, breakdown, usedProvidersLabel } = await runAllAvailableAIs({
          prompt,
          dataUrl,
          systemPrompt: sysJson,
          responseSchema,
          includeTextOnlyProviders: false,
          stageLabel: 'Profilo Fisico',
          onProgress
        });

        const normalizedList = results.map(r => normalizeProfileData(r.data, fallbackFitPref, `${r.provider} · ${r.model}`));
        const first = normalizedList[0];
        const mergedRules = [...new Set(normalizedList.flatMap(p => p.styling_rules))];
        const combinedSummary = normalizedList.length > 1
          ? normalizedList.map((p, idx) => `[${results[idx].provider}] ${p.summary}`).filter(Boolean).join(' ')
          : first.summary;

        const mergedProfile = {
          body_shape: first.body_shape,
          color_season: first.color_season,
          fit_preference: first.fit_preference,
          summary: combinedSummary || first.summary,
          styling_rules: mergedRules.slice(0, 6),
          profileSource: `Tutte le AI (${usedProvidersLabel})`
        };

        return {
          profile: mergedProfile,
          usedFallback: failures.length > 0,
          preSynthesisSummary: formatPreSynthesisSummary(breakdown)
        };
      }

      if (hasOpenRouter) {
        try {
          onProgress?.(`Analisi profilo gratuita via OpenRouter (${state.openRouterModel})...`);
          const orRes = await callOpenRouterFree({ prompt, dataUrl, systemPrompt: sysJson });
          if (orRes && (orRes.body_shape || orRes.color_season || orRes.summary)) {
            return {
              profile: normalizeProfileData(orRes, fallbackFitPref, `OpenRouter · ${state.openRouterModel}`),
              usedFallback: false,
              preSynthesisSummary: `• OpenRouter [${state.openRouterModel}]: OK`
            };
          }
          throw new Error('Risposta OpenRouter profilo incompleta.');
        } catch (orErr) {
          if (!hasGemini) {
            throw new Error(`Analisi profilo gratuita OpenRouter fallita: ${orErr.message}`);
          }
          onProgress?.('OpenRouter non disponibile per visione/quota profilo: fallback su Gemini...');
          const gem = await callGemini({ prompt, dataUrls: [dataUrl], responseSchema });
          return {
            profile: normalizeProfileData(gem, fallbackFitPref, `Fallback Gemini · ${state.model}`),
            usedFallback: true,
            preSynthesisSummary: `• OpenRouter [${state.openRouterModel}]: Errore — ${orErr.message}\n• Gemini [${state.model}]: OK (fallback)`
          };
        }
      }

      onProgress?.('Analisi profilo con Gemini (unico provider visione configurato)...');
      const gem = await callGemini({ prompt, dataUrls: [dataUrl], responseSchema });
      return {
        profile: normalizeProfileData(gem, fallbackFitPref, `Gemini · ${state.model}`),
        usedFallback: false,
        preSynthesisSummary: `• Gemini [${state.model}]: OK`
      };
    }
    function renderProfile() {
      const card = document.getElementById('profileResultCard');
      const summary = document.getElementById('profileSummary');
      const pre = document.getElementById('profileJson');
      if (!state.profile) {
        if (card) card.style.display = 'none';
        try { renderThreadCard(); } catch (e) {}
        return;
      }
      if (card) card.style.display = 'block';
      const p = state.profile;
      const face = p.face || {};
      const faceBadges = [
        prettyLabel(face.shape, '') && `Viso: ${prettyLabel(face.shape)}`,
        prettyLabel(face.undertone, '') && `Sottotono: ${prettyLabel(face.undertone)}`,
        prettyLabel(face.contrast, '') && `Contrasto: ${prettyLabel(face.contrast)}`,
        prettyLabel(face.eyeShape, '') && `Occhi: ${prettyLabel(face.eyeShape)}`,
        prettyLabel(face.lipFullness, '') && `Labbra: ${prettyLabel(face.lipFullness)}`,
        prettyLabel(face.hairValue, '') && `Capelli: ${prettyLabel(face.hairValue)}${prettyLabel(face.hairTemp, '') ? ' · ' + prettyLabel(face.hairTemp) : ''}`
      ].filter(Boolean);
      const cleanSummary = sanitizeSummary(p.summary, p.gender || (document.body && document.body.dataset.persona) || '');
      if (summary) summary.innerHTML = `
        ${faceBadges.length ? `<div class="pf-badges">${faceBadges.map(b => `<span class="badge">${escapeHtml(b)}</span>`).join('')}</div>` : ''}
        ${cleanSummary ? `<p class="profile-summary-text">${escapeHtml(cleanSummary)}</p>` : ''}
        ${Array.isArray(p.styling_rules) && p.styling_rules.length
          ? `<details class="profile-rules"><summary>Regole di stile (${p.styling_rules.length})</summary><ul>${p.styling_rules.map(r => `<li>${escapeHtml(sanitizeSummary(r, ''))}</li>`).join('')}</ul></details>`
          : ''}
      `;
      if (pre) pre.textContent = JSON.stringify(p, null, 2);
      // sincronizza select con profilo salvato
      try {
        const fit = document.getElementById('fitPrefSelect');
        if (fit && p.fit_preference) fit.value = String(p.fit_preference).toLowerCase().includes('slim') ? 'slim' : (String(p.fit_preference).toLowerCase().includes('relax') || String(p.fit_preference).toLowerCase().includes('over') ? 'relaxed' : 'regular');
        const bs = document.getElementById('bodyShapeSelect');
        if (bs && p.body_shape && [...bs.options].some(o => o.value === p.body_shape)) bs.value = p.body_shape;
      } catch (e) {}
      try { renderThreadCard(); } catch (e) {}
    }
    function italianColorName(r,g,b){
      const mx=Math.max(r,g,b)/255,mn=Math.min(r,g,b)/255,l=(mx+mn)/2,d=mx-mn;
      const sat=d===0?0:d/(1-Math.abs(2*l-1));
      let h=0;if(d){const R=r/255,G=g/255,B=b/255;h=mx===R?((G-B)/d)%6:mx===G?(B-R)/d+2:(R-G)/d+4;h=(h*60+360)%360;}
      if(l<0.14)return 'nero';
      if(l>0.9&&sat<0.35)return 'bianco';
      if(sat<0.12)return l<0.35?'grigio scuro':l>0.7?'grigio chiaro':'grigio';
      const light=l<0.3?' scuro':l>0.72?' chiaro':'';
      if(h<15||h>=345)return (sat<0.5&&l<0.4?'bordeaux':'rosso')+(l>0.72?' chiaro':'');
      if(h<40)return l<0.4?'marrone':(sat<0.5&&l>0.55?'beige':'arancione');
      if(h<65)return (l>0.6&&sat<0.55)?'beige':'giallo'+light;
      if(h<165)return 'verde'+light;
      if(h<200)return 'turchese';
      if(h<255)return (l<0.3?'blu navy':'blu'+light);
      if(h<290)return 'viola'+light;
      return l>0.65?'rosa':'fucsia';
    }
    async function dominantColorFromFile(file){
      const bmp=await createImageBitmap(file);const s=64,c=document.createElement('canvas');c.width=c.height=s;
      const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(bmp,0,0,s,s);if(bmp.close)bmp.close();
      const d=x.getImageData(16,16,32,32).data;let r=0,g=0,b=0,n=0;
      for(let i=0;i<d.length;i+=4){if(d[i+3]<200)continue;r+=d[i];g+=d[i+1];b+=d[i+2];n++;}
      return n?italianColorName(Math.round(r/n),Math.round(g/n),Math.round(b/n)):'';
    }
