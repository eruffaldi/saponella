# SPEC — Saponella v1.10.0

Specifica dei requisiti, tracciabilità verso i test e analisi dei rischi.
Suite: `src/tests/app.test.ts` (ogni test cita l'ID nel titolo). Stato: **111/111 superati** (tsc + vitest, Node 22). I test delle funzionalità nuove sono validati per mutazione: 51 difetti iniettati in totale, 51 intercettati (2 al primo giro erano sopravvissuti e hanno portato a riscrivere SSR-BUB-08 e SSR-PHY-06).

## 1. Requisiti utente (UR)

| ID | Requisito |
|---|---|
| UR-01 | Giocare un platform arcade a schermata singola: si intrappolano i nemici in bolle e le si fa scoppiare. |
| UR-02 | Almeno 3 livelli con layout e nemici diversi (consegnati: 4). |
| UR-03 | Giocabile da tastiera su desktop e con controlli touch su smartphone. |
| UR-04 | Un unico file HTML, apribile offline anche da `file://`, senza rete a runtime. |
| UR-05 | Grafica e audio originali, nessun asset di terzi. |
| UR-06 | Power-up che potenziano la ranocchia o cambiano l'andamento del livello. *(v1.1)* |
| UR-07 | Altri tipi di mostri, oltre ai tre iniziali. *(v1.2)* |
| UR-08 | Si può salire sulle bolle saltandoci sopra. *(v1.2)* |
| UR-09 | Modalità a schemi generati a caso, alcuni ispirati a una lettera dell'alfabeto. *(v1.2)* |
| UR-10 | Modalità sviluppatore per provare un livello preciso senza rigiocare tutto. *(v1.3)* |
| UR-12 | Una dozzina di schemi disegnati a mano nello stile dei platform a bolle da sala giochi. *(v1.5)* |
| UR-13 | Selezionare in debug lo schema in cui giocare. *(v1.5)* |
| UR-14 | I comandi touch devono stare nello schermo, con audio e pausa in secondo piano. *(v1.6)* |
| UR-16 | Raggiungere i comandi di sviluppo, selezione dello schema compresa, anche da telefono. *(v1.6)* |
| UR-17 | Un unico elenco di schemi, ordinato per difficoltà. *(v1.7)* |
| UR-18 | Tre schemi "traguardo" più ampi, come i livelli-pietra miliare del genere. *(v1.7)* |
| UR-20 | Uno schema d'apertura a ripiani, sul modello di un livello iniziale del genere: quattro ripiani della stessa larghezza, doppio accesso sopra e sotto. *(v1.8, rifatto in v1.9)* |
| UR-23 | Blocchi agli estremi dei ripiani del primo schema: i camminatori rimbalzano senza cadere, e salirci è più difficile. *(v1.10)* |
| UR-21 | I camminatori accelerano col passare del tempo e tentano sempre più spesso di saltare fra i ripiani. *(v1.9)* |
| UR-22 | Bolle d'acqua che salgono dal basso: rotte liberano un fiotto che scorre, travolge i nemici lasciando diamanti e trascina anche il giocatore, che si libera saltando. *(v1.9)* |
| UR-19 | Fase d'ingresso a inizio schema: i nemici scendono in posizione e restano fermi qualche secondo, finestra utile per la strategia. *(v1.7)* |
| UR-15 | Ammettere camere raggiungibili solo con le bolle, come nel genere, purché non siano trappole. *(v1.6)* |
| UR-11 | Pulsante scudo con poche cariche: 300 ms che respingono i nemici; potenziato li stordisce. *(v1.4)* |

## 2. Requisiti di sistema (SR)

| ID | Requisito | Deriva da |
|---|---|---|
| SR-LVL-00 | Il gioco contiene ≥ 3 livelli, validati all'avvio del livello. | UR-02 |
| SR-PHY | Fisica intera a passo fisso 60 Hz: gravità, salto, piattaforme monodirezionali, muri laterali, wrap verticale. | UR-01 |
| SR-BUB | Bolle: tiro, intrappolamento, galleggiamento, scoppio a catena, rimbalzo, fuga del nemico. | UR-01 |
| SR-ENM | Tre tipi di nemico (Molla, Svolazzo, Saltarello) con comportamento proprio e stato "arrabbiato". | UR-01, UR-02 |
| SR-GAME | Ciclo: titolo → intro → gioco → completato → … → vittoria/giro successivo; vite, game over, record, SBRIGATI, tempesta. | UR-01 |
| SR-DET | Simulazione deterministica: stesso seed e input ⇒ stesso stato. | qualità/testabilità |
| SR-ARC-01 | `src/game/` non importa rendering, audio, input né usa il DOM. | qualità/testabilità |
| SR-PKG | Bundle IIFE codificato **Base64** in contenitore non eseguibile, idratato dopo `DOMContentLoaded`. | UR-04 |
| SR-IN | Tastiera + touch multi-tocco (croce direzionale, SALTO, BOLLA, pausa, audio). | UR-03 |
| SR-PWR | Sei power-up: tre persistenti fino alla vita persa (velocità, gittata, cadenza), congelamento a tempo, bomba, vita extra; comparsa temporizzata e da catena. | UR-06 |
| SR-ENM-N | Tre nemici nuovi: Spruzzo (spara semi), Gommolo (rimbalza), Spettro (attraversa i muri, a tratti incorporeo). | UR-07 |
| SR-BOUNCE | Rimbalzo sulle bolle come meccanica di movimento: finestra di contatto più larga dello scoppio, buffer di pressione, grazia post-rimbalzo per scalare più bolle. | UR-08 |
| SR-GEN | Modalità CASUALE: schemi infiniti deterministici dal seme di partita, in quattro famiglie (lettera, specchio, gradinata, arcipelago), ognuno validato prima dell'uso. | UR-09 |
| SR-REACH | Modello di raggiungibilità costruito sulle costanti di fisica reali; nessuno schema viene proposto se contiene posizioni irraggiungibili. | UR-09 |
| SR-BLOCK | Nuovo tipo di tassello 'B', pieno in tutte le direzioni: ferma il movimento laterale e quello verso l'alto, mentre i ripiani '#' restano attraversabili di lato e dal basso. Ci si può stare sopra e scavalcarlo con un salto. | UR-23 |
| SR-RAMP | La velocità dei nemici cresce del 10% ogni RAMP_STEP fino a +50%, e con essa la frequenza dei tentativi di salto: la pressione aumenta anche prima di SBRIGATI. | UR-21 |
| SR-WATER | Bolle d'acqua che entrano da un varco del pavimento e salgono; al contatto col giocatore si rompono in un fiotto di gocce che scorre sui ripiani, cade dai bordi, travolge i nemici (che lasciano un diamante) e trascina il giocatore finché non salta. | UR-22 |
| SR-CAMP | Campagna unica: i 6 livelli iniziali più i 15 schemi in un solo elenco, ordinato per difficoltà crescente da una metrica esplicita (pericolosità dei nemici + quanto lo schema è stretto). Le modalità diventano CAMPAGNA e CASUALE. | UR-17, UR-18 |
| SR-SETTLE | All'ingresso in uno schema i nemici entrano dall'alto, si posano e restano inerti per T.SETTLE: non inseguono e non feriscono, ma si possono già imbottigliare. | UR-19 |
| SR-DEV-TOUCH | Attivazione dei comandi di sviluppo da touch: pulsante DEV fra le icone di servizio (pausa, audio), che accende e spegne. | UR-16 |
| SR-UI | Fila dei comandi a larghezze frazionarie (mai assolute), con i tre comandi di gioco in primo piano e audio/pausa come icone fuori dalla fila. | UR-14 |
| SR-SCH-POCKET | Il modello distingue zona raggiungibile a salti, camere (solo con le bolle) e trappole. Le camere sono ammesse; le trappole — posizioni da cui non si torna allo spawn — no, e non ci si può far comparire giocatore o nemici. | UR-15 |
| SR-SCH | Terza modalità SCHEMI: 12 livelli disegnati a mano, giocati in fila fino alla vittoria, selezionabili dal titolo. | UR-12 |
| SR-SEL | Selettore di livello nei comandi di sviluppo: elenco con nomi, navigabile da tastiera e da touch, che carica la voce scelta e congela il gioco mentre è aperto. | UR-13 |
| SR-SHD | Scudo: terzo pulsante, cariche limitate (2 per vita, max 4, ripristinate a ogni livello), attivazione di 18 tick (300 ms) che respinge i nemici nel raggio, devia i semi e rende invulnerabili. Con il power-up Scudo respinge e stordisce per 2 s. | UR-11 |
| SR-SHD-SAFE | Nemici respinti o storditi non feriscono: lo scudo non deve uccidere al proprio termine. | UR-11 |
| SR-DEV | Modalità sviluppatore: spenta di default, attivabile solo esplicitamente; selezione del livello, dello schema casuale (famiglia e lettera), invulnerabilità, svuota nemici, ricarica, power-up, vita extra, avanzamento di un fotogramma. Comandi da tastiera e da barra touch. | UR-10 |
| SR-DEV-SAFE | I comandi non alterano la simulazione quando sono spenti, e una partita che li ha usati è esclusa dal record e lo dichiara a schermo. | UR-10 |
| SR-ARC-02 | Una sola implementazione della fisica: il modello di raggiungibilità deriva la portata del salto dalle stesse costanti della simulazione, e il test la confronta con la simulazione reale. | qualità |

## 3. Requisiti di sottosistema (SSR) e matrice di tracciabilità

| ID | Comportamento | Test |
|---|---|---|
| SSR-LVL-01 | 26 righe × 32 colonne, muri di 2 tile, soli `#`/`.` dopo il parsing | `SSR-LVL-01: ogni livello ha 26 righe…` |
| SSR-LVL-02 | Ogni varco del pavimento è aperto anche nel soffitto; il soffitto può averne altri (aperture dell'acqua) | `SSR-LVL-02: i varchi…` |
| SSR-LVL-03 | Un solo `P`, ≥ 1 nemico, spawn 2×2 liberi e (non volanti) appoggiati | `SSR-LVL-03: un solo spawn…` |
| SSR-LVL-04 | Il parser rifiuta righe mancanti/lunghe, `P` assente, caratteri ignoti | `SSR-LVL-04: il parser rifiuta…` |
| SSR-PHY-01 | Da fermo si resta a quota costante e `grounded` | `SSR-PHY-01` |
| SSR-PHY-02 | Salto senza ostacoli: ritorno alla quota di partenza | `SSR-PHY-02` |
| SSR-PHY-03 | Piattaforma attraversabile dal basso, atterraggio sopra | `SSR-PHY-03` |
| SSR-PHY-04 | Uscita dal fondo ⇒ rientro dall'alto | `SSR-PHY-04` |
| SSR-PHY-05 | Muri laterali invalicabili | `SSR-PHY-05` |
| SSR-BUB-01 | Tiro nella direzione dello sguardo, poi galleggiamento; niente raffica tenendo premuto | `SSR-BUB-01` |
| SSR-BUB-02 | Bolla in fase di tiro intrappola il nemico | `SSR-BUB-02` |
| SSR-BUB-03 | Scoppio ⇒ punti + bonus; bonus non raccoglibile per `ITEM_GRACE` tick | `SSR-BUB-03` |
| SSR-BUB-04 | Catena entro 18 px; per nemico 1000·2^(k−1), max 64000; bolla vuota 10 | `SSR-BUB-04` |
| SSR-BUB-05 | Fuga del nemico arrabbiato a 480 tick (300 se già arrabbiato) | `SSR-BUB-05` |
| SSR-BUB-06 | SALTO tenuto + caduta sopra una bolla ⇒ rimbalzo senza scoppio | `SSR-BUB-06` |
| SSR-BUB-07 | Bolla vuota svanisce dopo 600 tick | `SSR-BUB-07` |
| SSR-ENM-01 | Contatto ⇒ −1 vita; invulnerabilità dopo il respawn | `SSR-ENM-01` |
| SSR-ENM-02 | Tabella nemici esaustiva (`Record<EnemyKind,…>`), tutti i nemici si muovono | `SSR-ENM-02` |
| SSR-ENM-03 | Nemici sempre nel campo (3000 tick × 4 livelli) | `SSR-ENM-03` |
| SSR-GAME-01 | Nessun nemico e nessuna bolla occupata ⇒ livello completato ⇒ successivo | `SSR-GAME-01`, `SSR-GAME-01b` |
| SSR-GAME-02 | Vite esaurite ⇒ GAME OVER ⇒ titolo, record aggiornato | `SSR-GAME-02` |
| SSR-GAME-03 | 30 s ⇒ SBRIGATI (tutti arrabbiati); 45 s ⇒ tempesta inseguitrice | `SSR-GAME-03` |
| SSR-GAME-04 | Dopo l'ultimo livello vittoria; giro successivo con nemici arrabbiati | `SSR-GAME-04` |
| SSR-GAME-05 | Avvio dal titolo con BOLLA o SALTO | `SSR-GAME-05` |
| SSR-DET-01 | Replay bit-identico con stesso seed; divergente con seed diverso | `SSR-DET-01` |
| SSR-DET-02 | Coordinate sempre intere (sub-pixel 1/16) | `SSR-DET-02` |
| SSR-PWR-01 | Tabella `POWER_SPEC` esaustiva, pesi > 0, `POWER_LOOK` per ogni tipo | `SSR-PWR-01` |
| SSR-PWR-02 | A 10 s di livello un power-up compare su un punto 2×2 libero e appoggiato | `SSR-PWR-02` |
| SSR-PWR-03 | Scarpette: camminata 30 sub/tick (×1,5) | `SSR-PWR-03` |
| SSR-PWR-04 | Caramella rosa: bolla 96 sub/tick (gittata ~72 px); caramella blu: ricarica 7 tick | `SSR-PWR-04` |
| SSR-PWR-05 | Clessidra: 6 s di nemici e tempesta immobili e innocui, poi ripartono | `SSR-PWR-05` |
| SSR-PWR-06 | Bomba: ogni nemico a schermo finisce in una bolla fluttuante; il livello non si chiude da solo | `SSR-PWR-06` |
| SSR-PWR-07 | Cuore: +1 vita fino a 9; a vite piene non viene estratto | `SSR-PWR-07` |
| SSR-PWR-08 | Poteri persistenti tra livelli, azzerati alla perdita di una vita | `SSR-PWR-08` |
| SSR-PWR-09 | Catena con ≥ 2 nemici ⇒ un power-up, non raccoglibile per `ITEM_GRACE` | `SSR-PWR-09` |
| SSR-PWR-10 | Max 2 power-up a schermo; spariscono dopo 10 s (lampeggio negli ultimi 2 s) | `SSR-PWR-10` |
| SSR-PWR-11 | Tutti i punti di comparsa di tutti i livelli sono liberi e appoggiati | `SSR-PWR-11` |
| SSR-ENM-04 | Spruzzo: sputa un seme verso il giocatore allineato davanti a sé; il seme uccide | `SSR-ENM-04` |
| SSR-ENM-05 | Una bolla ferma il seme | `SSR-ENM-05` |
| SSR-ENM-06 | Gommolo: rimbalza senza sosta, non resta mai fermo a terra | `SSR-ENM-06` |
| SSR-ENM-07 | Spettro: alterna visibile e incorporeo; da incorporeo non si cattura e non ferisce | `SSR-ENM-07` |
| SSR-ENM-08 | A livello completato i semi in volo spariscono e non uccidono | `SSR-ENM-08` |
| SSR-BUB-08 | Dopo un rimbalzo la bolla non scoppia per `BOUNCE_GRACE` tick, anche con forte sovrapposizione | `SSR-BUB-08` |
| SSR-BUB-09 | SALTO premuto fino a `JUMP_BUFFER` tick prima del contatto fa rimbalzare | `SSR-BUB-09` |
| SSR-BUB-10 | Senza SALTO, cadere su una bolla la fa scoppiare | `SSR-BUB-10` |
| SSR-BUB-11 | Con SALTO tenuto si scala una colonna di bolle affiancate | `SSR-BUB-11` |
| SSR-BUB-12 | Entrando di lato a bassa quota il rimbalzo non scoppia subito la bolla | `SSR-BUB-12` |
| SSR-PHY-06 | SALTO premuto poco prima di toccare terra fa saltare al contatto | `SSR-PHY-06` |
| SSR-REACH-01 | Tutti i livelli classici sono interamente percorribili secondo il modello | `SSR-REACH-01` |
| SSR-REACH-02 | La portata del salto del modello è confermata dalla simulazione reale | `SSR-REACH-02` |
| SSR-REACH-03 | Il modello non conta i salti la cui discesa è intercettata da una superficie | `SSR-REACH-03` |
| SSR-GEN-01 | Generatore deterministico; schemi strutturalmente validi | `SSR-GEN-01` |
| SSR-GEN-02 | 300 schemi: interamente percorribili, numero e tipi di nemici corretti | `SSR-GEN-02` |
| SSR-GEN-03 | Tutte le 26 lettere danno uno schema valido che riproduce il glifo | `SSR-GEN-03` |
| SSR-GEN-04 | Compaiono tutte e quattro le famiglie | `SSR-GEN-04` |
| SSR-GAME-06 | Nel titolo ← → cambiano modalità; CASUALE prosegue senza fine | `SSR-GAME-06` |
| SSR-DEV-11 | Nel file impacchettato: il pulsante DEV accende e spegne, fa comparire la barra e la scelta del livello funziona | `SSR-DEV-11` |
| SSR-UI-01 | I tre comandi di gioco nella fila, audio/pausa fuori; colonne e pulsanti a frazione, nessuna larghezza fissa in vw | `SSR-UI-01` |
| SSR-SCH-06 | Almeno uno schema ha una camera raggiungibile solo con le bolle | `SSR-SCH-06` |
| SSR-REACH-04 | Il modello riconosce una camera senza uscita (livello campione difettoso) | `SSR-REACH-04` |
| SSR-SCH-01 | Diciassette schemi, nomi distinti, struttura valida, varchi del pavimento coperti dal soffitto | `SSR-SCH-01` |
| SSR-BLK-01 | Ogni ripiano del primo schema ha due blocchi, uno per estremo, alti due tasselli | `SSR-BLK-01` |
| SSR-BLK-02 | Un camminatore rimbalza fra i blocchi e non lascia mai il proprio ripiano (900 tick) | `SSR-BLK-02` |
| SSR-BLK-03 | Il blocco ferma il giocatore di lato; saltandoci sopra lo si scavalca | `SSR-BLK-03` |
| SSR-BLK-04 | Da sotto il blocco non si attraversa, a differenza dei ripiani | `SSR-BLK-04` |
| SSR-WAT-01 | La bolla d'acqua compare a cadenza, entra da un varco del pavimento, sale e se non viene rotta esce dall'alto | `SSR-WAT-01` |
| SSR-WAT-02 | Al contatto si rompe in WATER_DROPS gocce che scorrono e cadono dai bordi | `SSR-WAT-02` |
| SSR-WAT-03 | Il fiotto travolge i nemici, che lasciano un diamante, con punti | `SSR-WAT-03` |
| SSR-WAT-04 | Trascina il giocatore; saltando si guadagna respiro e la corrente non fa presa | `SSR-WAT-04` |
| SSR-WAT-05 | Le gocce svaniscono da sole e non sopravvivono al cambio livello | `SSR-WAT-05` |
| SSR-RAMP-01 | La velocità cresce a scaglioni fino al tetto; a parità di stato d'ira un nemico percorre più strada a livello avanzato | `SSR-RAMP-01` |
| SSR-CAMP-01 | La campagna contiene tutti i livelli iniziali e tutti gli schemi, senza doppioni | `SSR-CAMP-01` |
| SSR-CAMP-02 | Ordinata per difficoltà crescente; l'ultimo vale più del doppio del primo | `SSR-CAMP-02` |
| SSR-CAMP-03 | La metrica cresce con nemici più pericolosi e con meno posizioni disponibili | `SSR-CAMP-03` |
| SSR-SETTLE-01 | I nemici entrano dall'alto, si posano e non inseguono durante la fase | `SSR-SETTLE-01` |
| SSR-SETTLE-02 | Durante la fase non feriscono, ma si possono già catturare | `SSR-SETTLE-02` |
| SSR-SCH-02 | Spawn liberi e appoggiati, nemici distanziati dal giocatore | `SSR-SCH-02` |
| SSR-SCH-03 | Nessuna trappola, camere sotto un quarto delle posizioni, spawn fuori dalle camere | `SSR-SCH-03` |
| SSR-SCH-04 | La modalità SCHEMI li gioca in fila e finisce in vittoria | `SSR-SCH-04` |
| SSR-SCH-05 | In ogni schema i nemici si muovono e restano nel campo | `SSR-SCH-05` |
| SSR-SEL-01 | Il selettore si apre solo con i comandi attivi, partendo dal livello in corso | `SSR-SEL-01` |
| SSR-SEL-02 | Col selettore aperto la simulazione resta ferma | `SSR-SEL-02` |
| SSR-SEL-03 | ← → scorrono in tondo; BOLLA carica la voce scelta e marca la partita | `SSR-SEL-03` |
| SSR-SEL-04 | SALTO e SCUDO saltano di quattro voci | `SSR-SEL-04` |
| SSR-SEL-05 | Etichette corrette per classica, schemi e casuale | `SSR-SEL-05` |
| SSR-SHD-01 | Durata 300 ms, una carica per attivazione, cariche iniziali ≤ 3; tenere premuto non riattiva | `SSR-SHD-01` |
| SSR-SHD-02 | Senza cariche non si attiva e lo segnala | `SSR-SHD-02` |
| SSR-SHD-03 | Respinge ogni tipo di nemico nel raggio, non quelli fuori | `SSR-SHD-03` |
| SSR-SHD-04 | Durante lo scudo e la spinta il contatto non uccide; poi il nemico torna pericoloso | `SSR-SHD-04` |
| SSR-SHD-05 | Solo il potenziato stordisce; lo stordito resta fermo e poi riprende | `SSR-SHD-05` |
| SSR-SHD-06 | Devia i semi nel raggio e toglie la fase incorporea allo Spettro | `SSR-SHD-06` |
| SSR-SHD-07 | Il power-up dà carica e potenziamento, con tetto; entrambi persi con la vita | `SSR-SHD-07` |
| SSR-SHD-08 | Chi entra nel raggio a scudo già attivo viene comunque respinto | `SSR-SHD-08` |
| SSR-DEV-01 | Spenta di default; nessun comando ha effetto finché non si attiva | `SSR-DEV-01` |
| SSR-DEV-02 | Salto al livello scelto, con indice limitato all'intervallo valido | `SSR-DEV-02` |
| SSR-DEV-03 | Dal titolo il salto avvia la partita con vite piene | `SSR-DEV-03` |
| SSR-DEV-04 | Famiglia e lettera dello schema casuale forzabili, stabili al cambio livello | `SSR-DEV-04` |
| SSR-DEV-05 | God mode rende invulnerabili; spegnendolo si torna mortali | `SSR-DEV-05` |
| SSR-DEV-06 | Partita toccata dai comandi esclusa dal record; una partita nuova torna valida | `SSR-DEV-06` |
| SSR-DEV-07 | Svuota nemici, ricarica livello, power-up a scelta, vita extra | `SSR-DEV-07` |
| SSR-DEV-08 | Spegnendo la modalità si azzerano god mode, schema forzato e pannello | `SSR-DEV-08` |
| SSR-DEV-09 | Con i comandi spenti la simulazione è bit-identica alla versione senza dev | `SSR-DEV-09` |
| SSR-DEV-10 | Nel file impacchettato `#dev` accende la modalità e la barra comandi funziona | `SSR-DEV-10` |
| SR-ARC-01 | Confine di modulo `game/` | `SR-ARC-01` |
| SSR-SPR-01 | Sprite 16×16, colori solo da palette | `SSR-SPR-01` |
| SSR-AUD-01 | Ogni `SfxName` ha una definizione valida (`Record` esaustivo) | `SSR-AUD-01` |
| SSR-PKG-01 | Base64 reversibile con UTF-8 | `SSR-PKG-01` |
| SSR-PKG-02 | Payload `type="text/plain"`, nessun `src`/`href`/URL esterno, sostituzione sicura di `$&` | `SSR-PKG-02` |
| SSR-PKG-03 | Smoke jsdom sul file impacchettato: avvio, loop attivo, tastiera | `SSR-PKG-03` |

Non coperti da test automatici (verifica manuale, **non ancora eseguita su dispositivo**): SR-IN (touch reale), resa grafica su browser, audio.

## 4. Analisi dei rischi (S = gravità, O = occorrenza, D = rilevabilità; 1–5, RPN = S·O·D)

| ID | Rischio | Req | S | O | D | RPN | Mitigazione | Residuo |
|---|---|---|---|---|---|---|---|---|
| RISK-01 | Tunneling attraverso piattaforme a velocità alta | SR-PHY | 4 | 2 | 3 | 24 | `MAX_FALL` (2 px) < tile (8 px); atterraggio per attraversamento del bordo | 4·1·2 = 8 |
| RISK-02 | Varco del pavimento senza corrispondenza nel soffitto ⇒ entità incastrate nel wrap | SSR-LVL-02 | 4 | 2 | 2 | 16 | Test colonna per colonna su ogni schema | 4·1·1 = 4 |
| RISK-03 | Refuso nei livelli ASCII (lunghezze, spawn in un muro) | SSR-LVL-01/03 | 3 | 4 | 2 | 24 | Parser con eccezioni + test su tutti i livelli | 3·1·1 = 3 |
| RISK-04 | Piattaforme irraggiungibili (layout troppo spaziati) | UR-02 | 3 | 2 | 4 | 24 | Distanze verticali ≤ 5 tile vs salto ~5,7 tile; verificato a calcolo, **non da test** | aperto |
| RISK-05 | Bonus raccolto nello stesso tick dello scoppio (trovato dai test BUB-03/04) | SSR-BUB-03 | 2 | 5 | 3 | 30 | `ITEM_GRACE` = 24 tick + asserzione dedicata | 2·1·1 = 2 |
| RISK-06 | Divergenza di stato non riproducibile | SR-DET | 3 | 2 | 4 | 24 | Interi, RNG mulberry32 nello stato, passo fisso | 3·1·1 = 3 |
| RISK-07 | Blocco del thread principale al parsing del payload | SR-PKG | 2 | 2 | 3 | 12 | `type="text/plain"`, decodifica dopo `DOMContentLoaded` (~35 KiB) | 2·1·2 = 4 |
| RISK-08 | Script modulo bloccati su `file://` | UR-04 | 4 | 3 | 2 | 24 | Bundle IIFE iniettato via `textContent` | 4·1·1 = 4 |
| RISK-09 | Audio bloccato dalla policy autoplay | UR-01 | 1 | 5 | 1 | 5 | `AudioContext` creato al primo gesto | accettato |
| RISK-10 | Tocchi persi su mobile (scroll, zoom, multi-tocco) | SR-IN | 3 | 3 | 4 | 36 | `touch-action:none`, pointer capture, mappa per `pointerId` | aperto finché non provato su dispositivo |
| RISK-11 | Spirale di recupero dopo tab in background | SR-DET | 2 | 3 | 2 | 12 | `dt` limitato a 250 ms, pausa su `visibilitychange` | 2·1·2 = 4 |
| RISK-12 | Power-up nato dentro un muro o sospeso nel vuoto | SSR-PWR-02 | 3 | 3 | 2 | 18 | Solo punti da `standableSpots` (2×2 liberi + blocco sotto) | 3·1·1 = 3 |
| RISK-13 | Drop da catena sopra un pozzo aperto (livello 2, colonna centrale) ⇒ il power-up cade in loop col wrap | SSR-PWR-09 | 2 | 2 | 1 | 4 | Accettato: coerente col wrap di bonus e giocatore, raccoglibile in volo; sparisce a 10 s | accettato |
| RISK-14 | Bomba su un nemico appena rientrato dall'alto (y < 0) ⇒ bolla fuori campo | SSR-PWR-06 | 3 | 2 | 2 | 12 | y della bolla limitata a [`TOP_Y`, `FLY_MAX_Y`] | 3·1·2 = 6 |
| RISK-15 | Power-up raccolto nello stesso tick in cui cade dalla catena (analogo a RISK-05) | SSR-PWR-09 | 2 | 4 | 2 | 16 | Stesso `ITEM_GRACE` dei bonus, asserito nel test | 2·1·1 = 2 |
| RISK-16 | Poteri troppo forti ⇒ gioco banale | UR-06 | 2 | 3 | 4 | 24 | Pesi 3/3/3/2/1/1, max 2 a schermo, persi con la vita | aperto: da tarare giocando |
| RISK-17 | Schema casuale con zone irraggiungibili ⇒ livello impossibile da finire | SR-REACH | 5 | 4 | 3 | 60 | Ogni schema passa dal modello di raggiungibilità; fino a 60 tentativi, poi ripiego sulla lettera H; test su 300 schemi e 26 lettere | 5·1·1 = 5 |
| RISK-18 | Modello di raggiungibilità ottimistico ⇒ promette salti che la fisica non fa | SR-ARC-02 | 5 | 3 | 4 | 60 | Portata derivata dalle costanti reali con 1 colonna di margine, confronto con la simulazione (SSR-REACH-02); i rimbalzi sulle bolle non sono contati (conservativo) | 5·1·2 = 10 |
| RISK-19 | Generatore in ciclo infinito o lentissimo al cambio schema | SR-GEN | 3 | 2 | 3 | 18 | Tentativi limitati a 60 + ripiego deterministico; 300 schemi generati nei test | 3·1·1 = 3 |
| RISK-20 | Scoppio involontario della bolla mentre ci si sale sopra | SR-BOUNCE | 2 | 5 | 2 | 20 | Finestra di rimbalzo più larga dello scoppio, `JUMP_BUFFER`, `BOUNCE_GRACE` dopo il rimbalzo | 2·2·1 = 4 |
| RISK-21 | Spettro attraversa i muri e raggiunge il giocatore in un punto sicuro | SR-ENM-N | 3 | 4 | 2 | 24 | Fase incorporea innocua e non catturabile a cicli regolari, velocità bassa; intrappolabile nella fase visibile | 3·2·1 = 6 |
| RISK-22 | Semi in volo uccidono dopo la fine del livello (trovato dai test) | SSR-ENM-08 | 3 | 3 | 3 | 27 | I semi vengono azzerati al completamento, come la tempesta | 3·1·1 = 3 |
| RISK-23 | Lettera illeggibile a schermo (glifo ridotto a listelli sparsi) | UR-09 | 1 | 4 | 2 | 8 | Decoro non solido che riempie l'intera cella 4×3 (DEC-15); verifica visiva su A, K, Q, S, W, Z | 1·2·2 = 4 |
| RISK-24 | Modalità sviluppatore attivata per sbaglio da un giocatore | SR-DEV-SAFE | 2 | 3 | 2 | 12 | Nessun tasto di gioco la attiva: serve `#dev`, F1 o la console; smoke test che verifica lo spegnimento di default (SSR-PKG-03, SSR-DEV-10) | 2·1·1 = 4 |
| RISK-25 | Record falsato da una partita giocata con i comandi | SR-DEV-SAFE | 2 | 4 | 3 | 24 | Ogni comando che altera l'andamento marca la partita, che viene esclusa; badge DEV a schermo | 2·1·1 = 2 |
| RISK-26 | `startGame` azzera il marcatore ⇒ salto dal titolo non tracciato (trovato dai test) | SSR-DEV-10 | 2 | 4 | 4 | 32 | Ordine corretto: prima `startGame`, poi la marcatura | 2·1·1 = 2 |
| RISK-32 | Schema con una zona da cui non si può più tornare indietro (livello bloccato) | SR-SCH-POCKET | 5 | 4 | 5 | 100 | Controllo sul grafo inverso: ogni posizione deve poter tornare allo spawn. Ha trovato un difetto reale in tutti gli schemi a piattaforme da muro a pozzo, corretto con corsie di discesa laterali | 5·1·1 = 5 |
| RISK-45 | Il modello di raggiungibilità ignora i blocchi nelle traiettorie di salto | SR-BLOCK, SR-REACH | 3 | 2 | 4 | 24 | I blocchi escludono le posizioni che occupano (entrano in `solidAt`), quindi camminate e appoggi sono corretti; restano ottimistici solo i salti che sfiorano un blocco. Oggi i blocchi stanno agli estremi dei ripiani, dove non intercettano traiettorie utili | aperto: da chiudere se i blocchi verranno usati al centro di uno schema |
| RISK-46 | Un'entità incastrata in un blocco al cambio di direzione | SR-BLOCK | 3 | 2 | 2 | 12 | Il controllo laterale usa un margine sopra e sotto, così stare in piedi su un blocco non conta come collisione; SSR-BLK-02 verifica 900 tick di rimbalzi | 3·1·1 = 3 |
| RISK-42 | Striscia di pavimento coperta da un ripiano solido dall'alto: irraggiungibile | SR-SCH-POCKET | 3 | 4 | 4 | 48 | Trovata dal modello nella prima stesura di Scaffali (9 posizioni); risolta col varco centrale nel ripiano più basso | 3·1·1 = 3 |
| RISK-43 | L'acqua uccide i nemici in massa e svuota lo schema senza merito | SR-WATER | 2 | 3 | 3 | 18 | Una bolla ogni WATER_EVERY, al massimo WATER_MAX a schermo, il fiotto dura WATER_LIFE e va raggiunto e rotto di proposito | aperto: da tarare giocando |
| RISK-44 | Il giocatore trascinato nel vuoto senza possibilità di reagire | SR-WATER | 3 | 3 | 2 | 18 | Il salto dà WATER_FREE tick di immunità alla corrente, verificati dal test | 3·1·1 = 3 |
| RISK-39 | Ordinamento per difficoltà che non corrisponde alla difficoltà percepita | SR-CAMP | 1 | 4 | 4 | 16 | Metrica esplicita e documentata, facile da tarare; l'ordine si ricalcola da sé quando si aggiunge uno schema | aperto: giudizio da confermare giocando |
| RISK-40 | La fase d'ingresso rende il gioco troppo facile | SR-SETTLE | 2 | 3 | 4 | 24 | 2,5 s soltanto, e i nemici catturati in quella finestra valgono comunque punti normali | aperto: da tarare giocando |
| RISK-41 | Un nemico si posa in un punto diverso da quello previsto (entra dall'alto) | SR-SETTLE | 2 | 3 | 2 | 12 | Entra 3 righe sopra il proprio punto, sulla stessa colonna, e cade con la fisica normale; SSR-SETTLE-01 verifica che si posi | 2·1·1 = 2 |
| RISK-37 | Comandi di sviluppo irraggiungibili da telefono (nessun #dev, nessun F1) | SR-DEV-TOUCH | 2 | 5 | 2 | 20 | Pressione prolungata sul titolo, con suggerimento a schermo; verificata sul file impacchettato | 2·1·1 = 2 |
| RISK-38 | Attivazione involontaria del pulsante DEV durante la partita | SR-DEV-TOUCH | 1 | 3 | 1 | 3 | Pulsante piccolo e defilato fra le icone di servizio, lontano dai comandi di gioco; si spegne con un secondo tocco | 1·2·1 = 2 |
| RISK-35 | Comandi touch fuori schermo su telefoni stretti | SR-UI | 3 | 4 | 3 | 36 | Larghezze frazionarie che non possono sommare più del contenitore; guardia nei test contro il ritorno a misure fisse (SSR-UI-01) | 3·1·1 = 3 |
| RISK-36 | Camera che diventa una trappola perché il giocatore non sa uscirne | SR-SCH-POCKET | 3 | 3 | 3 | 27 | Ogni camera ha una caduta di rientro verificata dal modello; nessuno spawn al suo interno | 3·1·1 = 3 |
| RISK-33 | Schemi troppo simili fra loro ⇒ poca varietà | UR-12 | 1 | 3 | 3 | 9 | Dodici impianti diversi (trampolini, pozzo, nicchie, ponti, scale, alveare, torre, denti, clessidra, camere, zigzag, arena) con temi e nemici differenziati; controllo visivo di tutti e 12 | aperto: giudizio di gusto |
| RISK-34 | Il selettore lascia girare il gioco mentre si sceglie | SR-SEL | 2 | 3 | 2 | 12 | Con il selettore aperto `step` esce subito dopo la navigazione (SSR-SEL-02) | 2·1·1 = 2 |
| RISK-28 | Lo scudo uccide al proprio termine: i nemici respinti restano addosso | SR-SHD-SAFE | 4 | 4 | 2 | 32 | Respinti e storditi sono innocui finché dura la spinta; verificato tick per tick (SSR-SHD-04) | 4·1·1 = 4 |
| RISK-29 | Scudo troppo forte ⇒ annulla il rischio del gioco | UR-11 | 2 | 4 | 3 | 24 | Poche cariche (2 per vita, max 4), 300 ms, niente ricarica dentro il livello | aperto: da tarare giocando |
| RISK-30 | Nemico respinto fuori dal campo o incastrato in un muro | SR-SHD | 3 | 3 | 3 | 27 | Volanti limitati al campo, terrestri passano dalla fisica normale e invertono la spinta sui muri; SSR-ENM-03 copre i limiti su lunghe simulazioni | 3·1·2 = 6 |
| RISK-31 | Terzo pulsante che affolla i controlli touch | UR-11 | 2 | 3 | 3 | 18 | SCUDO più piccolo e defilato rispetto a SALTO e BOLLA | aperto: da provare su telefono |
| RISK-27 | Codice di sviluppo che appesantisce o altera la build di gioco | SR-DEV-SAFE | 2 | 2 | 3 | 12 | Comandi come funzioni esplicite fuori da `step`; SSR-DEV-09 confronta la simulazione bit per bit | 2·1·2 = 4 |

## 5. Registro decisioni

| ID | Decisione | Stato | Motivo |
|---|---|---|---|
| DEC-01 | Personaggi, nomi e grafica originali; si riprendono solo le meccaniche di genere | presa | Nessun personaggio o marchio protetto nell'artefatto |
| DEC-02 | Codifica Base64 (non Base85) | presa | Payload piccolo (~35 KiB): la velocità di decodifica nativa vale più dell'8% di spazio |
| DEC-03 | Sprite come stringhe ASCII a metà specchiata | presa | Zero asset binari, verificabili dai test, simmetria gratuita; le pupille indicano la direzione |
| DEC-04 | Sub-pixel interi (1/16 px) invece di Q16.16 | presa | Stessa garanzia di determinismo con meno aritmetica; basta per velocità ≤ 4,5 px/tick |
| DEC-05 | Tutte le piattaforme monodirezionali; solo i muri esterni bloccano in orizzontale | presa | Fedele al genere, semplifica collisioni e IA |
| DEC-06 | Node 22 nel Dockerfile invece di Node 20 | presa | Minimo richiesto da jsdom 30 / vitest 5 |
| DEC-07 | Record non persistito tra sessioni | presa | Nessuno storage del browser; valutare solo per uso fuori da Claude |
| DEC-08 | Musica di sottofondo | parcheggiata | Solo effetti sonori nella v1 |
| DEC-09 | Test di raggiungibilità dei livelli (bot o BFS con modello di salto) | aperta | Chiuderebbe RISK-04 |
| DEC-10 | Poteri di movimento/tiro persistenti fino alla vita persa, non a tempo | presa | Fedele al genere; rende la morte più costosa invece di aggiungere timer da seguire |
| DEC-11 | Due caramelle con lo stesso sprite e colore diverso | presa | Leggibilità a 16 px: la forma dice "potenzia la bolla", il colore dice quale aspetto |
| DEC-12 | Power-up come entità separata dai bonus a punti | presa | Regole diverse (limite a schermo, effetti); nessun rischio di confondere i due `Record` |
| DEC-13 | Raggiungibilità con modello a grafo, non con un bot che gioca lo schema | presa | Deterministico e veloce (300 schemi nei test); il bot resta un'idea per validare il modello più a fondo |
| DEC-14 | Schemi casuali derivati da un seme di partita, non salvati | presa | Una partita è riproducibile dal seme senza memorizzare nulla; niente storage del browser (coerente con DEC-07) |
| DEC-15 | Le lettere usano un decoro non solido che riempie la cella | presa | La forma si legge come glifo pieno restando un livello giocabile: solo il bordo superiore di ogni cella è calpestabile |
| DEC-16 | Spettro non intrappolabile durante la fase incorporea | presa | Dà un ritmo al livello: si aspetta la fase visibile invece di sparare a caso |
| DEC-17 | Rimbalzo sulle bolle con buffer e grazia invece che con solo `input.jump` | presa | Sui controlli touch il tocco esatto al tick è impraticabile; la meccanica diventa affidabile |
| DEC-18 | Modalità casuale senza fine, senza schermata di vittoria | presa | La vittoria resta il traguardo della modalità classica; la casuale è una prova a punteggio |
| DEC-19 | Modalità sviluppatore inclusa nella build unica, non rimossa in fase di bundle | presa | Un solo artefatto da provare e distribuire; è inerte finché spenta (SSR-DEV-09) e non si accende per caso |
| DEC-20 | Partita con comandi usati esclusa dal record | presa | Il record resta confrontabile; il badge DEV rende evidente lo stato |
| DEC-21 | Attivazione via `#dev`, F1 o console, non con una combinazione di tasti di gioco | presa | Nessun rischio di attivazione involontaria; `#dev` funziona anche su telefono, dove non c'è F1 |
| DEC-22 | Barra comandi touch oltre alla tastiera | presa | Il collaudo su telefono è proprio il caso in cui rigiocare tutto costa di più |
| DEC-32 | Camere raggiungibili solo con le bolle ammesse, requisito 100%-a-salti abbandonato | presa | Come nell'originale: zone difficili in cui si entra rimbalzando sulle bolle. Il vincolo diventa "si deve poter uscire", non "si deve poter entrare saltando" |
| DEC-33 | Il modello non prova a calcolare le scalate con le bolle | presa | Rimbalzando si guadagna quota quasi ovunque: il calcolo sarebbe banale e inutile. Meglio misurare ciò che distingue una camera da un livello rotto, cioè il ritorno |
| DEC-45 | Un tipo di tassello nuovo invece di trattare certi '#' come solidi | presa | La differenza fra ripiano attraversabile e blocco pieno è parte del livello, non una convenzione implicita: sta nella mappa ASCII, si vede a schermo ed entra nei controlli |
| DEC-46 | Blocchi alti due tasselli | presa | Fermano i camminatori e ostacolano l'ingresso, ma restano scavalcabili con un salto pieno: un muro più alto renderebbe i ripiani irraggiungibili |
| DEC-42 | Il ripiano più basso di Scaffali ha un varco centrale, gli altri tre no | presa | Serve a raggiungere la striscia centrale del pavimento: senza, resta chiusa sotto un ripiano solido dall'alto (RISK-42) |
| DEC-43 | L'acqua è fatta di gocce distribuite all'indietro lungo il flusso | presa | Nate tutte nello stesso punto si muovevano insieme e sembravano una goccia sola; distribuite formano una scia che scorre e cade a cascata |
| DEC-44 | L'accelerazione è separata da SBRIGATI, non un suo anticipo | presa | Sono due pressioni diverse: una graduale e continua, l'altra un evento. Il test le distingue isolando lo stato d'ira |
| DEC-40 | "Scaffali" ricavato da un fermo immagine fornito, ma ridisegnato | presa | Dall'immagine si prende l'impianto — quattro ripiani lunghi sfalsati, un nemico lento per ripiano, giocatore in basso a sinistra — non misure e posizioni, che appartengono all'opera originale |
| DEC-41 | I test di fisica puntano allo schema per nome, non per indice | presa | L'ordinamento per difficoltà cambia gli indici a ogni schema aggiunto: "Scaffali" è diventato il primo e ha fatto fallire SSR-PHY-03 |
| DEC-36 | Elenco unico ordinato da una metrica, invece di un ordine scritto a mano | presa | Aggiungere uno schema lo colloca da sé, e il test verifica l'ordinamento invece di fidarsi |
| DEC-37 | Modalità SCHEMI eliminata, non affiancata alla campagna | presa | Due elenchi separati di livelli fatti a mano erano una distinzione senza scopo per chi gioca |
| DEC-38 | Gli schemi traguardo cadono al 9, 19 e 21 invece che al 10, 20 e 30 | presa | Con 21 schemi il 30 non esiste, e l'ordinamento per difficoltà viene prima del collocamento: le loro dotazioni di nemici li portano vicino alle posizioni volute |
| DEC-39 | Durante la fase d'ingresso i nemici sono catturabili | presa | È proprio ciò che la rende una finestra strategica invece di una pausa |
| DEC-35 | Attivazione touch con un pulsante dedicato | presa | La pressione prolungata, provata sul campo, non si innescava: un pulsante visibile è immediato e verificabile. Sta fra le icone di servizio, non fra i comandi di gioco |
| DEC-34 | Audio e pausa spostati fuori dalla fila dei comandi | presa | Hanno priorità minore di movimento, salto, bolla e scudo, e rubavano larghezza ai comandi di gioco |
| DEC-28 | Schemi originali nello stile del genere, non ricalchi dei livelli di un gioco esistente | presa | I livelli di un'opera pubblicata sono materiale protetto: si riprende l'impianto (schermata singola, simmetrie, pilastri, pozzi), non il disegno |
| DEC-29 | Schemi come terza modalità invece che in coda ai 6 classici | presa | La campagna classica resta corta e con la sua vittoria; gli schemi sono una raccolta a sé, selezionabile |
| DEC-30 | Schemi disegnati con un generatore locale e verificati col modello di raggiungibilità prima di entrare nel codice | presa | Evita refusi nelle stringhe ASCII e sacche chiuse: due sono state trovate e corrette così |
| DEC-31 | Selettore navigabile con i tasti di gioco invece che solo coi numeri | presa | Funziona anche su telefono, dove i numeri non ci sono; i numeri restano come scorciatoia |
| DEC-24 | Scudo a cariche invece che a ricarica temporale | presa | Poche cariche rendono l'uso una decisione; una ricarica automatica lo renderebbe una routine |
| DEC-25 | Cariche ripristinate a ogni livello e a ogni vita | presa | Evita di iniziare un livello senza difese senza però accumularle da un livello all'altro |
| DEC-26 | Potenziamento come power-up persistente, non come seconda risorsa | presa | Coerente con scarpette/caramelle: si perde con la vita, e lo stato è leggibile dal colore delle cariche |
| DEC-27 | La spinta sospende l'IA invece di sommarsi ad essa | presa | Con l'IA attiva il nemico correggeva subito la rotta e la respinta era invisibile |
| DEC-23 | Salvataggio/ripristino dello stato di gioco da console | parcheggiata | Utile per riprodurre un bug esatto; per ora bastano seme e livello |
