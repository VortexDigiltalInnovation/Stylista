# Stylista 4.20.20 — Nome nell'avvio guidato

## Fix
- **Avvio guidato**: aggiunto il passo «Come ti chiami?» come primo passo (obbligatorio al primo avvio, minimo 2 caratteri, invio da tastiera supportato). Il nome è lo stesso usato dall'agente del mattino e dai comandi vocali (`stylista_user_name_v1`).
- **Benvenuto vocale**: ora dice solo saluto + nome (es. «Buongiorno, Marco.»), senza outfit, meteo o altre frasi. Vale per il saluto automatico del giorno e per la conferma del nome in Home.
- Il saluto vocale automatico non parte finché non c'è un nome; dopo il passo nome non viene ripetuto lo stesso giorno.
- Numerazione dei passi dell'avvio guidato calcolata in automatico.
