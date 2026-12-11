# Stylista 4.20.1 — Style Memory + UI

## Novità rispetto a 4.20.0

### Interfaccia visibile
- **Card “Indossa di più”** in Home: mostra i capi sottoutilizzati con quanti giorni/volte e un pulsante “Usa in un look”.
- **Feedback su ogni outfit generato**:
  - ♥ Mi piace
  - ✕ Non fa per me
  - “Indossato”
- Toast di conferma leggeri.
- Stili coerenti con il tema chiaro/scuro dell’app.

### Tecnico
- Nuovo `js/style-memory-ui.js`
- Gli outfit-card espongono `data-item-ids` e i pezzi `data-item-id` per un feedback affidabile
- Service Worker cache `stylista-shell-v160-4.20.1`

## Come provarlo subito
1. Aggiungi alcuni capi e salva 1-2 outfit (o genera e salva).
2. Torna in **Oggi**: dopo un po’ di uso compare la card “Indossa di più”.
3. Genera un outfit e usa i pulsanti ♥ / ✕ / Indossato sotto la card.
4. In console: `StylistaMemory.getPreferences()` e `StylistaMemoryUI.refresh()`.
