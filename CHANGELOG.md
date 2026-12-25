# Changelog — Saponella

Le novità di ogni versione, dalla più recente. Ogni rilascio aggiorna questo file insieme a SPEC e README.
Dalla 1.18 le voci vengono dalla storia dei commit (con la data); prima della 1.18 sono ricostruite dai
requisiti utente della SPEC, che portano la versione in cui sono nati, e non hanno data.

## Prossima versione — in raccolta, non ancora implementata

Le modifiche si raccolgono qui e si sviluppano tutte insieme in una sessione unica, quando il committente
lo decide.

### Decise

- **Rassegna delle ultime due parti della discesa**, come quella fatta per il prato e per la cava:
  disegnare gli schemi del palazzo sotterraneo (9) e della base finale (4), e ridistribuire quelli
  dell'acqua (oggi 10 invece di 6) e quelli ancora da assegnare (oggi 16). La cava è fatta (1.29).
- **La cava come un dungeon**, a partire dall'Imbocco della tana: la rana entra dall'alto, come se
  scendesse nella cava; corridoio stretto in alto, camere scavate nella roccia collegate da passaggi
  corti, nicchie da cui escono i mostri. Sistemare l'asimmetria a metà altezza (roccia solo a sinistra).
  Schizzo approvato per la discesa (pagina in sviluppo): pozzo al centro del soffitto, due camere alte
  con un Pelosetto nella nicchia e uno su un ripiano alto per lato, sala in fondo con due camminatori;
  sei mostri in tutto.
- **Mostro nuovo, il Pelosetto**: simile al mostro del primo schema (il camminatore), ma più coriaceo. Per
  imbollarlo bisogna colpirlo tre volte: da vicino è molto pericoloso. La prima volta fa sorpresa. Ai
  primi due colpi arretra un poco, così si capisce che sta per essere imbollato; al terzo viene imbollato
  come gli altri, ma la bolla scatta subito in alto e va fatta scoppiare saltando o inseguendola. La sua bolla è
  molto più leggera delle altre: schizza verso l'alto e tende ad ammucchiarsi in alto. Aspetto: come
  batuffoli di lana, biancastro, per staccare sulle pareti scure della cava.
- **Secondo schema della cava: le celle.** Celle verticali a U, tre in alto e due in basso, ognuna con
  un saltarello dentro (ricorda uno schema dell'originale). Pareti alte cinque tasselli: il saltarello
  non esce (salta poco più di quattro), la rana sì (sei). Si catturano entrando nella cella, a rischio
  della vita, oppure col fuoco o coi fulmini (da legare alle modalità speciali, oggi sospese). Più
  difficile, come l'originale: niente ripiani laterali (si sale saltando sulle bolle o passando dentro
  le celle da sotto), due aperture nel soffitto e due nel pavimento, ai lati, nelle stesse colonne,
  larghe quattro tasselli fin sopra il bordo delle celle alte, così chi cade si posa sul bordino.
  Schizzo nella pagina in sviluppo.
- **Terzo schema della cava: la Grotta del Vento**, ispirata alla grotta vera dove soffia un forte vento
  sotterraneo. Un vento verticale fortissimo trascina in alto le bolle coi mostri imbollati: escono dal
  soffitto e rientrano dal pavimento, girando di continuo (come in alcuni schemi dell'originale). Con
  tanti mostri imbollati lo schema diventa complesso. Il vento spinge tutte le bolle, piene e vuote, ma
  non i personaggi. Soffia a raffiche, con pause, così sembra davvero vento e non una gravità al
  contrario; all'inizio quasi non ci si accorge che c'è. Al centro una punta di roccia scende dal
  soffitto e una sale dal pavimento; due aperture in alto e due in basso, nelle stesse colonne, ai
  lati delle punte, così il vento è bilanciato. Niente decorazioni che non servono al gioco. Sette
  pipistrelli, cinque raccolti in un nido in alto a destra, da cui escono svolazzando e poi si spargono.
  Nelle colonne del vento non c'è niente su cui cadere: va bene così, come nell'originale, perché in aria
  la rana si sposta di lato e ne esce.
- **Quarto schema della cava, in discussione: la Miniera, pareti da rompere con le bolle.** Gallerie a
  strati, a destra e a sinistra alternate, dal basso fino in cima (4 o 5 strati); la rana parte in basso.
  Le gallerie sono divise in celle con tanti mostri imprigionati che vanno avanti e indietro. Rompere
  una cella con un mostro solo sarebbe troppo facile: l'idea è un rompicapo, in cui l'ordine delle
  pareti che rompi decide quanti mostri ti arrivano addosso insieme, e solo uno o due modi permettono
  di sopravvivere e imbollarli tutti. Fattibile con un tassello nuovo di roccia friabile che si rompe
  dopo qualche bolla; il modello di raggiungibilità dovrà tenerne conto. Le pareti le rompe solo la
  rana, con tre colpi di bolla; i mostri no. La roccia friabile è piena da ogni lato, anche dal basso.
  Schizzo nella pagina in sviluppo: quattro gallerie a zig-zag, sette stanzette con due mostri, scorciatoie
  nel soffitto che fanno cadere addosso i mostri di sopra. In due, la seconda rana nasce nel corridoio
  accanto alla prima, non specchiata (a sinistra finirebbe sotto un mostro).
- **Partenza della seconda rana scelta dallo schema**: un segno nuovo negli schemi per dire dove nasce la
  seconda rana, quando la posizione specchiata non va bene (oggi, se lo schema non è simmetrico, nasce
  sopra la prima). Schizzo nella pagina in sviluppo.

### In discussione

- **Un colore per ogni schema**, dentro la famiglia di colori della sua parte. Il Fiore e Primo tuffo ce
  l'hanno già.

### Da valutare

- Svolazzo che, oltre a rispettare i blocchi, insegue la rana aggirandoli, sul modello di Pulpul.
- Soglie e premi della serie, dei mostri sconfitti e del bonus lampo: nella 1.29 sono una prima
  proposta (vedi sotto), da tarare giocando.
- Schemi forse troppo facili in due: per ora la risposta sono i premi a chi resta vivo; se non basta,
  ritoccare la difficoltà degli schemi.
- Regole per alterare la casualità del tipo di bonus al punto bonus.
- Fissare a mano il punto bonus di uno schema, quando quello calcolato non piace.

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

## 1.33.0 — 2026-12-25

- **Vite extra dai punti**: una vita a 50.000 punti, una a 150.000 e poi una ogni 150.000, con la scritta
  VITA EXTRA!, fino a 9 vite. In due ognuno coi suoi punti. Le soglie vengono da una stima sui 38 schemi:
  un giocatore medio fa 10-15 mila punti a schema, uno bravo circa 20 mila; il primo prende circa 3 vite
  in tutta la campagna, il secondo circa 5.
- **La serie senza morire dà solo punti**: 1.000 per schema della serie fino a 5.000 (prima 10.000), e non
  dà più vite.
- Le catene di mostri restano a potenze di due: 1.000, 2.000, 4.000… fino a 64.000.
- 242 test; 7 difetti iniettati per mutazione, 6 intercettati e 1 equivalente.

## 1.32.0 — 2026-12-25

- **Ghiaccio di Natale**: nel periodo natalizio lo schema 2 (Scaffali) è scivoloso. La rana prende
  velocità piano e scivola quando molla il tasto; in aria il controllo resta pieno, contro un muro ci si
  ferma. Sui ripiani c'è la lastra azzurra al posto della neve e all'inizio compare SI SCIVOLA!. I mostri
  non scivolano. `?natale=1` lo fa provare in qualunque giorno.
- 241 test; 9 difetti iniettati per mutazione, tutti intercettati.

## 1.31.0 — 2026-12-25

- **Bolle e bastone**: col bastone, a fine schema ogni bolla rimasta diventa una torta da 2.000 punti,
  lì dov'è, oltre alle otto torte che spuntano. Se nello stesso schema scatterebbe il raccolto, vince il
  bastone: le bolle diventano torte invece che pannocchie.
- 238 test; 4 difetti iniettati per mutazione, tutti intercettati.

## 1.30.0 — 2026-12-25

- **Tema di Natale automatico**: dall'8 dicembre al 6 gennaio il gioco si veste da solo. Neve che cade
  dietro mostri e rane, neve sui ripiani, una ghirlanda di lucine che lampeggiano sotto l'HUD, il cappello
  da Babbo Natale alla rana (anche nel titolo, con gli auguri "BUONE FESTE!" ai lati) e una cornice rossa,
  bianca e verde attorno allo schermo e ai pulsanti. Sott'acqua, negli scogli, niente neve. Si può
  forzare con `?natale=1` o spegnere con `?natale=0`. È solo grafica: la partita non cambia.
- 237 test; 15 difetti iniettati per mutazione sul tema, 14 intercettati e 1 equivalente.

## 1.29.0 — 2026-12-24

La sessione di sviluppo con le modifiche raccolte dopo la partita a due del 24 dicembre, più il backlog
deciso (serie, mostri sconfitti, premi) e la cava.

- **Correzione: scale a gradini d'angolo** (Zigzag). Scendendo con un piede su un gradino e il corpo che
  sfiorava il gradino di sopra si passava in mezzo, fino alla scala sotto. Ora ci si posa, scostati del
  minimo (al più 12 px) dove il corpo sta libero e il piede resta sul gradino. Verificato saltando da ogni
  gradino in tutte le direzioni: prima 55 passaggi in mezzo, ora nessuno.
- **Correzione: passaggio dal fondo al soffitto**. Rientrando dall'alto un corpo poteva posarsi sopra la
  riga del soffitto, fuori dallo schermo, e restarci camminando invisibile: per questo a volte mostri e
  rane ci mettevano di più e non si capiva perché. Sopra il soffitto non ci si posa più: si scende
  attraverso la riga del soffitto.
- **Serie senza morire**: chi finisce uno schema senza perdere vite allunga la serie; dal secondo schema
  la serie si annuncia a fine schema con un premio di 1.000 punti per schema della serie (fino a 10.000),
  e ogni 5 schemi di fila dà una vita. Perdere una vita la azzera.
- **Mostri sconfitti**: si contano per giocatore. Ogni 25 una scritta ("25 MOSTRI!") e un power-up al
  punto bonus; ogni 100 il power-up è il bastone. Il totale compare nella schermata di fine partita.
- **Bonus lampo**: finire uno schema entro 20 secondi dà 3.000 punti, entro 40 secondi 1.000.
- **Bastone**, come la bacchetta dell'originale: un power-up raro. Chi lo prende, a fine schema vede
  spuntare otto torte da 2.000 punti una dopo l'altra, su posti raggiungibili, con più tempo per prenderle.
- **Le scritte dei premi** stanno ferme sotto LIVELLO COMPLETATO e restano di più, per leggerle.
- **In due, la bolla spinge il compagno**: la bolla soffiata contro l'altra rana, se la prende davanti, la
  spinge nella sua direzione e la fa piangere un po' (lacrime e singhiozzo); se la prende alle spalle
  scoppia sulla schiena, come con le creste dei draghetti dell'originale. Solo le bolle vuote, e la
  propria bolla non tocca chi l'ha soffiata.
- **La cava**: sei schemi nuovi dopo l'acqua, col tema della roccia: Imbocco della tana, Miniera,
  Gallerie, Radici, Stalattiti e la Tana, buia, in fondo. Pipistrelli nelle radici e fra le stalattiti.
  La campagna ha ora 38 schemi.
- 234 test; 37 difetti iniettati per mutazione sulle novità, tutti intercettati.

## 1.28.0 — 2026-12-20

La sessione di sviluppo con le modifiche raccolte dal 14 al 20 dicembre.

- **La discesa in parti**: prato, acqua, cava, palazzo sotterraneo, base del mostro finale, per circa trenta
  schemi (5, 6, 6, 9, 4). Per ora sono definiti il prato e l'ordine: gli schemi non ancora assegnati stanno
  fra la cava e il palazzo, e **Mais** diventa la cucina del palazzo, con due pipistrelli.
- **Prato a cinque schemi**: Omaggio, Scaffali, Chiocciola, Fiore, Primo tuffo.
  - **Chiocciola**: sei Quadrotti, uno per giro della spirale.
  - **Fiore** (era Trampolini): un unico grande fiore che riempie lo schermo, coi petali come trampolini,
    lo stelo di blocchi e le foglie; un Quadrotto per petalo e due api.
  - **Primo tuffo**: la riva dello stagno. La rana parte dal trampolino in alto e scende verso l'acqua
    vera, con le ninfee sul pelo; Quadrotti sulle ninfee e due Guizzi nell'acqua. Schema chiuso sopra e
    sotto.
  - La **Scala doppia** esce dalla campagna e va nella palestra.
  - Nel prato solo Quadrotti, salvo le api e i Guizzi; la **Molla** debutta nella Torre.
  - Ogni schema può far partire la rana dove vuole.
- **Acqua vera**: dentro si salta più basso e i mostri di terra si invischiano; si imbolla solo fuori
  dall'acqua; una bolla sparata nell'acqua sale e resta a galla sul pelo.
- **Mostri nuovi**: il **Guizzo**, pesce che nuota nell'acqua vera e ogni tanto salta fuori; il
  **pipistrello**, che vola calmo e piatto e poi impazzisce in diagonale come la balena dell'originale.
- **Svolazzo**: vola ma non attraversa più ripiani e blocchi; nel Fiore veste da ape.
- **Raccolto**: a fine schema le bolle rimaste diventano pannocchie da 500 punti, ogni quinto schema o
  quando il punteggio ha la cifra delle decine uguale a quella delle centinaia (come nell'originale); due
  scritte dicono il perché.
- **Ingresso dei mostri**: nei primi due schemi restano fermi un secondo dopo essere arrivati (prima erano
  due secondi e mezzo); dal terzo partono appena posati. Scaffali resta con la forma dell'originale.
- **Scelta veloce dello schema** in modalità sviluppatore: prima la parte della discesa, poi lo schema; la
  palestra è l'ultima parte.
- Riequilibri dell'acqua per tenere l'ordine della storia: Scale della riva apre la parte, Torri di sapone
  la chiude con due pesciolini in più; Zigzag, Torre e Pozzo con più mostri, come nella proposta.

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
