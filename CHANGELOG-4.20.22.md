# Stylista 4.20.22

- **Profilo**: nuova scheda «Il tuo nome» (minimo 2 lettere, Invio per salvare). Home e saluto si aggiornano subito.
- **Voce**: se l'elenco delle voci del telefono arriva in ritardo, l'app aspetta (max ~0,9 s) e sceglie una voce italiana (it-IT, locale se possibile) invece di partire con la voce predefinita.
- **Test**: `tests/onboarding.py` verifica passo nome, blocco nome vuoto/1 lettera, saluto vocale = solo saluto + nome, voce italiana con voci in ritardo, nessun saluto doppio, cambio nome dal Profilo.
