/* Stylista 3.9 · voce «Aggiornamenti»: versione, controllo nuova versione, pulizia cache, novità. */
(function () {
  'use strict';
  const VERSION = '4.37.0-hub';
  const LOG = [
    { v: '4.37.0-hub', date: '28 dicembre 2026', items: ['Occhiali: niente riga sul ponte; foto importate con bordi morbidi, lenti più trasparenti e colori della foto invariati', 'Stilista: occasione senza contraddizioni'] },
    { v: '4.36.0-hub', date: '27 dicembre 2026', items: ['Stilista: il campo di scrittura resta sopra la tastiera'] },
    { v: '4.35.0-hub', date: '27 dicembre 2026', items: ['Stilista: campo fisso in basso, Annulla ferma davvero la richiesta, risposta senza AI basata sui tuoi capi'] },
    { v: '4.34.0-hub', date: '27 dicembre 2026', items: ['Stilista: prima Groq, e se un’AI non risponde entro 25 secondi si passa alla successiva'] },
    { v: '4.33.0-hub', date: '26 dicembre 2026', items: ['Nuova icona per il pulsante Stilista'] },
    { v: '4.32.0-hub', date: '26 dicembre 2026', items: ['Chiedi allo stilista accetta anche risposte in testo semplice', 'Occhiali: cinque montature da foto reali'] },
    { v: '4.29.0-hub', date: '26 dicembre 2026', items: ['Occhiali: sette montature fotografiche', 'Aggiunta l’icona Occhiali'] },
    { v: '4.28.0-hub', date: '26 dicembre 2026', items: ['Pulizia interna di Armadio e Prova capi'] },
    { v: '4.27.0-hub', date: '25 dicembre 2026', items: ['Pulizia interna di Oggi e Trucco'] },
    { v: '4.26.0-hub', date: '25 dicembre 2026', items: ['Pulizia interna: meno correzioni applicate a ogni avvio'] },
    { v: '4.25.0-hub', date: '25 dicembre 2026', items: ['Stato dell’AI in Impostazioni ed errori più chiari', 'Occhiali: aste che spariscono sotto i capelli e ombra sul naso'] },
    { v: '4.24.0-hub', date: '25 dicembre 2026', items: ['Occhiali disegnati più realistici: spessori veri, musetti, aste, naselli, acetato e metallo, riflessi sulle lenti'] },
    { v: '4.23.1-hub', date: '25 dicembre 2026', items: ['Il campo del token AI è visibile anche con un account invitato', 'Il token inserito a mano ha la precedenza sulla sessione'] },
    { v: '4.23.0-hub', date: '21 dicembre 2026', items: ['Cambio colore: tinge solo i vestiti, non pelle, capelli e sfondo', 'Prova: i colori sono sempre sotto la foto e usano la zona scelta in alto (Superiore, Inferiore, Corpo intero); scheda «Materiale» più semplice', 'Oggi: avviso di installazione compatto e chiudibile, niente blocchi vuoti (un solo invito ad aggiungere i capi), senza «Prova con l\'AI» e senza il campo nome (si imposta in Profilo)', 'Trucco: «Trucco di oggi» ora in «Consulenza & ricetta»; «Prova su foto» è solo caricamento e prova', 'Tolto l\'invito «Installa l\'app» da Oggi: l\'installazione resta solo in Profilo, Impostazioni e dati', 'Tinta capelli: i rossi scuri (es. «Rosso mogano») non escono più arancioni e chiari, la media resta quella del campione', 'Barra in basso con icone nuove (sole, gruccia, specchio, profilo), niente più emoji: tutte le icone sono disegnate; avviso di installazione solo quando serve davvero', 'Stile unico: titoli in Bodoni, testi in Jost, sei misure di testo, tre toni di oro e colori di stato coerenti in chiaro e scuro', 'Profilo: «Cosa ha imparato» e «Tour guidato» ripiegati in fondo, «Modifica e analisi» chiuso: la pagina è circa metà'] },
    { v: '4.23.0-hub', date: '20 dicembre 2026', items: ['Gesto Indietro di Android: chiude la finestra o il pannello aperto invece di cambiare schermata'] },
    { v: '4.23.0-hub', date: '20 dicembre 2026', items: ['Ponte con Jarvis v2: riepilogo sempre aggiornato, esito delle azioni, più affidabile all’apertura'] },
    { v: '4.23.0-hub', date: '20 dicembre 2026', items: ['Versione «hub»: collegata a Jarvis (Super AI Hub), nessun altro cambiamento'] },
    { v: '4.22.53', date: '19 dicembre 2026', items: ['Capelli: il tono della fronte AI si corregge per pixel (pelle chiara e poco satura) anche dove sale molto sopra l’ovale del viso; niente blocchi o bordi netti'] },
    { v: '4.22.52', date: '19 dicembre 2026', items: ['Capelli: la fronte generata dall’AI (sopra le sopracciglia) viene riportata al tono della pelle vera: meno schiarita e meno rosata'] },
    { v: '4.22.51', date: '19 dicembre 2026', items: ['Occhiali: frammenti chiari sul bordo interno delle lenti (101901) tornano scuri'] },
    { v: '4.22.50', date: '19 dicembre 2026', items: ['Occhiali più reali: bordi morbidi come la foto, ombra ampia e ombra di contatto sul volto, riflesso di luce e dominante dell’ambiente sulla montatura, lenti più trasparenti'] },
    { v: '4.22.49', date: '19 dicembre 2026', items: ['Tinta capelli: incluse nella correzione anche le ciocche rosso scuro (prima restavano mogano sulla sommità e in basso)'] },
    { v: '4.22.48', date: '19 dicembre 2026', items: ['Tinta capelli: via i tagli netti (rettangolo a sinistra, taglio verticale a destra), chiusi i buchi della maschera, più luce e ombra nei capelli ricolorati (meno effetto «dipinto»)'] },
    { v: '4.22.47', date: '19 dicembre 2026', items: ['Tinta capelli: se l’AI genera capelli rame/rossi la correzione ora copre tutta la chioma (prima ricolorava solo poche ciocche) e porta davvero al biondo scelto'] },
    { v: '4.22.46', date: '19 dicembre 2026', items: ['Occhiali: provati sulle foto vere (98844 e 101901). Via stanghette nelle lenti, ganci e stanghette ripiegate sopra la montatura, riflessi sotto; borchie e lucido del bordo non si bucano più'] },
    { v: '4.22.53', date: '18 dicembre 2026', items: ['Occhiali con foto: alla scansione si tolgono cerniere e stanghette che sporgono, riflessi sotto le lenti e stanghette viste in trasparenza; la montatura viene ricentrata'] },
    { v: '4.22.53', date: '18 dicembre 2026', items: ['Tinta capelli: il biondo non diventa più rosa/salmone (colore finale calcolato e dato all’AI, correzione locale anche sulle ciocche laterali)', 'Occhiali con foto: via i riflessi sotto le lenti, lenti leggermente trasparenti per integrarsi col viso'] },
    { v: '4.22.53', date: '17 dicembre 2026', items: ['Tinta capelli scura: niente più chiazze chiare su fronte, collo e spalle'] },
    { v: '4.22.41', date: '17 dicembre 2026', items: ['Home: banner «Il look di oggi» con i pezzi scelti e i colori del trucco', 'Avatar del Profilo in alto, saluto più compatto con il meteo a destra'] },
    { v: '4.22.40', date: '16 dicembre 2026', items: ['Home riordinata: saluto con data, nome e meteo; «Il look di oggi» come blocco principale; «Prova con l\'AI»', 'Saluto al maschile o al femminile secondo il Profilo', 'Le azioni secondarie sono in «Altre opzioni»', 'Anteprima colore dei capi: ora il capo cambia davvero colore'] },
    { v: '4.22.7', date: '13 dicembre 2026', items: ['Capelli: riga «Si applica: taglio · colore %» e intensità della tinta rispettata', 'Tolta la correzione attaccatura che lasciava un blocco sulla fronte'] },
    { v: '4.22.6', date: '13 dicembre 2026', items: ['Tinta capelli: la applica l\'AI, l\'app corregge solo se il colore esce lontano dallo swatch'] },
    { v: '4.22.5', date: '13 dicembre 2026', items: ['Tinta capelli più naturale: niente più chiari bruciati e meno sbavature sulla pelle'] },
    { v: '4.22.4', date: '13 dicembre 2026', items: ['Musica di sottofondo: ora è un brano che cambia (accordi, arpeggi, melodia), non più un solo suono'] },
    { v: '4.22.3', date: '13 dicembre 2026', items: ['Capelli: la tinta scelta ora corrisponde al colore dello swatch', 'Capelli: l\'attaccatura non viene più alzata dall\'AI'] },
    { v: '4.22.1', date: '13 dicembre 2026', items: ['Sera + Casual ora dà un outfit casual serale', 'Col gelo niente più vestitini leggeri né camicia sotto l\'abito', 'Smoking riconosciuto meglio, colori in italiano e pallini «E se fosse…» visibili'] },
    { v: '4.22.0', date: '13 dicembre 2026', items: ['Motore outfit rivisto: abito completo con camicia e cravatta, colori e fantasie più intelligenti, cintura in tinta con le scarpe', 'Il motore impara dai tuoi gusti e dagli outfit salvati', 'Corretti gilet, pantaloni chino/cargo e capi da casa proposti fuori contesto'] },
    { v: '4.21.5', date: '12 dicembre 2026', items: ['Avvio guidato: chiede sempre il nome'] },
    { v: '4.21.4', date: '12 dicembre 2026', items: ['Avvio guidato: scegli sempre tra Uomo e Donna'] },
    { v: '4.21.3', date: '12 dicembre 2026', items: ['Capi di base con foto vere'] },
    { v: '4.21.2', date: '12 dicembre 2026', items: ['Editor trucco: Salva non copre più le altre icone', 'Capi di base: una foto per ciascun capo'] },
    { v: '4.21.1', date: '12 dicembre 2026', items: [
      'Grafica uniformata: stessi angoli e stessi pulsanti in tutta l\u2019app',
      'Copertina più compatta e intestazione che non esce più dallo schermo'
    ] },
    { v: '4.21.0', date: '12 dicembre 2026', items: [
      'Nuova veste couture: nero, avorio e oro, con copertina nella Home',
      'Apertura a sipario e comparsa animata delle schede',
      'Nuovo taglio o barba: rivelazione prima/dopo'
    ] },
    { v: '4.20.31', date: '12 dicembre 2026', items: [
      'Nuova grafica: sfondo avorio, schede arrotondate, accenti colorati',
      'Scelta dei colori con rettangoli smussati al posto dei tondi'
    ] },
    { v: '4.20.30', date: '12 dicembre 2026', items: [
      'Barba e baffi: foto al posto dei disegni per tutti i 17 stili',
      'Senza barba: la pelle rasata riprende colore e grana',
      'Barba: all\u2019AI va solo il viso, per avere più dettaglio; meno sbordature sulle guance'
    ] },
    { v: '4.20.29', date: '12 dicembre 2026', items: [
      'Barba: le labbra restano quelle della tua foto',
      'La nota sotto i pulsanti non viene più tagliata'
    ] },
    { v: '4.20.28', date: '12 dicembre 2026', items: [
      'Taglio e barba si applicano uno alla volta: il taglio non aggiunge più la barba',
      'Il viso resta quello della tua foto: dall\u2019AI entrano solo capelli o barba'
    ] },
    { v: '4.20.27', date: '12 dicembre 2026', items: [
      'Uso offline: aggiunti alla cache due file che mancavano (gesti e tutor)',
      'Miniature dei capelli: se una foto cambia, ora si aggiorna anche sul telefono',
      'Pulizia cache: il rilevatore del viso (circa 10 MB) non viene più cancellato senza la spunta'
    ] },
    { v: '4.20.26', date: '12 dicembre 2026', items: [
      'Profilo uomo: tour guidato e testo dello Studio parlano di capelli e barba, non di trucco',
      'Controllo di tutte le schermate per profilo donna e uomo: nessun altro contenuto fuori posto'
    ] },
    { v: '4.20.25', date: '12 dicembre 2026', items: [
      'Capelli: miniature fotografiche per tutti i 170 stili (uomo, onde e ricci compresi)',
      'Profilo donna: nessun taglio maschile. Profilo uomo: tagli maschili e nuova sezione «Barba e baffi» (17 stili)',
      'Uomo: l’Studio ora si apre come «Capelli e barba»; taglio e barba si possono applicare insieme'
    ] },
    { v: '4.20.24', date: '12 dicembre 2026', items: [
      'Profilo: interruttore «Saluto vocale» (il tasto altoparlante in Home resta sempre attivo)',
      'Nuovo test che controlla le miniature dei capelli'
    ] },
    { v: '4.20.23', date: '12 dicembre 2026', items: [
      'Pulizia: changelog unico (CHANGELOG.md) e un solo percorso di avvio guidato'
    ] },
    { v: '4.20.22', date: '12 dicembre 2026', items: [
      'Profilo: campo «Il tuo nome» per cambiare il nome in qualsiasi momento',
      'Saluto vocale: attende le voci del telefono e sceglie sempre una voce italiana',
      'Nuovo test automatico dell’avvio guidato (nome, saluto, Profilo)'
    ] },
    { v: '4.20.21', date: '12 dicembre 2026', items: [
      'Capelli: nuove miniature fotografiche per 128 acconciature (lunghi, medi, corti, frange, raccolti, onde e ricci)',
      'Dove manca la foto (uomo e alcune onde/ricci) resta la silhouette disegnata'
    ] },
    { v: '4.20.20', date: '12 dicembre 2026', items: [
      'Avvio guidato: nuovo passo «Come ti chiami?» (il nome è obbligatorio al primo avvio)',
      'Messaggio vocale di benvenuto limitato a saluto e nome (es. «Buongiorno, Marco.»)'
    ] },
    { v: '4.20.19', date: '11 dicembre 2026', items: [
      'Fix saluto iniziale (card + testo; voce al primo tocco se il browser lo consente)',
      'Fix What-if colore: carica foto da IndexedDB e anteprima più visibile'
    ] },
    { v: '4.20.18', date: '11 dicembre 2026', items: [
      'Comandi vocali molto ampliati: navigazione, occasioni, outfit, capsule, memoria, tema, meteo, feedback'
    ] },
    { v: '4.20.17', date: '11 dicembre 2026', items: [
      'Saluto in base all’orario e al nome (campo in Home)',
      'Ascolto vocale del saluto (altoparlante) e comandi «mi chiamo…» / «ascolta»'
    ] },
    { v: '4.20.16', date: '11 dicembre 2026', items: [
      'Profilo insights: nomi leggibili al posto degli id, conteggio solo capi davvero usati/valutati',
      'Pulsante voce: icona microfono visibile'
    ] },
    { v: '4.20.15', date: '11 dicembre 2026', items: [
      'Home: taglio UX — outfit del giorno in evidenza, Capsule / Indossa di più / Style check in «Altro per oggi»',
      'Meteo e stato memoria più compatti'
    ] },
    { v: '4.20.14', date: '11 dicembre 2026', items: [
      'Stabilizzazione: versione allineata in tutta l’app e novità documentate in Aggiornamenti.',
      'Memoria locale, capsule, agente del mattino, style check, what-if colore e comandi vocali.'
    ] },
    { v: '4.20.13', date: '11 dicembre 2026', items: ['Comandi vocali in italiano (microfono in header)', 'Intent locali: cosa mi metto, capsule, style check, navigazione'] },
    { v: '4.20.12', date: '11 dicembre 2026', items: ['Condividi ed esporta la capsule settimanale in testo'] },
    { v: '4.20.11', date: '11 dicembre 2026', items: ['What-if colore nella modifica capo (anteprima locale + consiglio AI opzionale)'] },
    { v: '4.20.10', date: '11 dicembre 2026', items: ['Profilo: insights su cosa ha imparato la memoria', 'Sintesi AI opzionale del gusto'] },
    { v: '4.20.9', date: '11 dicembre 2026', items: ['Agente del mattino con frase locale e Frase AI on-demand'] },
    { v: '4.20.8', date: '11 dicembre 2026', items: ['Style check: analizza una foto del look con AI vision'] },
    { v: '4.20.7', date: '11 dicembre 2026', items: ['Indossa di più: «Come reinserirlo» con 3 look dall’armadio'] },
    { v: '4.20.6', date: '11 dicembre 2026', items: ['Approfondisci outfit e Piano AI della capsule (on-demand)'] },
    { v: '4.20.0–5', date: '11 dicembre 2026', items: ['Style Memory locale, ranking, feedback Mi piace/Non fa per me, capsule, perché questo look'] },
    { v: '4.19.0', date: '11 dicembre 2026', items: ['Aggiungi capi: il gesto indietro chiude il pannello, che si può anche trascinare giù', 'Metodi a pillole, pulsanti «Scegli dalla galleria» e «Scatta foto» con miniature', 'Pulsante Cataloga e avanzamento sempre visibili in fondo'] },
    { v: '4.18.1', date: '11 dicembre 2026', items: ['Aggiungi capi: il pannello mostra di nuovo i metodi di inserimento'] },
    { v: '4.18.0', date: '11 dicembre 2026', items: ['Chiudi non copre più i campi'] },
    { v: '4.17.0', date: '11 dicembre 2026', items: ['Foto dalla galleria o dalla fotocamera', 'Pulsante Aggiungi capi con testo'] },
    { v: '4.16.0', date: '11 dicembre 2026', items: ['Il pannello + si chiude cambiando schermata e Chiudi resta visibile'] },
    { v: '4.15.0', date: '10 dicembre 2026', items: ['Profilo: la scelta bloccata appare come testo'] },
    { v: '4.14.0', date: '10 dicembre 2026', items: ['Prova: più spazio alla foto', 'Filtri senza categoria doppia'] },
    { v: '4.13.0', date: '10 dicembre 2026', items: ['Guardaroba: ricerca e filtri su una riga'] },
    { v: '4.12.0', date: '10 dicembre 2026', items: ['Guardaroba: capi subito visibili e pulsante + per aggiungerli'] },
    { v: '4.11.0', date: '10 dicembre 2026', items: ['Oggi mostra subito il look', 'Il tema segue il telefono', 'Pulsanti più grandi e foto dei capi di base corrette'] },
    { v: '4.10.0', date: '10 dicembre 2026', items: [
      'Avvio senza attese di rete; gli aggiornamenti arrivano tutti insieme.',
      'Chiamate AI con tempo massimo.'
    ] },
    { v: '4.9.0', date: '10 dicembre 2026', items: [
      'Tasto Salva dell’editor trucco di nuovo interamente visibile.',
      'Codice principale diviso in file più piccoli.'
    ] },
    { v: '4.8.0', date: '10 dicembre 2026', items: [
      'Quattro schede: Oggi, Guardaroba, Prova (capi, trucco e capelli), Profilo. L’outfit del giorno è in cima.',
      'Attese AI: avanzamento in secondi, Annulla e messaggi di errore chiari.'
    ] },
    { v: '4.7.0', date: '10 dicembre 2026', items: [
      'Matita occhi: 24 modelli con miniatura.',
      'Matita occhi: 32 colori, anche chiari e metallizzati.'
    ] },
    { v: '4.6.14', date: '10 dicembre 2026', items: [
      'Miniature materiali più realistiche: texture fotografiche per Seta Metallica, Piume Rosa, Cotone Nero, Lino Beige, Lana Verde Menta, Velluto Verde, Seta e Denim.',
      'Barra categorie trucco a scomparsa: soglie più alte, si nasconde solo con scroll intenzionale (meno “ovunque”).',
      'Disegno/Matita su foto: miglior cattura dei pointer (touch-action none in modalità pittura) per ripristinare il funzionamento del pennello.',
      'Prova capi: supporto migliorato alle miniature dei materiali e coerenza con le texture reali.'
    ] },
    { v: '4.6.13', date: '9 dicembre 2026', items: [
      'Prova capi: il cambio di tessuto resta nella zona scelta (Superiore o Inferiore); il resto della foto viene rimesso identico all’originale.',
      'Occhiali da foto: le stanghette visibili in trasparenza dietro le lenti vengono tolte.',
      'Cursore intensità nella foto: sottile e quasi trasparente, si evidenzia solo mentre lo trascini.',
      'Matita occhi: segue la rima ciliare e la codina prolunga la linea dell’occhio (più corta e rastremata).',
      'Indietro dall’editor trucco: niente più blocco, la conferma è un dialogo dell’app e il gesto/tasto Indietro chiude solo l’editor.',
      'Barra inferiore a scomparsa: si nasconde scorrendo verso il basso e torna scorrendo verso l’alto o toccando la maniglia.'
    ] },
    { v: '4.6.10', date: '9 dicembre 2026', items: [
      'Trucco: la faccia non è più allargata (aspect-ratio rispettato, ritaglio 3:4).',
      'Pagine e controlli dello studio: scroll verticale ripristinato.'
    ] },
    { v: '4.6.9', date: '9 dicembre 2026', items: [
      'Trucco: pannello controlli scorrevole in verticale (si vede «Dove comprare»).'
    ] },
    { v: '4.6.8', date: '9 dicembre 2026', items: [
      'Trucco: «Dove comprare» anche sui singoli prodotti (rossetto, ombretto, blush, mascara…).'
    ] },
    { v: '4.6.7', date: '9 dicembre 2026', items: [
      'Foto viso: scelta libera tra galleria e fotocamera (niente apertura diretta della camera).'
    ] },
    { v: '4.6.6', date: '9 dicembre 2026', items: [
      'Capigliature: di nuovo miniature SVG (niente foto con volti).',
      'Trucco: barra Labbra/Occhi/… scorrevole liberamente (scroll nativo).'
    ] },
    { v: '4.6.5', date: '9 dicembre 2026', items: [
      'Capigliature più diverse (parametri e miniature foto Unsplash).',
      'Indumenti di prova: nuove foto reali (abito, gonna, blusa, felpa, pantalone, sneakers).'
    ] },
    { v: '4.6.4', date: '9 dicembre 2026', items: [
      'Occhiali: montature foto molto più larghe (scala tempie/occhi esterni); slider larghezza ampliato; tocca Adatta.'
    ] },
    { v: '4.6.3', date: '9 dicembre 2026', items: [
      'Tutor interattivo: tour guidato di Oggi, Armadio, Prova capi, Trucco e Profilo; riavviabile dal Profilo.'
    ] },
    { v: '4.6.2', date: '9 dicembre 2026', items: [
      'Prova capi: area foto e tile indumenti più ampie (object-fit contain).',
      'Armadio: nuova vista Icone con foto piccole e griglia densa.'
    ] },
    { v: '4.6.1', date: '9 dicembre 2026', items: [
      'Gesture Android: swipe dal bordo per indietro, swipe categorie trucco, swipe down per comprimere il pannello, swipe tra tab.',
      'Trucco: barra superiore unificata in una sola riga.'
    ] },
    { v: '4.6.0', date: '9 dicembre 2026', items: [
      'Motore occhiali potenziato (scala tempie, roll, yaw leggero, ponte) ispirato ai try-on MediaPipe on-device.',
      'UI semplificata in tutta l’app: testi più corti, status senza nomi tecnici, controlli occhiali più chiari.'
    ] },
    { v: '4.5.4', date: '9 dicembre 2026', items: [
      'Occhiali: montature foto più larghe e allineate alle tempie; ombre sotto le lenti rimosse in acquisizione; ombra di contatto più soft.'
    ] },
    { v: '4.5.3', date: '9 dicembre 2026', items: [
      'Corretto lo scroll verticale della pagina (overflow orizzontale non blocca più lo scorrimento).'
    ] },
    { v: '4.5.2', date: '9 dicembre 2026', items: [
      'Onboarding allineato al Profilo: prima viso (armocromia), poi figura intera (silhouette); stessi indicatori e messaggi.'
    ] },
    { v: '4.5.1', date: '9 dicembre 2026', items: [
      'Cosa mi metto: CTA «Prova su di me» primaria; fit/profile più vincolanti nella scelta capi; messaggi profilo più chiari.'
    ] },
    { v: '4.5.0', date: '9 dicembre 2026', items: [
      'Profilo: vista stato (Viso/Corpo/Armocromia) + modifica; foto separate viso e figura intera; effetti del profilo spiegati.',
      'Home: chip occasione principali + «Altro» (niente scroll orizzontale di pagina).'
    ] },
    { v: '4.4.9', date: '9 dicembre 2026', items: [
      'Home: eliminato lo scroll orizzontale della pagina causato dalla barra «Cosa mi metto oggi» (chip contenute).',
      'Profilo: layout razionalizzato, meno spazio morto, editor più compatto e leggibile.'
    ] },
    { v: '4.4.8', date: '9 dicembre 2026', items: [
      'Acquisizione capi: raddrizzamento automatico se la foto è storta (asse dominante / PCA).',
      'Prova capi: selezione interna potenziata con score su fit, disponibilità, preferenza profilo, armocromia e completezza metadati; griglia ordinata per rilevanza.'
    ] },
    { v: '4.4.7', date: '9 dicembre 2026', items: [
      'Occhiali: sagome più pulite in acquisizione (rimozione alone, morfologia bordi, feather).',
      'Pulsanti superiori allineati ai colori di quelli inferiori (oro / scuro attivo).'
    ] },
    { v: '4.4.6', date: '9 dicembre 2026', items: [
      'Rilevamento landmark potenziato: punteggio qualità del mesh, multi-esposizione, multi-scala, più finestre pelle, rotazioni ±90/180, mirror; confidence più basse; Pose complexity 2.'
    ] },
    { v: '4.4.5', date: '9 dicembre 2026', items: [
      'Primo avvio: riconoscimento corpo più tollerante (visibility Pose, più esposizioni, mirror).',
      'Guardaroba iniziale con foto reali di indumenti (studio product), non più sole icone SVG.',
      'Trucco e Prova capi: barre superiori più compatte, più spazio ai controlli in basso.',
      'UI unificata: pulsanti con rilievo, tipografia e leggibilità allineate in tutta l’app.'
    ] },
    { v: '4.4.4', date: '9 dicembre 2026', items: [
      'Prova abito: Garment Lock ottimizzato — mappa esplicita immagine→capo, trasferimento prodotto fedele, riferimenti capo a qualità più alta (colore/stampa/loghi).'
    ] },
    { v: '4.4.3', date: '9 dicembre 2026', items: [
      'Prova abito: il capo scelto resta fedele (colore, stampa, taglio); non viene più ridisegnato dall’AI.',
      'Primo avvio: riconoscimento foto corpo e volto più affidabile (orientamento EXIF, riprove con esposizione e scala diverse).',
      'Prova abito: tolto il messaggio sul motore AI usato.',
      'Occhiali: si regolano da soli sul viso (grandezza e altezza); resta il pulsante «Adatta al viso» e le regolazioni manuali.'
    ] },
    { v: '4.4.2', date: '9 dicembre 2026', items: [
      'Prova abito AI: il volto del soggetto non deve più cambiare. Prompt di identità rafforzato, ritaglio automatico del volto come immagine di riferimento e hint di postura dal rilevatore corpo.',
      'Rilevamento volto e corpo più robusti (confidence, coda Pose, tolleranza landmark).'
    ] },
    { v: '4.4.1', date: '9 dicembre 2026', items: [
      'Correzione rilevamento viso: mancavano i file WASM non-SIMD del FaceMesh locale. Su dispositivi senza WebAssembly SIMD (alcuni telefoni e browser) i landmark non comparivano e il volto non veniva riconosciuto. Aggiunti i file mancanti e reso il controllo dei punti un po\u2019 più tollerante.'
    ] },
    { v: '4.4.0', date: '8 dicembre 2026', items: [
      'Correzione: su telefono il rilevatore del viso impiegava pi\u00f9 tempo del previsto al primo avvio e le ricerche successive ricevevano risultati sfasati (trucco, occhiali e riquadro \u00abPrima\u00bb fuori posto). Ora attende il primo risultato e controlla che i punti del viso siano coerenti.',
      'Trucco: nuova categoria «Occhiali» con 12 montature (tondi, panto, cat-eye, aviator\u2026), 12 colori, 9 tipi di lente, regolazione di grandezza e altezza. Si posizionano su pupille e inclinazione del viso e suggeriscono le forme adatte al tuo viso.',
      'Riconoscimento del viso molto pi\u00f9 robusto: se la prima analisi fallisce, l\u2019app riprova con foto schiarita, ingrandendo le zone di pelle e ruotando la foto.',
      'Trucco: nuova sezione «Dove comprare». Dal look scelto (colori e finish) ricava i prodotti e li cerca per fascia: accessibile, profumeria, professionale.',
      'Home: le occasioni (Auto, Giorno, Sera\u2026) ora scorrono con il dito e restano dentro la scheda.'
    ] },
    { v: '4.1.1', date: '8 dicembre 2026', items: [
      'Meno ripetizioni in tutta l\u2019app: stesse informazioni mostrate una volta sola (occasione, meteo, versione, titoli e introduzioni).',
      'Home: il «perché» del look (meteo, avvisi, note) è raccolto in un solo riquadro ripiegabile.',
      'Armadio: capi in griglia a due colonne invece di schede a tutta pagina.',
      'Aggiornamenti: si vedono le ultime 3 versioni, le altre sono ripiegate.'
    ] },
    { v: '4.1.0', date: '8 dicembre 2026', items: [
      'Capelli: 12 colori diventano oltre 55, divisi per famiglia (neri e castani, biondi, rossi e rame, grigi e bianchi, fantasia).',
      'Capelli: oltre 50 nuovi tagli e acconciature (hime cut, taper e skin fade, ballerina bun, onde a S, ricci a cavatappi e altri), con il badge Nuovo. Interruttore Femminile / Maschile.',
      'Miniature nuove: volto con luci e ombre, griglia a 4 colonne.',
      'Trucco: 20 nuovi look (clean girl, latte makeup, glazed skin, siren eyes, cut crease, halo eye, bridal soft glam, mob wife, Y2K e altri), filtrabili per Giorno, Sera, Occhi, Labbra, Tendenze.'
    ] },
    { v: '4.0.2', date: '8 dicembre 2026', items: [
      'Corretto l\u2019errore che faceva comparire l\u2019avviso «funzione non caricata» quando i suggerimenti d\u2019acquisto sono attivi.'
    ] },
    { v: '4.0.1', date: '8 dicembre 2026', items: [
      'Home riprogettata: molto più corta. Meteo in una riga (toccalo per le ore), outfit in griglia 2×2, motivazioni e mancanze ripiegate, tre bottoni uguali.',
      'Un solo stile: stessi font, stessi titoli e stessi bottoni in tutta la Home.',
      'Trucco: ora c\u2019è sempre nella Home, anche senza outfit. Nuovo «Trucco di oggi»: palette e intensità per occasione, meteo e armocromia, consigli (pioggia, freddo, caldo), routine in 5 passi, cambio palette e prova sulla tua foto.',
      'Messaggi sul meteo senza gergo tecnico. Se compare l\u2019avviso di funzione non caricata, ora mostra anche il dettaglio dell\u2019errore.'
    ] },
    { v: '4.0.0', date: '7 dicembre 2026', items: [
      'Outfit: nuovo motore con vincoli rigidi. Un capo non adatto all\u2019occasione o al meteo (la tuta a una cerimonia, i sandali con la pioggia) non entra più nelle proposte.',
      'Outfit: colori valutati a coppie (oltre all\u2019armocromia), calore dei capi in clo e rotazione per non riproporre sempre gli stessi capi.',
      'Correzione automatica: gli outfit dell\u2019AI e l\u2019outfit del giorno vengono controllati e riparati; se non si può, lo dice invece di proporre un ripiego in silenzio.',
      'Lacune: se manca un capo essenziale lo scrive sempre. L\u2019interruttore «suggerimenti d\u2019acquisto» ora viene ricordato e governa solo le schede con cosa cercare.',
      'Impostazioni → Controlla dati: tag incoerenti corretti a runtime; puoi confermare la correzione o tenere il tuo valore.'
    ] },
    { v: '3.9.9', date: '7 dicembre 2026', items: [
      'Capelli: cambiando taglio la foto torna all\u2019originale e il nuovo taglio parte sempre dalla foto originale, non dal precedente. Il risultato è un\u2019anteprima: «Accetta taglio» la conferma, «Foto originale» annulla.',
      'Prova capi: nuovo pulsante «Allarga foto / Mostra capi» per chiudere i menù e vedere la foto grande, come nel Trucco.',
      'Prova capi: corretta la barra di conferma (spunta / Non fa per me), che non compariva dopo una singola generazione; ora si vede solo quando c\u2019è qualcosa da confermare o annullare.'
    ] },
    { v: '3.9.8', date: '7 dicembre 2026', items: [
      'Capelli: catalogo ampliato a 120 tagli e acconciature in 7 gruppi (Lunghi, Medi, Corti, Frange, Raccolti, Onde e ricci, Uomo), con nomi italiani dei cataloghi professionali e una miniatura per riconoscere subito il taglio.',
      'Il pulsante «Applica taglio AI» resta visibile in fondo al pannello mentre scorri i tagli.'
    ] },
    { v: '3.9.7', date: '7 dicembre 2026', items: [
      'Trucco su foto: l\u2019editor ora occupa tutto lo schermo, con la foto grande in alto e i controlli ancorati in basso sopra la barra delle categorie.',
      'Tinta capelli: il colore ora segue davvero i capelli (niente più macchie sulla fronte) e non viene più sovrapposto a un taglio già generato dall\u2019AI.',
      'Taglio AI: richiesta esplicita di non alzare l\u2019attaccatura dei capelli né scoprire più fronte.',
      'Corretti i campioni colore schiacciati (ovali al posto di cerchi).'
    ] },
    { v: '3.9.6', date: '6 dicembre 2026', items: [
      'Armadio: filtri rapidi per categoria in alto, strumenti «Aggiungi capi» comprimibili, schede più essenziali (nome, colore, disponibilità) con dettagli e azioni Modifica/Rimuovi in un riquadro apribile. Niente più «Fit undefined».',
      'Oggi: la proposta del giorno è in apertura, con scorciatoie ad Armadio e Profilo.'
    ] },
    { v: '3.9.5', date: '6 dicembre 2026', items: [
      'Prova capi: anteprima foto compatta dopo il caricamento, così la griglia dei capi è subito visibile. Il banner fisso è sostituito da un sottotitolo sotto il titolo; in basso restano solo Annulla e Conferma, e solo quando c\u2019è qualcosa da confermare. Titoli dei capi più brevi, senza puntini.',
      'Trucco: la ricetta mostra stagione, contrasto, silhouette, metalli, labbra, occhi e blush con il campione colore; i campi non valorizzati non compaiono.'
    ] },
    { v: '3.9.4', date: '6 dicembre 2026', items: [
      'Profilo: scheda sintesi con pulsante «Modifica / Aggiorna profilo»; la configurazione (stile, vestibilità, silhouette, note, foto) si apre solo quando serve. Tolti i messaggi tecnici sul motore AI.',
      'Impostazioni: la cancellazione dati è in un blocco «Dati e privacy» chiuso di default.',
      'Trucco: consulenza più breve, con il perché del look in un riquadro richiudibile.'
    ] },
    { v: '3.9.3', date: '6 dicembre 2026', items: [
      'Profilo più leggero: in primo piano restano la scheda stile e l\u2019aggiornamento dell\u2019analisi. Aggiornamenti, installazione e cancellazione dati sono in «Impostazioni e dati». Il JSON tecnico non si vede più.',
      'Trucco diviso in due schede: «Prova su foto» e «Consulenza & ricetta».',
      'Prova capi: nomi dei capi su due righe senza puntini e avviso informativo che sparisce dopo la prima lettura.',
      'Dati più puliti: niente più «null» o sigle tecniche (es. INVERNO_FREDDO) e il testo del profilo non contraddice più Uomo/Donna scelto.'
    ] },
    { v: '3.9.2', date: '6 dicembre 2026', items: [
      'Prova capi: se un motore gratuito non risponde, compare il motivo (es. quota finita) accanto al motore di riserva usato.'
    ] },
    { v: '3.9.1', date: '6 dicembre 2026', items: [
      'Prova capi e Capelli: corretto l\u2019errore «la generazione di immagini con Gemini non è inclusa nel piano gratuito». Il Worker ora usa prima motori gratuiti (OpenRouter, Cloudflare Workers AI) e Gemini solo come ultima scelta.',
      'Dopo la generazione compare il motore usato. Con i motori gratuiti si usano al massimo 3 capi per volta.'
    ] },
    { v: '3.9.0', date: '5 dicembre 2026', items: [
      'Nuova voce Aggiornamenti nel Profilo, con pulizia della cache in un tocco (i tuoi dati restano al sicuro).',
      'Trucco e Prova capi sono ora due sezioni separate, ciascuna con la sua scheda nella barra in basso; Trucco ha anche un accesso rapido da Oggi.',
      'Rimosso lo Specchio live (fotocamera in tempo reale): il trucco si prova su una tua foto.',
      'Colori del trucco indicati con il nome tecnico (es. Rosa antico, Bordeaux, Champagne) al posto delle percentuali, in ricette, palette e nei controlli di labbra, occhi, guance, sopracciglia, capelli e pittura (il nome del colore scelto è sempre visibile).',
      'Schermata Trucco ottimizzata per smartphone: la foto è subito in alto e i pulsanti sono più grandi.'
    ] }
  ];
  const $ = id => document.getElementById(id);
  const isOurCache = n => /^(stylista-|wardrobe-shell-)/.test(n);
  const isVendor = n => n.startsWith('stylista-vendor-');
  let latest = null;

  function fmt(bytes) { return bytes >= 1048576 ? (bytes / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(bytes / 1024)) + ' KB'; }
  function setPill(text, kind) { const p = $('updPill'); if (p) { p.textContent = text; p.dataset.kind = kind || ''; } }
  function markNew(on) { const d = $('updatesDot'); if (d) d.hidden = !on; const s = $('updatesRowSub'); if (s) s.textContent = on ? 'Nuova versione disponibile' : 'Versione ' + VERSION + ' · pulizia cache'; }

  function renderLog() {
    const box = $('updLog'); if (!box) return;
    box.innerHTML = LOG.map(e => '<article class="upd-entry"><h4>Versione ' + e.v + ' <small>' + e.date + '</small></h4><ul>' + e.items.map(i => '<li>' + i + '</li>').join('') + '</ul></article>').join('');
  }

  async function usage() {
    const el = $('updUsage'); if (!el) return;
    try {
      let total = 0;
      for (const n of await caches.keys()) {
        if (!isOurCache(n)) continue;
        const c = await caches.open(n);
        for (const r of await c.keys()) { const res = await c.match(r); if (res) { const l = +res.headers.get('content-length'); total += l || (await res.clone().blob()).size; } }
      }
      el.textContent = 'Cache dell’app su questo dispositivo: ' + fmt(total) + '.';
    } catch (e) { el.textContent = 'Spazio usato non disponibile su questo browser.'; }
  }

  async function check(silent) {
    const status = $('updStatus');
    if (!navigator.onLine) { if (!silent && status) status.textContent = 'Sei offline: controlla di nuovo quando sei connesso.'; return; }
    if (!silent) { setPill('Controllo…'); status.textContent = 'Controllo in corso…'; }
    try {
      const res = await fetch('./version.json?t=' + Date.now(), { cache: 'no-store' });
      latest = (await res.json()).version;
      try { const reg = await navigator.serviceWorker?.getRegistration(); reg && reg.update().catch(() => {}); } catch (e) {}
      const newer = latest && latest !== VERSION;
      markNew(newer);
      if (!silent) {
        setPill(newer ? 'Disponibile ' + latest : 'Aggiornata', newer ? 'new' : 'ok');
        status.textContent = newer ? 'È disponibile la versione ' + latest + '. «Aggiorna ora» pulisce la cache e la installa.' : 'Stai usando la versione più recente (' + VERSION + ').';
        $('updApply').hidden = !newer;
      }
    } catch (e) { if (!silent) { setPill('Errore', 'err'); status.textContent = 'Impossibile controllare ora. Riprova tra poco.'; } }
  }

  async function clearAndReload(includeVendor) {
    const st = $('updClearStatus'), btns = [$('updClear'), $('updApply')];
    if (!navigator.onLine) { st.textContent = 'Serve la connessione: senza rete l’app non potrebbe riscaricare i suoi file.'; return; }
    if (!window.confirm('Pulire la cache e riavviare l’app? I tuoi dati non vengono cancellati.')) return;
    btns.forEach(b => b && (b.disabled = true));
    st.textContent = 'Pulizia in corso…';
    try {
      for (const n of await caches.keys()) if (isOurCache(n) && (includeVendor || !isVendor(n))) await caches.delete(n);
      for (const r of (await navigator.serviceWorker?.getRegistrations?.()) || []) await r.unregister();
      st.textContent = 'Fatto. Riavvio…';
      setTimeout(() => { location.replace(location.pathname + '?fresh=' + Date.now() + '#panel-updates'); }, 400);
    } catch (e) { st.textContent = 'Pulizia non riuscita: ' + (e && e.message || e); btns.forEach(b => b && (b.disabled = false)); }
  }

  function init() {
    if (!$('panel-updates')) return;
    $('updCurrent').textContent = VERSION;
    renderLog();
    $('updCheck').addEventListener('click', () => check(false));
    $('updApply').addEventListener('click', () => clearAndReload(false));
    $('updClear').addEventListener('click', () => clearAndReload($('updClearVendor').checked));
    document.addEventListener('wardrobe:navigate', e => { if (e.detail.screen === 'updates') { usage(); setPill(latest && latest !== VERSION ? 'Disponibile ' + latest : 'Versione ' + VERSION); } });
    if (/[?&]fresh=/.test(location.search)) { try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) {} const st = $('updClearStatus'); if (st) st.textContent = 'Cache pulita: l’app è stata riscaricata.'; }
    setTimeout(() => check(true), 3000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
