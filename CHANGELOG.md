# Changelog — Saponella

Le novità di ogni versione, dalla più recente. Ogni rilascio aggiorna questo file insieme a SPEC e README.
Dalla 1.18 le voci vengono dalla storia dei commit (con la data); prima della 1.18 sono ricostruite dai
requisiti utente della SPEC, che portano la versione in cui sono nati, e non hanno data.

## Prossima versione — in raccolta, non ancora implementata

Le modifiche si raccolgono qui e si sviluppano tutte insieme in una sessione unica, quando il committente
lo decide.

### Decise

- **Molla più avanti**: non debutta più nel prato; il suo equivalente nell'originale (Banebou) arriva
  molto dopo, ed è difficile da gestire perché salta qua e là. Dove debutta si decide nella sessione.
- **Prato di soli Quadrotti**: i primi due schemi (Omaggio e Scaffali) restano come sono; dal terzo, la
  Chiocciola, i Quadrotti aumentano di numero per tenere la difficoltà al posto di Molla e Svolazzo.
- **Svolazzo che rispetta i blocchi**: continua a volare, ma non attraversa più blocchi e ripiani (oggi
  li attraversa, come la balena che arriva allo scadere del tempo). Così è più gestibile, e se ne possono
  mettere di più, soprattutto negli schemi chiusi.
- **Mostri dosati nel tempo**: introdurli più lentamente lungo la campagna; l'ordine si decide finita la
  rassegna dei mostri (fatti finora: Quadrotto, Molla, Svolazzo).

- **Schemi dal 3 al 10 rivisti con fun, challenging e wow** (principi di design nella SPEC, sezione 0):
  il layout resta, cambiano mostri e situazioni. Leve: più mostri (verso i sei, sette, otto
  dell'originale), un'idea riconoscibile per ogni schema, ingressi dei mostri a coreografia. Per ogni schema
  si prepara una scheda con l'idea, il numero e il tipo di mostri. Omaggio e Scaffali restano come sono.

### Da valutare

- Svolazzo che, oltre a rispettare i blocchi, insegue la rana aggirandoli, sul modello di Pulpul.
- Vite extra dai punti (proposta: a 30.000, a 100.000, poi ogni 150.000; massimo 9).
- Oggetti speciali rari come il bastone di Bubble Bobble: effetto da definire.
- Regole per alterare la casualità del tipo di bonus al punto bonus.
- Fissare a mano il punto bonus di uno schema, quando quello calcolato non piace.

### Storia e struttura della campagna — decisa a voce (20 dicembre)

- **Una trentina di schemi, ben fatti**, non cento: meno schemi, ognuno con forma, idea e colore propri.
- **Ripartizione decisa**: 5 schemi nel prato, 6 nell'acqua, 6 nella cava, 9 nel palazzo sotterraneo,
  4 nella base finale (30 in tutto).
- **Scelta veloce dello schema per sviluppo e test**: niente elenco di tutti e 30. Si sceglie prima la
  parte della discesa (prato, acqua, cava, palazzo, base), poi lo schema dentro quella parte; resta
  possibile andare dritti a un singolo schema. Serve allo sviluppatore e al tester per arrivare subito dove
  gli serve.
- **La discesa come filo conduttore**, dall'alto verso il basso: la rana parte all'aperto (prato), entra
  nello stagno e scende nell'acqua; poi entra in una **cava scavata nella roccia**, dove l'acqua è poca o
  manca, che si scopre essere la **tana di un gruppo di creature**; dopo l'ingresso grezzo cominciano
  **stanze decorate di un palazzo sotterraneo**, colorate e curiose; in fondo la **base del mostro finale**.
  Riferimento: Dungeon Meshi, dove si entra dall'alto in un dungeon e più sotto si trova il castello.
- **Mais** resta, col suo gioco, ma si sposta più avanti: diventa la **cucina del palazzo** dei mostri.
- **Prato a cinque schemi**: la **Scala doppia** esce dalla campagna e va nella **palestra** (gli schemi di
  prova della modalità sviluppatore). Omaggio e Scaffali restano come sono; la Chiocciola è il modello
  (tanta altezza, pezzi corti, verticali, figura riconoscibile). **Trampolini diventa un unico grande
  fiore** (deciso) che riempie lo schermo: i singoli petali, pezzi corti a tante altezze, sono i
  trampolini.
  Mostri: **tanti Quadrotti e un paio di api**. Le api sono lo Svolazzo, che qui debutta vestito da ape,
  nella versione che vola ma non attraversa i blocchi: ronza tra i petali e ci si incastra. È l'unica
  eccezione alla regola dei soli Quadrotti nel prato. I Quadrotti saltano di petalo in petalo, come sui
  trampolini.
- **Primo tuffo diventa la riva dello stagno** (deciso): trampolino in alto, ninfee e increspature d'acqua
  in basso, ultimo schema del prato. **La rana parte in alto** e scende verso il basso.
  Sul fondo uno **strato d'acqua vera**, fisso: dentro l'acqua la rana salta più basso e i mostri si
  invischiano (rallentano). Sono le stesse regole dell'acqua dell'Allagamento, ma ferme e senza
  l'evento: costo contenuto, e si possono riusare quando l'Allagamento verrà inserito.
  Mostri della riva: **Quadrotti sulle ninfee e un paio di pesci nell'acqua del fondo**, come anticipo
  dell'atto dell'acqua.
- **Nuovo mostro: un pesce vero** (nome deciso: Guizzo), diverso dal Saltarello vestito da pesce. Vive
  nell'acqua vera: dentro l'acqua non sente la gravità, nuota avanti e indietro e sale e scende; ogni
  tanto guizza fuori con un salto e ricade in acqua. L'acqua non lo rallenta.
- **Prato approvato nel suo insieme** (Omaggio, Scaffali, Chiocciola, Fiore, Riva); il wow della riva
  viene dall'acqua e dall'impressione di entrarci. Restano margini di miglioramento anche sui primi tre.
- **Scaffali troppo facile** (dal gioco): i mostri ci mettono troppo a partire e la rana, saltando veloce,
  sale in un attimo e li imbolla tutti. Può succedere nel primo schema, non dal secondo. Due cause:
  i mostri restano inerti per circa due secondi e mezzo dopo l'arrivo (fase d'ingresso), e gli scaffali
  sono tutti allineati e attraversabili da sotto, quindi saltando dritto si sale come in ascensore.
  **Deciso**: la fase in cui i mostri restano inerti scende a **un secondo** nei primi due schemi
  (Omaggio e Scaffali): lì il trucco riesce ancora, ma solo a chi è veloce. Dal terzo schema i mostri
  partono appena si sono posati. La forma di Scaffali resta simile allo schema dell'originale (scartata
  l'idea degli scaffali sfalsati).
- **Partenza della rana libera per schema**: non per forza in basso, ogni schema può farla partire dove
  serve alla sua idea (resta il vincolo che il punto bonus sia lontano dalla partenza).
- **Nuovo mostro alla Monsta** (le "balene" dell'originale): parte lento e piatto, poi impazzisce e vola
  da una parte all'altra, rimbalzando sui muri, e si va a incastrare nelle sagome. Oggi non c'è un mostro
  che si muova così. Ha l'aspetto di un **pipistrello**, con il comportamento della balena dell'originale:
  va in Mais e anche in altri schemi.

- **Bolle che diventano oggetti a fine schema** (deciso, come in Bubble Bobble): quando muore l'ultimo
  mostro, le bolle ancora in giro si trasformano in oggetti da prendere che danno punti (per esempio
  pannocchie); più bolle ci sono, più oggetti arrivano. La condizione deve essere comprensibile per il
  giocatore. Da chiarire quale: ogni 5 schemi, oppure la regola dell'originale sul punteggio (cifra delle
  decine uguale a quella delle centinaia, che si "allinea" rompendo bolle da 10 punti), o entrambe.
  Sostituisce la voce "Bolle che diventano punti" fra quelle da valutare.
- **Bolle e acqua**: si imbolla solo fuori dall'acqua. Una bolla sparata nell'acqua non cattura niente:
  sale in superficie e resta a galla sul bordo dell'acqua, senza arrivare al soffitto. Ingombra e fa
  confusione, ma in compenso, se a fine schema le bolle diventano oggetti, quelle a galla danno tantissimi
  oggetti.
- **Tutte queste decisioni vanno anche nella SPEC** (sezione 6, requisiti pianificati), e diventano
  requisiti tracciati quando si sviluppano.

### Modalità speciali — definite, per ora non si inseriscono

Il committente ha deciso di non inserirle per ora: restano qui come idee definite, fuori dalla prossima
sessione di sviluppo finché non lo dice lui. Cinque eventi che cambiano lo schema per un po'. Bozze illustrate nella pagina "Schemi di Saponella — in
sviluppo". Proposta di attivazione: i primi tre li dichiara lo schema (come oggi l'acqua), gli ultimi due
sono premi rari al punto bonus.

- **Allagamento** (lo schema si riempie d'acqua): a un certo momento l'acqua sale dal fondo fino al
  livello che lo schema dichiara, resta per un po' e poi scende. Sott'acqua la rana nuota (cade piano, e il
  salto si ripete come una bracciata più corta), le bolle salgono dritte e più lente, i mostri di terra
  rallentano e i pesci accelerano. Niente annegamento. Da tarare: la bracciata non deve portare ovunque,
  altrimenti lo schema perde il suo disegno.
- **Bolla fulmine**: bolle gialle con la saetta, che entrano dai varchi come le bolle d'acqua. Rompendone
  una, una saetta corre orizzontale verso dove guarda la rana, attraversa blocchi e mostri e li elimina
  tutti sulla sua riga, con punti che raddoppiano (1.000, 2.000, 4.000…). La rana non perde la vita ma resta
  stordita per un attimo. Si gioca di
  mira: mettersi alla riga giusta e girarsi dalla parte giusta.
- **Temporale** (fulmine): a ogni passaggio del temporale una saetta scende dal cielo su un mostro e lo
  trasforma in un diamante, da raccogliere. Al massimo cinque passaggi per schema. Nessun effetto sulla
  rana.
- **Fuoco** (la rana sputa fuoco): premio raro a tempo (circa 10 secondi). Al posto delle bolle la rana
  sputa palle di fuoco: volano dritte per la gittata, eliminano il primo mostro che toccano e, dove cadono,
  lasciano fiammelle per un paio di secondi. Senza bolle niente rimbalzi né catene: si scambia la mobilità
  con la potenza.
- **Raccolta punti** (lo schema diventa raccolta punti): premio raro, una pozione. I mostri spariscono in
  uno sbuffo e lo schema si riempie di frutta su tutti gli appoggi raggiungibili (in Omaggio sono 49
  oggetti). Ci sono 15 secondi per prenderne il più possibile; prenderli tutti dà un premio pieno. Poi si
  scende allo schema successivo. Le posizioni vengono dal modello di raggiungibilità, quindi si possono
  prendere tutti.

Deciso: il "fulmine" è il temporale. Da decidere quando si inseriranno: dove debutta ciascuna modalità e
con che frequenza escono i premi rari.

## 1.27.0 — 2026-12-14

- **Scorrimento fra gli schemi**, come nell'originale: finito uno schema lo schermo scorre verso il basso,
  lo schema finito sale e il successivo arriva da sotto, mentre la rana scende nella sua bolla fino alla
  partenza nuova. Dà il senso della discesa. Vale anche per la grafica Matrix.
- Aggiunto questo CHANGELOG, ricostruito dalla storia dei commit e dalla SPEC.

## 1.26.0 — 2026-12-14

- Il **Quadrotto insegue la rana, leggero**: ogni secondo e mezzo, una volta su tre (una su due da
  arrabbiato), si volta verso di lei e sceglie se salire o scendere per raggiungerla. In media le sta un
  tassello più vicino.
- Nella galleria degli schemi la scheda del Quadrotto descrive l'inseguimento.

## 1.25.0 — 2026-12-13

- **Un solo power-up per livello**: compare dopo 10 s, di tipo casuale, sempre nello stesso posto di quello
  schema, il **punto bonus** (un appoggio raggiungibile, lontano almeno 8 tasselli dalla partenza). Le
  catene di mostri non fanno più cadere power-up.
- **10 punti** per ogni bolla rotta (anche per catena, anche con un mostro dentro) e per ogni rimbalzo su
  una bolla; nulla per le bolle che scadono da sole.
- Nella galleria il punto bonus è segnato col riquadro giallo ★; nuova sezione **I mostri** con immagine,
  nome, comportamento, punti, pericolosità e debutto.

## 1.24.0 — 2026-12-13

- Modalità sviluppatore: il **pannello** è una fascia di cinque righe semitrasparente, in alto o in basso
  dalla parte opposta alle rane, così il personaggio resta sempre visibile.
- **Tasti di sviluppo** spostati su tasti che nessuno schema di gioco usa (I, E, U, Y, Q, − +): i vecchi
  K, L, F, G, H e il punto erano diventati tasti di gioco.
- Su telefono la barra dei comandi di sviluppo sta su una riga che scorre di lato.

## 1.23.0 — 2026-12-13

- Nuovo schema **Chiocciola** nel prato: guscio a spirale di blocchi e ripiani in cui si entra saltando da
  sotto, con piede, testa e antenne. Il prato passa a sei schemi.

## 1.22.0 — 2026-12-13

- Corretto: in **Zigzag** la rana entrava col corpo nel gradino di sopra e poi cadeva. Ora chi sta in piedi
  non entra mai di lato in un ripiano; sulle scale si sale saltando. In aria i ripiani si attraversano
  ancora.

## 1.21.0 — 2026-12-11

- **Comandi** secondo lo skill arcade-platform-input: da soli i tasti per destrimani (frecce, Z/X) e per
  mancini (A/D, K/L) funzionano insieme; in due le mani restano lontane; niente più Ctrl, Alt e Cmd.
- **Gamepad**, assegnati ai giocatori in ordine di collegamento.
- Finestra **COMANDI**: preset, rimappatura con i conflitti mostrati (scambia o annulla), pad, comandi
  touch personalizzabili (specchio, dimensione, spostamento), area di prova, ripristini.
- Fuori fuoco nessun tasto resta premuto e la partita va in pausa.

## 1.20.0 — 2026-12-11

- Tasti da soli WASD + Ctrl (ritirati nella 1.21).
- Scritte del titolo più leggibili: contorno scuro e velo più scuro.
- A partita in corso il browser chiede conferma prima di chiudere la scheda.

## 1.19.0 — 2026-12-11

- **Storia in tre atti**: il prato (con erba animata), l'acqua (riva, stagno, gocce, vesti acquatiche dei
  mostri) e gli scogli sott'acqua.
- Nuovo mostro **Quadrotto** e schema **Omaggio**, omaggio al primo livello del genere.
- **Imbuto**, omaggio al livello 10: la rana parte in una grotta chiusa da una tenda d'alghe che i mostri
  non attraversano.
- Il Saltarello fa il salto grande solo con la rana quasi sopra.

## 1.18.0 — 2026-12-09

- Font a pixel in stile anni '80 per tutte le scritte.
- Tasti comuni e rimappabili.
- Modalità cooperativa a due giocatori sulla stessa tastiera.

## Versioni precedenti

Ricostruite dai requisiti utente della SPEC.

- **1.17**: modalità notte per alcuni schemi, con luce attorno alla rana e alle bolle.
- **1.16**: palestra per provare movimenti e salti; schemi a più stanze collegate da porte.
- **1.15**: dal basso si sale attraverso qualunque ripiano; 1.15.1: pile di tasselli che si attraversano
  saltando, con atterraggio in cima solo se c'è spazio per il corpo.
- **1.14**: il Chicco, che resta poco nella bolla e se ne esce si raddoppia; schema con una parola scritta
  in blocchi.
- **1.13**: secondo stile grafico, ispirato all'ASCII art e a Matrix.
- **1.12**: schema a forma di mostro.
- **1.11**: schema a piramide con acqua che scende dal soffitto.
- **1.10**: blocchi agli estremi dei ripiani del primo schema.
- **1.9**: i camminatori accelerano col tempo; bolle d'acqua che salgono e liberano un fiotto.
- **1.8**: schema d'apertura a quattro ripiani.
- **1.7**: un unico elenco di schemi ordinato per difficoltà; tre schemi traguardo; fase d'ingresso a
  inizio schema.
- **1.6**: comandi touch nello schermo; camere raggiungibili solo con le bolle; comandi di sviluppo anche
  da telefono.
- **1.5**: una dozzina di schemi disegnati a mano; scelta dello schema in modalità sviluppatore.
- **1.4**: scudo con poche cariche.
- **1.3**: modalità sviluppatore.
- **1.2**: altri tipi di mostri, rimbalzo sulle bolle, schemi generati a caso ispirati alle lettere.
- **1.1**: power-up.
- **1.0**: platform arcade a schermata singola con bolle e mostri, 4 livelli, tastiera e touch, un unico
  file HTML offline, grafica e audio originali.
