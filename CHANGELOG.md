# Stylista 4.37.0-hub
- Tolta la riga verticale sul ponte delle montature base.
- Foto importate: bordi ammorbiditi, lenti più trasparenti (ricalcolate al primo avvio).
- Le scritte dei pulsanti non restano più nel campo «Dettaglio occasione».

# Stylista 4.36.0-hub
- Con la tastiera aperta il campo dello stilista resta sopra di essa e la barra si nasconde.

# Stylista 4.35.0-hub
- Chat dello stilista con campo fisso in basso; Annulla non chiama più la riserva; risposta di riserva breve sui capi dell'armadio.

# Stylista 4.34.0-hub
- Chat dello stilista: Groq per primo; massimo 25 secondi per fornitore.

# Stylista 4.33.0-hub
- Nuova icona del pulsante Stilista: fumetto, gruccia e scintilla.

# Stylista 4.32.0-hub
- Unite alla versione stylist-combo le cinque montature fotografiche e la correzione della chat.

# Stylista 4.29.0-hub
- Occhiali: le forme disegnate sono sostituite da sette montature fotografiche (MIT, zoeehuang/glasses-tryon), ricolorabili.
- Aggiunta l'icona della categoria Occhiali.

# Stylista 4.28.0-hub
- Filtri rapidi dell'armadio, sottotitolo e pulsante di Prova capi e pulsanti fotocamera sono nella pagina invece di essere creati dagli script.

# Stylista 4.27.0-hub
- Le schede di Trucco sono nella pagina invece di essere create dagli script; tolte le scorciatoie di Oggi, sempre nascoste.

# Stylista 4.26.0-hub
- Prima parte dell'accorpamento: invito di installazione, riga versione, testi di Oggi e blocco «Perché questo look» sono nella pagina invece di essere modificati dagli script.

# Stylista 4.25.0-hub
- Impostazioni mostra lo stato dell'AI (token, invitato, non attiva); errori di accesso diversi per ogni caso.
- Occhiali: le aste si fermano dove inizia una zona non di pelle; ombra morbida sul naso.

# Stylista 4.24.0-hub
- Montature base ridisegnate: spessori variabili, ponti, naselli, aste affusolate, cerniere, acetato e metallo, tartaruga visibile, riflessi e antiriflesso.
- Le miniature non riprendono più la foto dentro le lenti.

# Stylista 4.23.1-hub
- Il campo del token AI (Profilo, Impostazioni e dati) è visibile anche con un account invitato; un token inserito a mano ha la precedenza sulla sessione.
- Messaggio di accesso rifiutato che indica dove controllare il token.

# Stylista 4.22.60-hub

## 4.23.0
- Accesso con account Stylista (invito, maggiore età, recupero, esportazione, eliminazione, informativa privacy). Gli invitati usano l’IA con la propria sessione.
- Cambio colore («E se fosse…» e Prova): con una persona nella foto si tingono solo i vestiti, non più pelle, capelli e sfondo.
- Prova: riga di colori sempre sotto la foto (senza AI), applicati alla zona scelta in alto; scheda «Materiale» più semplice.
- Oggi: avviso di installazione compatto e chiudibile; con l'armadio vuoto un solo invito «Aggiungi i tuoi capi»; tolti «Prova con l'AI» e il campo nome (si imposta in Profilo).
- Trucco: «Trucco di oggi» spostato in «Consulenza & ricetta»; «Prova su foto» mostra solo il caricamento; selettore Capi / Trucco in cima con la scheda attiva evidenziata.
- Tolto l'invito «Installa l'app» da Oggi; in Impostazioni il pulsante compare solo se il browser offre l'installazione e il testo di stato è breve.
- Tinta capelli: la luminosità dei riflessi è normalizzata, così i rossi scuri (es. «Rosso mogano») restano del colore del campione invece di diventare arancioni.
- Barra in basso con icone nuove; emoji e simboli (microfono, altoparlante, cuore, spunte, stelle) sostituiti da icone disegnate; l'avviso di installazione compare solo se il browser offre l'installazione (e mai se l'app è già installata).
- Stile unico: Bodoni Moda per i titoli e Jost per tutto il resto; 6 sole misure di testo (0,72 · 0,8 · 0,9 · 1 · 1,1 · 1,25 rem, niente più testi sotto 0,72); 8 sfumature di oro ridotte a 3; blu e verdi/rossi di sistema sostituiti da tinte della palette; nuovo theme.css.
- Profilo: «Cosa ha imparato» e «Tour guidato» ripiegati in fondo, «Modifica e analisi» chiuso.

# Stylista 4.22.58-hub
- Gesto Indietro di Android: chiude la finestra o il pannello aperto (modifica capo, pannelli dello stilista) invece di cambiare schermata.

# Stylista 4.22.57-hub
- Ponte con Jarvis v2: riepilogo aggiornato appena l'app salva, esito delle azioni, parametri ripuliti, nuovi tentativi se l'app non è pronta.

# Stylista 4.22.56-hub
- Versione «hub»: collegamento con Super AI Hub (Jarvis) già presente, nessun altro cambiamento.

# Stylista 4.22.55
- Più collegamenti con Super AI Hub (Jarvis): oltre a Oggi, Guardaroba e Trucco, Jarvis ora può aprire Prova, Prima di comprare, Profilo e Stilista AI; il riepilogo include anche i capi per categoria.

# Stylista 4.22.54
- Collegamento con Super AI Hub (Jarvis): l'app pubblica un riepilogo in sola lettura (numero di capi e outfit salvati) e Jarvis può aprire Oggi, Prova/Trucco e Guardaroba. Nessun dato esce dal dispositivo e nessuna azione modifica i dati.

# Stylista 4.22.43
- Groq sfruttato davvero dal Worker: le richieste brevi senza foto (consigli, chat dello stylist, didascalie) partono da Groq, in frazioni di secondo, e risparmiano la quota gratuita di Gemini per le foto. Richieste lunghe o con foto: prima Gemini, poi Groq.
- Groq ora legge anche le foto (cataloga un capo, analizza un look) e rispetta lo schema JSON dell'app; prima il Worker lo usava solo per il testo.
- Per forzare l'ordine: nella console del browser `localStorage.setItem('stylista_ai_first','groq')` oppure `'gemini'` (vuoto = automatico).
- Richiede il Worker aggiornato (groq.js): con il Worker vecchio l'app continua a funzionare come prima.

---

# Stylista 4.22.42
- Tinte capelli scure (es. «Borgogna» al 20%): sistemate le chiazze chiare e piatte, con bordo netto, su fronte, sotto il mento e sulla spalla. La correzione locale ridipingeva con il «colore atteso» la pelle che la maschera dei capelli scambia per capello. La protezione di pelle e viso, introdotta in 4.22.36–38, era attiva solo sulle tinte chiare: ora vale per tutte.
- Nuovo test tests/hair-skin.py (scena sintetica: la pelle dentro la maschera resta com'è, i capelli vengono tinti). Non verificato sulla tua foto: l'AI non si può rieseguire qui.

---

# Stylista 4.22.41
- Home più vicina al riferimento grafico: dopo il saluto c'è il banner «Il look di oggi» con il collage dei pezzi scelti (le foto dei tuoi capi) e due riquadri con i colori del trucco del giorno (rossetto e ombretto della palette consigliata; per il profilo Uomo niente trucco). «Vedi dettagli look» scorre alla scheda «Cosa mi metto oggi?».
- Saluto compatto: titolo a sinistra, meteo (icona, gradi, cielo) e saluto vocale a destra. Avatar nell'intestazione: la foto del Profilo, altrimenti l'iniziale del nome; tocca per aprire il Profilo.
- Ordine: saluto → banner → «Prova con l'AI» → «Cosa mi metto oggi?» → riepilogo → «Altro per oggi» → salvati. Palette invariata (nero, oro, crema): il colore del banner si cambia con --hv2-hero-bg in home2.css.
- Non incluso: foto di modelle o prodotti del mockup (l'app usa le tue foto) e campanella (non c'è un sistema di notifiche).

---

# Stylista 4.22.40
- Home riordinata in un solo ordine: saluto (data, nome, meteo) → «Il look di oggi» (outfit e occasioni) → «Prova con l'AI» (trucco, capelli, abbigliamento) → riepilogo → «Altro per oggi» → salvati. Scheda e palette invariate (nero, oro, crema, Bodoni); le schede in basso restano 4, senza Shopping.
- Saluto legato al genere scelto nel Profilo: «Pronta…» (donna), «Pronto…» (uomo), «Cosa indossi oggi?» (non indicato). Se manca il nome lo chiede nel saluto.
- Il meteo diventa un pulsante nel saluto («4° · Sereno»): tocca per aprire previsione, città e aggiornamento. Se il meteo manca si apre da solo per scegliere la città.
- Tolti i doppioni: il banner decorativo «Il look di oggi» e la frase del mattino (ripeteva saluto e outfit; ora sta in «Altro per oggi», con la barra memoria che prima restava come riquadro vuoto).
- «Prova con l'AI» sostituisce «Prova capelli e trucco»; per il profilo Uomo mostra «Capelli e barba» e «Abbigliamento» (niente trucco).
- Sotto «Rigenera» e «Salva» restano solo le azioni di ogni giorno; «Altre idee», «Chiedi allo Stylista», «Approfondisci con AI», «Descrivi l'occasione» e le opzioni avanzate sono in «Altre opzioni».
- Offline: js/experience.js mancava dall'elenco della cache dell'app (lo segnalava tests/update.py).
- Nuovi file: js/home-v2.js, home2.css. La logica che genera outfit, meteo e memoria non è cambiata.

---

# Stylista 4.22.39
- «E se fosse…» (anteprima colore del capo): ora il capo cambia davvero colore. Prima il colore scelto veniva mescolato a quello vecchio e scalato per la luminosità, quindi un beige diventava solo più scuro e grigiastro (beige→navy: ΔE 22 dal navy), e si ricolorava anche lo sfondo.
- Nuovo js/recolor.js: riconosce lo sfondo dai bordi della foto e lo lascia com'è; sul capo lavora in Lab, mantiene luci, ombre e pieghe e sostituisce tinta e saturazione con quelle del colore scelto (test: tests/recolor.mjs).
- Limite noto: con sfondi molto sfumati o capi dello stesso colore dello sfondo la maschera può sbagliare; l'anteprima resta indicativa. Il consiglio AI dipende dai servizi esterni (Gemini sovraccarico, GROQ_API_KEY non impostata sul proxy): non è cambiato.

---

# Stylista 4.22.38
- Tinte chiare: sistemato il blocco piatto color pelle a sinistra del collo, sotto il mento, con bordo verticale netto. Era la pelle laterale del collo, in ombra, che rientrava nella maschera dei capelli ed era tinta come se fosse capello. Ora sotto il mento si usa come riferimento la pelle vera del collo e del petto, con una soglia più severa (i capelli dorati distano 85–135 dalla pelle, il blocco circa 55).

---

# Stylista 4.22.37
- Tinte chiare (es. Biondo dorato 39%): sistemata la fascia dorata piatta che compariva sulla fronte e sulla tempia sinistra. Era pelle in ombra vicino all'attaccatura, di colore simile ai capelli, che la correzione locale scambiava per capello. Ora la zona protetta attorno al viso sale fino a circa 0,37 larghezze-viso sopra la fronte e circa 0,2 sulle tempie, con bordo sfumato; sulle guance e sulla mandibola resta stretta (0,05).
- Effetto collaterale accettato: una striscia di capelli accanto alle tempie e sopra la fronte tiene il colore prodotto dall'AI invece di essere corretta.

---

# Stylista 4.22.36
- Tinte capelli chiare (biondi, grigi chiari, pastello: 30 su 60): ora anche il loro colore viene controllato e corretto in locale, come già accadeva per le tinte scure. Prima si vedeva qualunque colore producesse l'AI.
- La correzione sulle tinte chiare è protetta: non tocca mai l'ovale del viso (leggermente allargato), i pixel simili alla pelle né il bordo morbido della maschera, per non riportare il bordo giallo su fronte e tempie che aveva fatto escludere queste tinte.
- Sulle tinte chiare il rapporto di luminosità è più stretto, così le luci non diventano bianco bruciato.

---

# Stylista 4.22.35
- Tinte capelli: «Castano caffè» e «Rosso» erano praticamente identiche a «Castano scuro» (ΔE 3,0) e «Rosso mogano» (ΔE 4,4), quindi sceglierle non cambiava il risultato. Ora sono più distinte (Castano caffè #48332a, Rosso #92281c).
- Invariato di proposito: da intensità 60% in su il colore applicato è esattamente lo swatch (la barra tra 60% e 90% non cambia l'aspetto).

---

# Stylista 4.22.34
- Capelli, tinta: il colore mostrato ora corrisponde a quello scelto. Con intensità sotto il 60% (es. «Nero caldo 36%») non veniva controllato nulla e restava qualunque colore l'AI avesse prodotto (nel caso segnalato, un bordeaux). Ora si calcola il colore atteso a metà strada tra i tuoi capelli naturali e lo swatch e si corregge l'anteprima di conseguenza.
- Tolleranza di correzione più stretta (ΔE 5–15 invece di 10–28): prima un castano poteva passare per «Nero caldo» o «Nero corvino», con uno scarto residuo fino a circa 10 ΔE anche a intensità alta.
- Restano senza correzione locale le tinte chiare (biondi, grigi chiari, pastello), per evitare il bordo giallo su fronte e tempie.

---

# Stylista 4.22.33
- Analisi del corpo (postura): l'app chiedeva il modello Pose «heavy» ma il file non era incluso, quindi il rilevamento si bloccava con un errore e l'analisi della figura risultava non disponibile. Ora usa il modello «full» (più preciso del lite, molto più leggero dell'heavy) e il file `vendor/pose/pose_landmark_full.tflite` (6,4 MB) è incluso: si scarica solo quando serve e poi resta disponibile offline.

---

# Stylista 4.22.31
- Miniature acconciature: inserite le tue 84 immagini dei fogli 101034–101045 (corti c16–c23, frange f6–f8, raccolti r3 r4 r8 r10 r13 r16–r18, onde o10 o11 o13–o15, uomo u16–u25 e tutti i preset nuovi nl, nm, nc, nf, nr, no, nu). Ritagliate solo le foto: via titoli, nomi file, descrizioni e cornici delle schede; niente zoom.
- Ora tutte le 187 acconciature usano le tue foto: nessuna vecchia miniatura rimasta.

---

# Stylista 4.22.30
- Miniature acconciature: usate le tue immagini dei fogli 100468–100473 così come sono, tagliate esattamente lungo i bordi del riquadro. 103 preset aggiornati (medi m1–m15, corti c1–c15, frange f1–f5, raccolti/trecce r1 r2 r5 r6 r7 r9 r11 r12 r14 r15, onde e ricci o1–o9 e o12, uomo u1–u15, barba e baffi b1–b17, lunghi l1–l16).
- Niente più zoom né ritaglio: la foto si vede intera (prima veniva ingrandita e tagliata per riempire il riquadro 3:4). Il riquadro ora è 10:11, vicino alla proporzione dei fogli.
- Restano le vecchie miniature per i preset che nei fogli non ci sono (vedi elenco nelle note di consegna).

---

# Stylista 4.22.29
- Miniature tagli capelli più grandi: di default 3 per riga (prima 4), con selettore Grandi / Medie / Piccole (2 / 3 / 4 per riga) che ricorda la scelta. Le immagini non sono toccate.

---

# Stylista — Changelog

Una sola cronologia, dalla versione più recente. (Prima era divisa in un file per versione.)


---

# Stylista 4.22.28

- Tinta capelli (anteprima): ora colora anche le punte e i capelli che scendono ai lati sotto il mento, non solo la parte alta. Collo, mascella e petto restano esclusi; la maschera tollera le punte più scure.

---

# Stylista 4.22.27

- Capelli: scegliendo un altro taglio durante l'anteprima la foto non torna più all'originale (e il colore non sembra azzerarsi): resta l'anteprima con il suo colore finché premi «Applica taglio AI», che riparte comunque dalla foto originale. Con un taglio diverso da quello mostrato, «Accetta taglio» è nascosto.

---

# Stylista 4.22.26

- Miniature capelli: sostituite tutte le 187 con quelle uniformi fornite (360x480, testa allineata in alto, spalle visibili), usate così come sono.
- Confronto «Prima»: la scritta ORIGINALE ora compare in basso, sul petto, e non copre più gli occhi.

---

# Stylista 4.22.25

- Miniature capelli rifatte dai nuovi cataloghi (102: lunghi, medi, corti, frange, raccolti, onde, ricci, uomo, barba e baffi). Ora si vede tutta la capigliatura e il taglio, non più il solo viso. Formato 3:4, senza fascia bianca né etichette.

---

# Stylista 4.22.24

- Editor capelli e trucco: corretto lo schermo vuoto con la foto ingrandita sulla frangia. Il riquadro della foto veniva creato due volte (id doppio) e quello interno aveva altezza 0.

---

# Stylista 4.22.23

- Miniature capelli: rifatte «Medi» (m1–m15) e «Barba e baffi» (b1–b17) dai nuovi cataloghi. Tolti la fascia bianca in alto, i bordi arrotondati e i residui delle etichette; viso più grande e a fuoco.

---

# Stylista 4.22.22

- Capelli: consiglio per il quotidiano in base alla forma del viso (corto, medio, lungo).

---

# Stylista 4.22.21

- Tolto il pulsante centrale doppione: la scheda «Prova» apre capelli e trucco (i capi restano nel selettore).
- «Usa la foto del profilo»: la foto viso può essere conservata sul dispositivo.

---

# Stylista 4.22.20

- Pulsante rinominato «Capelli e trucco»; scelta tra fotocamera, galleria e ultima foto.

---

# Stylista 4.22.19

- «Look» e «Prova un look»: aprono la fotocamera o l’ultima foto della sessione, sui capelli.

---

# Stylista 4.22.18

- Capelli e trucco in primo piano: riquadro «Prova un look» in home e pulsante centrale «Look».
- Editor: barra su una riga; «Prima» spostato nella barra, fuori dalla foto.

---

# Stylista 4.22.17

- Trecce laterali (r11, r13): descrizione «una sola treccia» in positivo, lato opposto libero.

---

# Stylista 4.22.16

- Colore di partenza: gruppo dominante senza pelle, ombre e riflessi; nome naturale e correzione manuale.

---

# Stylista 4.22.15

- Home: pulsante «Installa l’app» in alto quando l’app non è installata, con istruzioni se manca la conferma automatica.

---

# Stylista 4.22.14

- «Mio colore»: rileva il colore di partenza, lo mostra e lo indica all’AI.
- Riquadro «Prima» più piccolo, nell’angolo in alto a sinistra.

---

# Stylista 4.22.13

- Colori chiari: niente tinta locale né ritocco attaccatura sopra il risultato AI (bordo giallo su fronte e tempie).

---

# Stylista 4.22.12

- Tinta locale: non colora più la fronte (macchia piatta nei biondi quando la fronte è alta).

---

# Stylista 4.22.11

- Prompt capelli più compatto; frangia e ciuffo non sono più vietati dalla regola sulla fronte.
- Trecce: aggiunti divieti mirati (r11–r16).
- Cache del service worker riallineata alla versione (era ferma alla 4.22.7).

---

# Stylista 4.22.10

**Capelli · UX + treccia laterale**
- Selezionando un taglio o una tinta il pannello non salta più in alto: viene preservato lo scroll verticale del dock (`.mk-dock-scroll`).
- Descrizione della treccia laterale raffinata: cima della testa liscia e non intrecciata; la treccia parte solo dietro l’orecchio all’altezza della tempia (come nella miniatura), non dalla corona.

---

# Stylista 4.22.9

**Capelli · descrizioni AI**
- Tutte le descrizioni inglesi di ogni taglio (lunghi, medi, corti, frange, raccolti, onde, uomo, barba) riscritte in modo minuzioso e vincolante per i modelli immagine.
- Treccia laterale, coda laterale e spina di pesce: lato esplicitamente allineato alle miniature (spalla sinistra del soggetto → treccia a destra nella foto).
- Ogni prompt ora specifica attaccatura pulita, assenza di colore sulla fronte, texture realistica e dettagli di forma/volume/partitura.

---

# Stylista 4.22.8

**Capelli · prompt AI**
- Descrizioni inglesi dei tagli raccolti (soprattutto trecce, code e chignon) rese molto più dettagliate e vincolanti per i modelli immagine: specificano attaccatura pulita, direzione della treccia, texture realistica e assenza di ciocche sulla fronte.
- Prompt di generazione rafforzato: divieto esplicito di colorare fronte/tempie/pelle, regola critica sull'attaccatura invariata, colore applicato solo sui capelli già presenti.
- Obiettivo: eliminare il blob di colore sulla fronte e le trecce/acconciature “inventate” o scomposte (es. treccia laterale + rosso mogano).

---

# Stylista 4.22.7

**Capelli**
- Tolta la correzione dell'attaccatura (4.22.2): lasciava un blocco di capelli dal bordo netto sulla fronte. Resta solo l'istruzione all'AI di non alzarla.
- L'intensità della tinta ora conta: sotto il 60% viene chiesta all'AI come tinta leggera e l'app non forza il colore pieno.
- Sotto i pulsanti compare «Si applica: taglio · colore %», così si vede cosa verrà generato; lo stesso testo compare mentre l'AI lavora.

---

# Stylista 4.22.7

**Capelli · tinta**
- Il colore lo applica l'AI (che riceve il valore esatto dello swatch). L'app misura il colore medio uscito sui capelli e lo confronta con lo swatch: se è vicino non tocca nulla, se è lontano corregge in modo graduale fino al rimappaggio completo (soglie ΔE 10 → 28).

---

# Stylista 4.22.7

**Capelli · tinta**
- La tinta esatta sopra il taglio dell'AI bruciava i colori chiari (lilla quasi bianco, righe nette) e sporcava spalla e collo. Ora ogni pixel dei capelli prende il colore dello swatch mantenendo la sua luce (riflessi e ombre restano): la media coincide con il colore scelto, lo sfondo nero e le ombre profonde non vengono toccati.
- La maschera dei capelli scarta con più decisione i pixel più vicini alla pelle che ai capelli.

---

# Stylista 4.22.7

**Musica di sottofondo**
- Prima era un solo accordo fisso tenuto all'infinito. Ora è musica generativa: accordi che cambiano (Do maj7 · La m7 · Fa maj7 · Sol 6, con una variante ogni 8 battute), arpeggi morbidi, una melodia a campana ogni tanto, riverbero ed eco. Sempre generata dal telefono, nessun file audio.

---

# Stylista 4.22.7

**Correzioni · Capelli**
- Tinta: il colore scelto veniva mandato all'AI solo come nome («Rosso mogano» usciva viola/magenta). Ora l'AI riceve il valore esatto e, dopo il taglio, la tinta viene riapplicata in locale con il colore dello swatch, con luminosità allineata.
- Con «Mio colore» l'AI non riceve più un colore: restano i capelli originali.
- Attaccatura: l'AI alzava l'attaccatura scoprendo più fronte. Ora si confronta l'attaccatura originale con quella generata e la fronte in più viene ricoperta con i capelli, solo per rialzi moderati su tutta la fronte. Con tagli corti (rasato, pixie, sfumature) o frangia tolta la fronte scoperta è voluta e non si tocca (prima comparivano macchie scure sulla fronte).

---

# Stylista 4.22.1

**Correzioni**
- «Sera» + «Casual» insieme ora producono un outfit casual serale (prima vinceva «sera» e usciva un cocktail).
- Sotto i 5 °C un outfit troppo leggero viene scartato; un abito con questo gelo è penalizzato e segnalato. Niente più camicia sotto un vestito.
- Note più pulite: «Tessuto fuori stagione» solo per lino/capi davvero estivi; niente «più formale del necessario» per i cappotti col freddo.
- Smoking letto come blazer e vestitini chiamati «Abito spezzato»: riclassificati quando il testo dell'analisi li descrive; colori dell'analisi sempre in italiano; prompt di analisi migliorato.
- «E se fosse…»: i 10 colori ora si vedono (pallini 40 px) e l'anteprima non occupa più un blocco vuoto.

---

# Stylista 4.22.0

Motore outfit rivisto e potenziato (regole verificate su guide di stile e ricerca sulla compatibilità degli outfit).

**Correzioni**
- L'abito completo ora si abbina a camicia/maglia fine (e cravatta nei codici formali); sopra accetta solo un cappotto o trench, mai una seconda giacca (prima poteva uscire «abito + blazer» senza camicia).
- Il gilet in maglia non viene più scartato sotto i 12 °C; canotta e crop si valutano come strato, non più come capo escluso.
- Pigiama, vestaglia, accappatoio e costume non compaiono più fuori contesto; «Sport» esclude jeans, camicie e scarpe eleganti.
- «Pantalone chino» e «Pantalone cargo» non finiscono più nel pantalone sartoriale (formalità 5): i nomi generici non battono più il capo specifico.
- Blazer + jeans + sneakers (smart casual) non è più penalizzato; pantalone elegante + sneakers sì.
- Registro di rotazione senza duplicati quando la schermata si ridisegna.

**Novità**
- Colori: tavolozza più ricca (petrolio, bottiglia, mattone, oro…), regola dei tre colori, accento su base neutra, denim come neutro; nero+marrone e navy+nero pesano solo nei codici formali.
- Fantasie (righe, quadri, pois, floreali…): una sola protagonista, scale diverse, mai due della stessa famiglia.
- Proporzioni dalla vestibilità (oversize su oversize penalizzato, volumi in contrasto premiati).
- Meteo asimmetrico (sotto-vestiti pesa più che sopra-vestiti), tessuti fuori stagione, strati rimovibili con forte escursione termica.
- Extra scelti per armonia: cintura in tinta con le scarpe (nessuna se stonerebbe), cravatta/papillon nei codici formali, sciarpa e guanti col freddo.
- Personalizzazione: il motore usa la memoria di stile (capi accettati/rifiutati, colori amati, capi poco usati) e gli outfit salvati/preferiti.
- Alternative più diverse tra loro (peso maggiore ai capi principali) e spiegazione chiara quando non esce nessun outfit.
- Nuova suite `tests/outfit-engine.mjs` (26 prove).

---

# Stylista 4.21.5

- Avvio guidato: chiede sempre il nome, con quello salvato già scritto.

---

# Stylista 4.21.4

- Avvio guidato: chiede sempre Uomo o Donna, anche rifacendolo; i capi di base precedenti si possono sostituire.

---

# Stylista 4.21.3

- Capi iniziali: foto vere dal dataset «clothing-dataset» di Alexey Grigorev (uso libero, anche commerciale). Borsa, sciarpa e cintura restano disegni.

---

# Stylista 4.21.2

- Editor trucco: «Salva» non copre più le icone; su schermo stretto la barra va su due righe, pulsanti da 44px.
- Capi iniziali: ogni capo ha il suo file in `assets/starter/<profilo>/` (elenco in `CAPI-INIZIALI.md`); basta sovrascriverlo con una foto vera.

---

# Stylista 4.20.26 — Controllo profili

- Audit automatico dei testi visibili in 8 schermate (Oggi, Armadio, Prova, Studio, Profilo, Acquisti, Impostazioni, Aggiornamenti) con profilo donna e uomo: nessun contenuto maschile per lei; per lui restavano solo riferimenti al trucco nello Studio e nel tour.
- Profilo uomo: il passo «Trucco e occhiali» del tour diventa «Capelli e barba»; il testo iniziale dello Studio descrive taglio e barba e dice quando la foto parte verso l'AI.
- Guardaroba iniziale, motore outfit e Acquisti erano già separati per profilo (verificato).
- `tests/persona.py` controlla anche che nello Studio uomo non compaiano parole da trucco.

---

# Stylista 4.20.25 — Profili donna/uomo, barba e baffi, miniature complete

- **Miniature**: aggiunte le foto per 37 stili uomo e 5 onde/ricci (ora 170 su 170, badge «Nuovo» rimosso dai ritagli).
- **Profilo donna**: nello Studio capelli non compaiono più il selettore Femminile/Maschile né le schede Uomo e Barba, nemmeno se lo stato è rimasto da un profilo precedente.
- **Profilo uomo**: lo Studio non rimanda più a «Capi». Si apre come «Capelli e barba» (barra con la sola voce Capelli, consulente trucco e analisi viso nascosti) con le schede **Uomo** (37 tagli) e **Barba e baffi** (17 stili: barba 3 giorni, corta, media, folta, lunga, pizzetto, Van Dyke, ad ancora, collare, balbo, basette, baffi all'inglese/manubrio/sottili/ferro di cavallo, soul patch, senza barba).
- Taglio e barba si scelgono e si applicano insieme con l'AI; con la sola barba il prompt dice all'AI di non toccare i capelli.
- Cambio profilo dal vivo: la barra e le schede si aggiornano subito e le selezioni maschili vengono azzerate.
- Le miniature della barba sono silhouette disegnate (nessuna foto fornita per ora).
- **Test**: nuovo `tests/persona.py` (19 controlli); `tests/hair-thumbs.mjs` ora conta anche le barbe.

---

# Stylista 4.20.24

- **Profilo**: interruttore «Saluto vocale (una volta al giorno)», acceso di default. Spento: niente saluto automatico né dopo il nome; il tasto 🔊 in Home continua a funzionare.
- **Test**: `tests/hair-thumbs.mjs` controlla che ogni miniatura abbia il suo preset, sia elencata nel catalogo e non manchi il file; `tests/onboarding.py` verifica anche l'interruttore.

---

# Stylista 4.20.23 — Pulizia

- I 19 file `CHANGELOG-4.20.x.md` sono uniti in un solo `CHANGELOG.md`.
- Rimosso da `guide.js` il secondo avvio di ripiego (senza passo nome): l'avvio guidato è solo in `onboarding.js`.

---

# Stylista 4.20.22

- **Profilo**: nuova scheda «Il tuo nome» (minimo 2 lettere, Invio per salvare). Home e saluto si aggiornano subito.
- **Voce**: se l'elenco delle voci del telefono arriva in ritardo, l'app aspetta (max ~0,9 s) e sceglie una voce italiana (it-IT, locale se possibile) invece di partire con la voce predefinita.
- **Test**: `tests/onboarding.py` verifica passo nome, blocco nome vuoto/1 lettera, saluto vocale = solo saluto + nome, voce italiana con voci in ritardo, nessun saluto doppio, cambio nome dal Profilo.

---

# Stylista 4.20.21 — Miniature capelli

- Sostituite le silhouette disegnate con le miniature fotografiche fornite (128 acconciature, `assets/hair/thumb/<id>.jpg`).
- Ritaglio dagli screenshot: bordo, didascalia e badge «Nuovo» rimossi (il badge resta disegnato dall'app sui preset nuovi).
- Ripiego automatico sulla silhouette se una foto non si carica o non esiste (uomo, onde a cavatappi/bagnate/glamour, ricci corti definiti, ricci lunghi scalati).
- Rimosse le vecchie foto inutilizzate in `assets/hair/*.jpg`.
- Le miniature si salvano in cache al primo uso e restano disponibili offline.

---

# Stylista 4.20.20 — Nome nell'avvio guidato

## Fix
- **Avvio guidato**: aggiunto il passo «Come ti chiami?» come primo passo (obbligatorio al primo avvio, minimo 2 caratteri, invio da tastiera supportato). Il nome è lo stesso usato dall'agente del mattino e dai comandi vocali (`stylista_user_name_v1`).
- **Benvenuto vocale**: ora dice solo saluto + nome (es. «Buongiorno, Marco.»), senza outfit, meteo o altre frasi. Vale per il saluto automatico del giorno e per la conferma del nome in Home.
- Il saluto vocale automatico non parte finché non c'è un nome; dopo il passo nome non viene ripetuto lo stesso giorno.
- Numerazione dei passi dell'avvio guidato calcolata in automatico.

---

# Stylista 4.20.15 — Taglio UX Home

## Principio
Una domanda, una risposta, un’azione.

## Sopra la piega
- Agente del mattino (compatto)
- Meteo compatto
- **Outfit del giorno** (card principale)
- Approfondisci AI demosso a link secondario

## Sotto: «Altro per oggi» (chiuso di default)
- Indossa di più (badge se ci sono capi)
- Capsule della settimana
- Style check

Stato memoria: riga discreta, non hero.

---

# Stylista 4.20.14 — Stabilizzazione

## Cosa include questa build
Tutto il percorso 4.20.x consolidato:

- Style Memory + ranking + feedback
- Indossa di più / Capsule / Agente del mattino
- AI on-demand (approfondimento, piano capsule, reinserimento, style check, sintesi profilo, what-if)
- Comandi vocali
- Condividi / esporta capsule
- Versione e log novità allineati in **Aggiornamenti**

## Fix
- `updates.js` non restava più fermo a 4.19.0
- Stringhe versione in impostazioni aggiornate

---

# Stylista 4.20.13 — Comandi vocali

## Novità

- Pulsante microfono in header
- Riconoscimento **italiano** via Web Speech API (browser)
- Intent locali (zero quota):
  - «cosa mi metto», «rigenera», «salva outfit»
  - «capsule», «condividi capsule», «esporta capsule»
  - «indossa di più», «style check», «approfondisci»
  - «profilo», «armadio», «prova», «trucco», «impostazioni»
  - «aiuto» per elenco comandi
- Se la frase non matcha: tenta di inviarla allo Stylista (se disponibile)

Richiede permesso microfono. Su browser senza Speech API il pulsante resta disabilitato.

---

# Stylista 4.20.12 — Condividi / Esporta capsule

## Novità

Sulla card **Capsule della settimana**:
- **Condividi** → Web Share API se disponibile, altrimenti copia testo negli appunti
- **Esporta** → file `.txt` con elenco pezzi, rationale e (se presente) piano AI della settimana

Nessuna foto inviata: solo testo generato dal tuo armadio.

---

# Stylista 4.20.11 — What-if colore

## Novità

Nella scheda **Modifica capo**:
- Sezione **E se fosse…**
- Palette colori (navy, nero, beige, oliva, bordeaux, …)
- Anteprima locale con tinta sul foto-capo (l’originale non si modifica)
- **Consiglio AI su questo colore** (on-demand): aderenza al profilo + 2 abbinamenti dall’armadio + occasione

Zero image-generation: solo canvas locale + testo AI opzionale.

---

# Stylista 4.20.10 — Insights memoria

## Novità

In **Profilo**:
- Card **Cosa ha imparato su di te**
- Segnali, capi con storia, tendenza formalità
- Colori in salita, pezzi più in evidenza, pezzi da riscoprire
- **Sintesi AI** on-demand (ritratto di stile in ~90 parole)

Tutto calcolato in locale; l’AI solo se la chiedi.

---

# Stylista 4.20.9 — Agente del mattino

## Novità

Card in cima alla Home:
- **Il tuo look di oggi** con frase proattiva locale (saluto, meteo, tono settimana/weekend, memoria)
- **Vedi l’outfit** → scroll alla card giornaliera
- **Altra proposta** → rigenera l’outfit del giorno
- **Frase AI** (on-demand) → una sola frase stylist personalizzata, cached per il giorno

Locale di default; AI solo se la richiedi.

---

# Stylista 4.20.8 — Style Check

## Novità
Card **Style check** in Home:
- Gallery o Camera
- Anteprima ridimensionata (max 1024px)
- **Analizza look** → AI vision su proporzioni, colori, occasione
- Niente giudizi su corpo/viso/età
- Contesto: meteo, profilo, memoria, eventuale outfit del giorno

Quota solo se avvii l’analisi.

---

# Stylista 4.20.7 — AI su “Indossa di più”

## Novità

Su ogni capo in **Indossa di più**:
- **Usa in un look** (come prima → va allo stylist)
- **Come reinserirlo** → AI propone 3 look concreti usando solo l’armadio reale

Il motore locale pre-filtra i candidati (ranking memoria + formalità).
L’AI scrive abbinamenti e occasioni. Quota solo se premi il pulsante.

---

# Stylista 4.20.6 — AI dove serve

## Novità

L’AI entra **on-demand** nei punti ad alto valore (consuma quota solo se la usi).

### Outfit del giorno
- Pulsante **Approfondisci con AI**
- Genera: perché funziona oggi + 2 consigli di styling + una mini-variante
- Usa i capi già scelti dal motore locale + profilo + preferenze memoria

### Capsule della settimana
- Pulsante **Piano AI della settimana**
- Piano Lun→Ven + idea weekend usando solo i pezzi della capsule

### Principio
1. Locale decide i capi (zero quota)
2. AI scrive styling / piano quando la chiedi tu
3. Se non c’è proxy/chiave, i pulsanti spiegano di configurare Impostazioni

---

# Stylista 4.20.5 — Contesto temporale + “Perché questo look”

## Novità

### Consapevolezza del giorno
- **Outfit del giorno** (modalità Auto): Lun–Ven privilegia un filo più di formalità, weekend più rilassato
- **Capsule della settimana**: target di formalità adattato al giorno in cui la generi
- Nota sotto l’outfit: «tono settimana» / «tono weekend»

### “Perché questo look”
Quando la memoria ha abbastanza segnali, sotto l’outfit del giorno compare una mini-spiegazione:
- quale pezzo è in evidenza perché tra i più usati/graditi
- se ha incluso pezzi da riscoprire per far girare l’armadio

Tutto locale, zero AI.

---

# Stylista 4.20.4 — Memoria visibile

## Novità

### Stato memoria in Home
- Barra compatta sotto le stats: **Memoria attiva / in apprendimento / avviata**
- Mostra quanti segnali ha raccolto e, se utile, un colore in salita
- Si aggiorna subito dopo ogni ♥ / ✕ / Indossato

### Capsule più smart
- Cerca di includere sia un pezzo un po’ più formale sia uno più casual
- Rationale più chiaro (“orientata sul formale/casual”)

### Refresh live
Dopo un feedback si aggiornano insieme:
- stato memoria
- Indossa di più
- Capsule della settimana

Tutto continua a essere 100% locale.

---

# Stylista 4.20.3 — Capsule della settimana

## Novità

### Capsule settimanale (locale)
- Nuova card in **Home**: “Capsule della settimana”
- Seleziona 8–10 pezzi versatili che coprono top, bottom, shoes, outerwear…
- Tiene conto di:
  - i tuoi gusti (Style Memory)
  - formalità tipica
  - meteo previsto (se disponibile)
- **Rigenera capsule** per una variante diversa
- **Salva come outfit** per tenerla negli outfit salvati

Tutto calcolato on-device, zero chiamate AI.

### Già presente
- Indossa di più
- Feedback ♥ / ✕ / Indossato
- Outfit del giorno personalizzato con memoria

---

# Stylista 4.20.2 — Outfit del giorno con memoria

## Novità

### Ranking locale nell’Outfit del giorno
Il motore di “Cosa mi metto oggi?” ora integra **StylistaMemory**:
- I capi che ti sono piaciuti o che hai usato di più pesano di più
- I capi sottoutilizzati ricevono un leggero boost (così l’armadio resta vivo)
- I vincoli di meteo, formalità e dress code restano prioritari (la memoria non li spezza)

Quando hai dato almeno 3 feedback, sotto l’outfit compare la nota  
**«personalizzato sulle tue scelte»**.

### Salvataggio dall’home
Salvando l’outfit del giorno dalla home, la memoria viene aggiornata subito (come per gli outfit generati dall’AI).

### Già presente (4.20.0–4.20.1)
- Card **Indossa di più**
- Pulsanti ♥ / ✕ / Indossato sugli outfit generati
- Zero chiamate AI aggiuntive

## Effetto pratico
Più usi like/dislike e “Indossato”, più l’outfit del mattino diventa *tuo* — anche senza spendere quota AI.

---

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

---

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
