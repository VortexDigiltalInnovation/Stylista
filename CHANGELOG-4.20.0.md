# Stylista 4.20.0 — Style Memory (locale)

## Novità

- **Style Memory** (`js/style-memory.js`): motore locale di memoria e ranking.
  - Tiene traccia di usi, accettazioni, rifiuti e salvataggi per ogni capo.
  - Calcola un punteggio dinamico (recency, frequenza, preferenze, sottoutilizzo).
  - Impara preferenze implicite (colori, formalità, fit) senza chiamate AI.
  - API: `recordOutfitSaved`, `recordFeedback`, `recordWorn`, `getItemScore`, `getUnderusedItems`, `rankItems`, `getPreferences`.

- Integrazione automatica:
  - Quando salvi un outfit generato → aggiorna la memoria.
  - Quando importi outfit → aggiorna la memoria.
  - All’avvio → hydrate dei capi esistenti.

## Cosa abilita (prossimi passi facili)

- “Indossa di più” (capi sottoutilizzati)
- Outfit del giorno locale-first (poco o zero AI)
- Feedback Mi piace / Non mi piace
- Capsule settimanale

## Note

- Zero impatto sulle quote AI gratuite.
- Dati in `localStorage` (`stylista_style_memory_v1`, `stylista_style_prefs_v1`).
- Compatibile con export/import esistenti.
- Cache service worker aggiornata a `stylista-shell-v159-4.20.0`.
