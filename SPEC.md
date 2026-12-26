# SPEC — Saponella v1.41.1

Specifica dei requisiti, tracciabilità verso i test e analisi dei rischi.
Suite: `src/tests/app.test.ts` (ogni test cita l'ID nel titolo). Stato: **282/282 superati** (tsc + vitest, Node 22). I test delle funzionalità nuove sono validati per mutazione: 523 difetti iniettati in totale, 514 intercettati e 9 equivalenti, cioè senza effetto osservabile (vedi v1.18 e v1.19 sotto). Nelle versioni precedenti 2 sopravvissuti al primo giro hanno portato a riscrivere SSR-BUB-08 e SSR-PHY-06; in v1.18 ne sono sopravvissuti 6, che hanno portato a rinforzare SSR-FONT-01, SSR-FONT-04, SSR-2P-03, SSR-2P-04, SSR-2P-05 e SSR-2P-10. In v1.19 49 difetti su Quadrotto, erba, riva, gocce, atti, scogli e tenda: 48 intercettati e 1 equivalente (la guardia iniziale della funzione erba: il filtro per fascia scarta già gli stessi fili, è solo una scorciatoia). 3 sopravvissuti al primo giro (alghe non diradate, filtro per fascia tolto, renderer che ignora il filtro) hanno portato a rinforzare SSR-SCOGLI-02 e SSR-RIVA-02, e a estrarre il filtro in una funzione pura (`filiDelTema`). In v1.20 9 difetti su tasti, conferma d'uscita e scritte del titolo, tutti intercettati; 2 sopravvissuti al primo giro (contorno mai attivato, renderer che non lo passa) hanno portato a rinforzare SSR-TITOLO-01. In v1.21 25 difetti sul sistema dei comandi: 24 intercettati e 1 equivalente (il limite applicato durante il trascinamento: `apply` lo riapplica comunque); 2 sopravvissuti al primo giro (touch salvato fuori limite, Start del pad ignorato dalla pagina) hanno portato a rinforzare SSR-INPUT-03 e SSR-INPUT-11. In v1.22 3 difetti sulla regola 4: tutti intercettati; quello che fermava i ripiani anche in aria è sopravvissuto al primo giro e ha portato a SSR-ONE-06. In v1.24 7 difetti sul pannello e sui tasti di sviluppo: tutti intercettati. In v1.25 7 difetti su punto bonus e 10 punti: tutti intercettati; 3 sopravvissuti al primo giro (distanza minima, zona irraggiungibile, scelta per impronta) hanno portato a rinforzare SSR-BONUS-01. In v1.26 3 difetti sull'inseguimento del Quadrotto: tutti intercettati. In v1.27 4 difetti sullo scorrimento fra schemi: tutti intercettati. In v1.28 33 difetti su acqua vera, ingresso, Guizzo, pipistrello, volo, raccolto, parti, selettore e palestra: tutti intercettati; 6 sopravvissuti al primo giro (rallentamento dei volanti in acqua, cattura con solo la bolla o solo il mostro in acqua, ingresso del terzo schema, verso del pipistrello a fine calma, salto ridotto nel modello di raggiungibilità) hanno portato a rinforzare SSR-ACQUA-02, SSR-ACQUA-03, SSR-ACQUA-04, SSR-SETTLE-03 e SSR-PIPI-01. In v1.29 37 difetti su atterraggio scostato, soffitto, serie, mostri, lampo, bastone, spinta e cava: tutti intercettati; 9 sopravvissuti al primo giro (scostamento senza appoggio, vita a ogni schema, torte fuori dai posti raggiungibili o nella stessa colonna, torta raccolta prima di spuntare, serie non riaperta nello schema dopo, bolla propria che scoppia sulla schiena, bolla col mostro che spinge, scritte dei premi che salgono) hanno portato a rinforzare SSR-ONE-02, SSR-SERIE-01, SSR-SERIE-02, SSR-BASTONE-01, SSR-SPINTA-02 e ad aggiungere SSR-BASTONE-02. In v1.30 15 difetti sul tema di Natale: 14 intercettati e 1 equivalente (i muri laterali, già esclusi perché hanno un muro sopra); i 3 sopravvissuti al primo giro (neve sotto i blocchi di roccia impilati, ghirlanda assente, auguri spostati sulla rana) hanno portato a rinforzare SSR-NATALE-03 e SSR-NATALE-04. In v1.31 4 difetti sulle bolle in torte, tutti intercettati. In v1.32 9 difetti sul ghiaccio di Natale, tutti intercettati. In v1.33 7 difetti sulle vite dai punti e sulla serie: 6 intercettati e 1 equivalente (più vite da un premio solo: impossibile, il premio più grande è sotto lo scarto fra due soglie); il sopravvissuto della palestra ha portato a rinforzare SSR-VITE-01. In v1.34 20 difetti su roccia friabile, Pelosetto, vento, seconda rana e ordine di trama: tutti intercettati; 3 sopravvissuti al primo giro (crepe non azzerate cambiando schema, modello che salta attraverso la roccia, Pelosetto che non arretra) hanno portato a rinforzare SSR-FRIABILE-01, SSR-FRIABILE-03 e SSR-PELOSETTO-01. In v1.34.1 15 difetti su bolle e roccia nella grotta, fondo del pozzo e camere alte dell'Imbocco: tutti intercettati; 4 sopravvissuti al primo giro (salita fra le raffiche, nicchia rimessa com'era perché la prova finiva lo schema, deriva verso il centro, spinta fra bolle) hanno portato a rinforzare SSR-VENTO-02 e SSR-CAVA-03. In v1.35 27 difetti su schermata d'inizio, menu e demo: tutti intercettati; 3 sopravvissuti al primo giro (rana della demo che non va verso le bolle piene, velo del menu uguale a quello dell'attesa, riga dei comandi di nuovo visibile, che la prova confondeva con la regola del telefono) hanno portato a rinforzare SSR-DEMO-04, SSR-DEMO-05 e SSR-TITOLO-02; un quarto, l'azzeramento degli eventi della demo, era codice inutile (quegli eventi non arrivano mai alla pagina) ed è stato tolto. In v1.36 15 difetti su ABOUT, firma e luce che resta nella notte: tutti intercettati; 2 sopravvissuti al primo giro (rana morta che rischiara ancora, zona vista quadrata invece che rotonda) hanno portato a rinforzare SSR-NIGHT-07. In v1.37 5 difetti sulla seconda pagina di ABOUT: tutti intercettati; quello dei titoletti non colorati è sopravvissuto al primo giro e ha portato a rinforzare SSR-TITOLO-04. In v1.37.1 4 difetti sui tasti comuni dei menu: tutti intercettati. In v1.38 15 difetti su jingle, eventi e motore audio: tutti intercettati; 2 sopravvissuti al primo giro (il doppio filtro del tuono, scritto male nella lista, e il raddoppio all'ottava sotto nel Fulmine, nascosto dal tuono casuale) hanno portato all'impronta della parte musicale senza rumori in SSR-MUSICA-01; un terzo, il ripristino dei rumori a fine chiamata, era codice inutile ed è stato tolto. In v1.39 14 difetti su bolle e tasselli pieni, mostro in volo e aculei: tutti intercettati; 5 sopravvissuti al primo giro (bolla nata dentro un ripiano, deriva sotto il soffitto, verso del volo, rotazione della sagoma, aculei a caratteri) hanno portato a rinforzare SSR-BOLLE-MURI-02, SSR-SPIRITO-01 e SSR-SPINE-01 (ritirato nella 1.40 con gli aculei). In v1.40 10 difetti sulle animazioni della rana: tutti intercettati; 2 sopravvissuti al primo giro (conto da ferma che non ripartiva dopo un passo, respiro assente a caratteri) hanno portato a rinforzare SSR-RANA-ANIM-02. In v1.40.1 3 difetti sul passo senza sobbalzo: tutti intercettati. In v1.41.1 3 difetti sui mostri del Guardiano (Pelosetto al posto del Quadrotto, niente pipistrelli, Pelosetti di guardia all'inizio): tutti intercettati, l'ultimo dopo aver aggiunto a SSR-GUARDIANO-01 il controllo dei mostri di partenza. In v1.41 38 difetti sul Guardiano (movimento, giro, sguardo, colpi di spalle, bolla e fuga, palle di luce, nascite, bolle fulmine e saette, fine schema, tempesta, demo, disegno a pixel e a caratteri, portone): 37 intercettati e 1 equivalente (la rana che tocca il Guardiano imbollato: lo scoppia prima che il controllo di morte lo guardi); 4 sopravvissuti al primo giro (tetto delle palle di luce, tetto delle bolle fulmine, fine schema col Guardiano vivo, lampeggio della bolla fulmine vecchia) hanno portato a rinforzare SSR-GUARDIANO-08, -10 e -13 e a decidere che le bolle fulmine non scadono; un quinto, la velocità azzerata nella bolla, era codice inutile ed è stato tolto.

Coverage del codice (v1.40, v8 su tutti i sorgenti tranne i test): righe 89,0%, rami 83,5%, funzioni 86,5%. Escluso `index.ts`, che la prova di avvio esegue dal file impacchettato e quindi lo strumento non vede, le righe sono al 94,1% e i rami all'87,2%; la simulazione (`sim.ts`) è al 99,3% delle righe e al 94,6% dei rami. Le parti meno coperte sono le interfacce: disegno a caratteri (righe 79,6%), finestra dei comandi (84,8%), disegno a pixel (88,6%).

Mutanti equivalenti di v1.18: il controllo dei tasti riservati in `bind` (lo ripete `problems`), la guardia della finestra tasti nel gestore della pagina (la finestra ferma già l'evento in cattura), Esc in ascolto (un tasto riservato viene comunque rifiutato), il verso del cambio modalità nel titolo (con due modalità avanti e indietro coincidono).

## 0. Principi di design: fun, challenging, wow

Definiti dal committente (v1.27, dopo aver giocato i primi dieci schemi). Ogni schema, nuovo o rivisto, si
valuta su tre assi; la **complessità** di uno schema non è un asse a sé ma l'effetto finale della loro
combinazione.

| Principio | Che cosa vuol dire | Come si ottiene |
|---|---|---|
| **Fun** (divertimento) | Quanto diverte giocarlo, perché lo schema è particolare *durante l'esecuzione*: chiede di giocare in un modo suo | Un'idea per schema: una situazione che si ricorda (uno stormo che piove dall'alto, un solo mostro diverso in mezzo agli altri, mostri in simmetria, un mostro solo nel punto più scomodo) |
| **Challenging** (sfida) | Quanto impegna. Il committente la vuole **alta**: il pubblico a cui pensa la regge | Più mostri (l'originale ne metteva spesso sei, sette, otto), combinazioni di tipi e comportamenti, ritmo |
| **Wow** (effetto) | Quello che colpisce *guardando* il gioco: quando lo schema comincia e mentre i mostri fanno qualcosa di particolare | Ingressi a coreografia (in formazione, a ondate, da punti diversi), comportamenti che si notano, forme dello schema che raccontano qualcosa |

Valutazione dei primi dieci schemi (committente, v1.27): la difficoltà generale va bene; i primi due vanno bene
perché vicini a schemi esistenti; dal terzo in poi gli schemi sono troppo semplici, con troppo pochi mostri, e
poco vari per numero, tipo e comportamento dei mostri. Il layout per ora resta.

Restano validi i vincoli che rendono la sfida giusta: ogni punto raggiungibile, nessuna trappola, nessuna camera
chiusa, schemi aperti (UR-39), partenza al sicuro.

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
| UR-34 | Scritte coerenti con la pixel art: un font a pixel, ispirato a quelli degli anni '80, al posto dei font smussati del sistema. *(v1.18)* |
| UR-35 | Comandi da tastiera comodi su PC: uno schema predefinito fra i più diffusi, e tasti configurabili. *(v1.18; precisato da UR-44…UR-47 in v1.21)* |
| UR-36 | Modalità a due giocatori: due rane insieme in campo, sulla stessa tastiera. *(v1.18)* |
| UR-37 | Una storia in atti, ciascuno con un ambiente proprio: prato, acqua, scogli sott'acqua. *(v1.19; il prato ha sei schemi dalla v1.23)* |
| UR-85 | All'ingresso del castello un boss di passaggio, il Guardiano: un grande occhio originale che fluttua in alto, spara palle di luce e fa nascere mostri; si batte solo coi fulmini presi alle spalle, dodici, e poi si imbolla. *(v1.41)* |
| UR-84 | La rana si anima: cammina col passo e da ferma respira, sbatte le palpebre e ogni tanto si gonfia. *(v1.40)* |
| UR-83 | ~~La rana ha la schiena spinosa.~~ *(v1.39, ritirato in v1.40: gli aculei sembravano posticci)* |
| UR-82 | Il mostro scoppiato vola via lontano come nell'originale e il premio nasce dove atterra. *(v1.39)* |
| UR-81 | Le bolle rispettano i muri e i ripiani come nel gioco originale. *(v1.39)* |
| UR-80 | Le musiche dell'autore nel gioco: sei jingle costruiti sul suo tema canticchiato, per inizio partita, schema nuovo, morte, SBRIGATI, power-up e tempesta. *(v1.38)* |
| UR-79 | Nell'ABOUT anche come è fatto il gioco: architettura, verifica, engine e i due rendering. *(v1.37)* |
| UR-78 | Di notte quello che si è già visto resta rischiarato: la Tana non deve essere troppo difficile. *(v1.36)* |
| UR-77 | Nella schermata d'inizio una firma dell'autore e, nelle opzioni, un testo su come è nato il gioco: un omaggio voluto a Bubble Bobble, gioco della sua infanzia. *(v1.36)* |
| UR-76 | Dietro il titolo si vede il gioco vero: una demo che si gioca da sola su uno schema a caso, mai buio. *(v1.35)* |
| UR-75 | Una schermata d'inizio pulita e professionale, come nei cabinati: solo il logo e un invito, il menu dopo un tasto. *(v1.35)* |
| UR-74 | Dove lo schema lo chiede, la seconda rana nasce in un posto sicuro scelto dallo schema. *(v1.34)* |
| UR-73 | Una roccia friabile che si rompe con le bolle, per schemi a rompicapo come la Miniera. *(v1.34)* |
| UR-72 | Un vento a raffiche che porta le bolle dal soffitto al pavimento, nella Grotta del Vento. *(v1.34)* |
| UR-71 | La cava sembra un dungeon, con schemi disegnati col committente e un mostro nuovo coriaceo, il Pelosetto. *(v1.34)* |
| UR-70 | I punteggi danno vite extra, in proporzione a quanto si fa in uno schema; le catene di mostri restano a potenze di due. *(v1.33)* |
| UR-69 | A Natale lo schema 2 è scivoloso. *(v1.32)* |
| UR-68 | Col bastone, a fine schema ogni bolla rimasta diventa un premio. *(v1.31)* |
| UR-67 | Nel periodo natalizio, dall'8 dicembre al 6 gennaio, il gioco si veste da solo a festa, nell'interfaccia e negli schemi: neve e decorazioni di Natale. *(v1.30)* |
| UR-66 | La discesa prosegue dopo l'acqua: la cava, sei schemi nuovi scavati nella roccia, con la trama della tana dei mostri. *(v1.29)* |
| UR-65 | In due un po' di conflitto, come nell'originale: la bolla soffiata contro il compagno lo spinge e lo fa piangere un po'; alle spalle scoppia sulla schiena. *(v1.29)* |
| UR-64 | Più premi: un bonus di schema e oggetti rari come il bastone dell'originale. *(v1.29)* |
| UR-63 | Il gioco conta e annuncia la serie di schemi senza morire e i mostri sconfitti, e li premia: chi resta vivo più a lungo guadagna di più. *(v1.29)* |
| UR-62 | Passando dal fondo al soffitto mostri e rane non restano nascosti fuori dallo schermo. *(v1.29, segnalato dal committente)* |
| UR-61 | Saltando sulle scale a gradini che si toccano d'angolo (Zigzag) non si passa in mezzo ai gradini. *(v1.29, segnalato dal committente)* |
| UR-60 | Prato rivisto con lo studio dei livelli dell'originale: Chiocciola con un Quadrotto per giro, il Fiore (un grande fiore coi petali come trampolini, con due api), Primo tuffo come riva dello stagno con la partenza in alto e l'acqua vera; la Scala doppia esce dalla campagna e va nella palestra. Ogni schema può far partire la rana dove serve. *(v1.28)* |
| UR-59 | Scelta veloce dello schema per sviluppatore e tester: prima la parte della discesa, poi lo schema, senza scorrere tutto l'elenco. *(v1.28)* |
| UR-58 | All'inizio di uno schema i mostri non si possono imbollare tutti di corsa salendo veloci: è ammesso solo nei primi due schemi, e solo a chi è veloce. *(v1.28)* |
| UR-57 | Come nell'originale, a fine schema le bolle rimaste diventano oggetti da prendere che danno punti (pannocchie), con una regola che il giocatore può capire. *(v1.28)* |
| UR-56 | Mostri nuovi: un pesce vero che nuota nell'acqua (Guizzo) e un pipistrello col comportamento della balena dell'originale; lo Svolazzo vola ma non attraversa più i blocchi. *(v1.28)* |
| UR-55 | Acqua vera in alcuni schemi: dentro si salta più basso e i mostri di terra si invischiano; si imbolla solo fuori dall'acqua, e le bolle nell'acqua restano a galla. *(v1.28)* |
| UR-54 | La campagna segue la discesa: prato, acqua, cava, palazzo sotterraneo, base del mostro finale; circa trenta schemi ben fatti (5, 6, 6, 9, 4). *(v1.28; definiti il prato e l'ordine delle parti, gli schemi di cava, palazzo e base dopo la loro rassegna)* |
| UR-53 | Ogni schema si progetta e si valuta con i principi fun, challenging e wow (sezione 0); la sfida può essere alta. *(v1.27, principio di design)* |
| UR-52 | Nel passaggio da uno schema al successivo lo schermo scorre verso il basso, come nell'originale: lo schema corrente se ne va e arriva il seguente, senza dissolvenza, per dare il senso della discesa. *(v1.27)* |
| UR-51 | Il Quadrotto insegue la rana, in modo leggero, come il camminatore dell'originale. *(v1.26)* |
| UR-49 | Pochi bonus: uno solo per livello, di tipo casuale, sempre nello stesso punto di quello schema (il punto bonus), diverso dalla partenza del giocatore. *(v1.25)* |
| UR-50 | Ogni bolla rotta dal giocatore e ogni rimbalzo su una bolla valgono 10 punti. *(v1.25)* |
| UR-48 | Nel prato uno schema in cui i blocchi disegnano una chiocciola, coerente con la discesa verso lo stagno. *(v1.23)* |
| UR-38 | Il primo schema è un omaggio al primo livello del genere: chiuso, tre ripiani, tre camminatori quadrati che entrano dall'alto, scendono, risalgono saltando e si arrabbiano col tempo. *(v1.19)* |
| UR-39 | Gli schemi sono aperti: il pavimento ha almeno un varco, come il soffitto (Scaffali: una buca sola al centro). *(v1.19)* |
| UR-40 | Atto dell'acqua: il primo schema scende dall'erba alla pietra bagnata, senza bolle d'acqua; dal secondo le bolle d'acqua raddoppiano; dai ripiani bagnati cadono gocce; i mostri hanno una veste acquatica. *(v1.19)* |
| UR-42 | ~~Da soli, tasti predefiniti WASD con Ctrl per la bolla.~~ *(v1.20, ritirato in v1.21: sostituito da UR-44, DEC-94)* |
| UR-44 | Un giocatore destrimane o mancino gioca da solo senza configurare nulla. *(v1.21)* |
| UR-45 | Due giocatori giocano sulla stessa tastiera di un portatile, con le mani lontane. *(v1.21)* |
| UR-46 | Si gioca anche col gamepad, da soli o in due, anche con un pad e la tastiera. *(v1.21)* |
| UR-47 | Ogni comando si personalizza (tasti, pulsanti del pad, posizione e dimensione dei comandi touch) e si prova prima di giocare; si torna ai predefiniti in un tocco. *(v1.21)* |
| UR-43 | Scritte della schermata iniziale più leggibili sullo sfondo dello schema. *(v1.20)* |
| UR-41 | Atto degli scogli: schemi fatti di ammassi di roccia lungo cui i mostri cadono, difficili da raggiungere; uno ispirato al livello 10 del genere, con la rana al riparo in basso a sinistra, che può affacciarsi e sparare o scendere nella mischia, e un imbuto a gradini che diventa verticale, aperto in alto e in basso. *(v1.19)* |
| UR-33 | Modalità notte per alcuni schemi: buio, con luce attorno al personaggio e attorno alle bolle, che svanisce nel tempo. *(v1.17)* |
| UR-31 | Uno schema di prova (palestra), raggiungibile dalla modalità sviluppatore, per provare movimenti e salti. *(v1.16)* |
| UR-32 | Schemi a più stanze collegate da porte nei muri laterali, a una certa altezza. Solo il personaggio attraversa le porte, con una transizione visiva; lo stato di bolle e mostri della stanza lasciata resta congelato; il tempo dello schema è uno solo. *(v1.16)* |
| UR-30 | Pile di tasselli (due o più, blocchi e ripiani): si attraversano saltando, e ci si atterra in cima solo se scendendo c'è spazio per il corpo. Vale per il giocatore e per i mostri. *(v1.15.1)* |
| UR-29 | Come nel genere, dal basso si sale attraverso qualunque ripiano per raggiungere il livello superiore. *(v1.15)* |
| UR-27 | Un nemico che resta poco nella bolla e, se ne esce, si raddoppia. *(v1.14)* |
| UR-28 | Uno schema con una parola scritta in blocchi, una fila di pioli e una vasca piena di nemici. *(v1.14)* |
| UR-26 | Un secondo backend grafico ispirato all'ASCII art e a Matrix, con gli stessi schemi e lo stesso gioco. *(v1.13)* |
| UR-25 | Uno schema a forma di mostro, sul modello dei livelli-scultura del genere, usando la silhouette di un mostro di Saponella. *(v1.12)* |
| UR-24 | Schema a piramide con la punta in alto al centro, giocatore in basso a sinistra, mostri sui gradoni laterali trattenuti da blocchi, e acqua che scende da aperture nel soffitto solo dopo un po'. *(v1.11)* |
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
| SR-IN | Tastiera + touch multi-tocco (croce direzionale, SALTO, BOLLA, pausa, audio). La tastiera segue SR-KEYS; ogni pressione è vista da almeno un tick, anche se il tasto è già stato rilasciato. | UR-03 |
| SR-FONT | **Font a pixel.** Ogni scritta del backend a pixel e della pagina usa un font bitmap disegnato per il gioco: glifi 5×7 a passo fisso di 6, solo maiuscole come nei cabinati, accenti resi con l'apostrofo (PIU'); le lettere sono quelle degli schemi a forma di lettera, tranne la V, più appuntita. Si disegna a rettangoli pieni a coordinate intere, a scala intera, con un'ombra piena di un pixel del glifo in basso a destra: niente sfumature. Nella pagina le scritte dei pulsanti e l'aiuto sono SVG a pixel netti alti multipli di 7 px, con il testo vero in `aria-label`. HUD da sala giochi su due righe: 1UP a sinistra, livello e record al centro, 2UP a destra. Ogni scritta di ogni schermata sta nello schermo e non ne copre un'altra. Il backend Matrix resta a caratteri (è il suo stile). | UR-34 |
| SR-KEYS | *Sostituito in v1.21 da SR-INPUT-KEYS, SR-INPUT-CFG e SR-INPUT-UI.* | UR-35 |
| SR-2P | **Due giocatori in cooperativa.** Si sceglie nel menu del titolo (voce 2 GIOCATORI, SR-TITOLO), solo dove c'è una tastiera per due (puntatore fine). Due rane in campo, la seconda azzurra, che parte speculare alla prima se lo schema lì è uguale, altrimenti dallo stesso punto. Ognuno ha i suoi tasti, vite, scudi, poteri e punti; bolle, oggetti, power-up e nemici travolti dall'acqua contano per chi li ha presi; clessidra e bomba valgono per tutti. I nemici e la tempesta puntano la rana in gioco più vicina. Dalle porte si passa insieme. Chi finisce le vite resta fuori e può rientrare premendo BOLLA con una vita in prestito dal compagno, se a lui ne resta almeno una oltre a quella in gioco. La partita finisce quando sono fuori tutti e due; il record è il migliore dei due punteggi. Da soli il secondo ingresso è ignorato e la partita è identica a prima. | UR-36 |
| SR-PWR | Sei power-up: tre persistenti fino alla vita persa (velocità, gittata, cadenza), congelamento a tempo, bomba, vita extra; comparsa temporizzata e da catena. | UR-06 |
| SR-ENM-N | Tre nemici nuovi: Spruzzo (spara semi), Gommolo (rimbalza), Spettro (attraversa i muri, a tratti incorporeo). | UR-07 |
| SR-BOUNCE | Rimbalzo sulle bolle come meccanica di movimento: finestra di contatto più larga dello scoppio, buffer di pressione, grazia post-rimbalzo per scalare più bolle. | UR-08 |
| SR-GEN | Modalità CASUALE: schemi infiniti deterministici dal seme di partita, in quattro famiglie (lettera, specchio, gradinata, arcipelago), ognuno validato prima dell'uso. | UR-09 |
| SR-REACH | Modello di raggiungibilità costruito sulle costanti di fisica reali; nessuno schema viene proposto se contiene posizioni irraggiungibili. | UR-09 |
| SR-ONEWAY | **Regola di collisione dei tasselli.** (1) *Da sotto* non collide nessun tassello, né ripiano `#` né blocco `B`: saltando si sale sempre attraverso, anche attraverso pile di qualunque altezza. (2) *Di lato* collidono solo i muri esterni e i blocchi `B`; i ripiani `#` no. (3) *Da sopra* ci si posa in cima a una pila o a un ripiano — di qualunque altezza e tipo — **solo se scendendo sopra c'è spazio per tutto il corpo**: un tassello sotto almeno un piede e nessun tassello nelle due righe sopra, su tutte le colonne occupate dal corpo. Altrimenti si continua a cadere. La regola vale per l'**atterraggio in discesa**: chi è già appoggiato su una superficie ci resta. (4) *Di lato, stando appoggiati* (v1.22): anche un ripiano `#` all'altezza del corpo ferma come un blocco, così chi sta in piedi non è mai dentro un tassello; sotto una sporgenza con meno di due righe libere ci si ferma, e la si supera saltando. In aria resta la regola 2. (3-bis, v1.29) Se scendendo un piede è sul tassello ma il corpo sfiora un tassello sopra, ci si posa nella x più vicina, entro 12 px, in cui il corpo è del tutto libero e un piede resta sul tassello (prima nel verso del movimento); se non c'è, si attraversa. Così sulle scale a gradini d'angolo non si passa in mezzo. Vale per giocatore, mostri, bonus e power-up (stessa fisica); il modello di raggiungibilità usa la stessa definizione di posizione valida. | UR-29, UR-30, UR-61 |
| SR-ROOMS | **Schemi a più stanze.** Ogni stanza è una mappa completa con il suo punto di ripartenza. Le porte sono aperture alte tre tasselli nei muri laterali, con un davanzale sotto; ogni porta ha la sua porta di ritorno sul lato opposto della stanza collegata (verificato dal parser). Si passa stando in piedi sul davanzale e spingendo verso il muro; **solo il giocatore** attraversa (in due, entrambe le rane insieme: SR-2P), mostri, bolle e oggetti si fermano al muro. Il passaggio dura T.DOOR tick con un sipario che si ritira nel verso del cammino, e intanto il mondo è fermo. La stanza lasciata resta **congelata** esattamente com'era; il cronometro dello schema è **unico** (SBRIGATI e tempesta valgono ovunque; la tempesta ricompare nella stanza nuova). Morendo si riparte nella stanza in cui si è. Lo schema si completa solo quando **tutte** le stanze sono vuote. | UR-32 |
| SR-NIGHT | **Notte.** Proprietà di schema, solo di presentazione: la simulazione non la vede. Buio sopra la scena (sotto l'HUD e il sipario delle porte), con fori di luce sfumati: attorno alla rana, a raggio **costante** (lieve respiro; più stretto durante la morte); attorno a ogni bolla, con raggio proporzionale alla vita rimasta, quindi la luce **svanisce** man mano che la bolla invecchia. Per le bolle con un nemico dentro la vita è il tempo alla fuga (più breve per il Chicco): lo spegnersi è anche un avviso. Notturni in campagna: Nicchie, Camere, Cattedrale; nella casuale uno schema ogni cinque; coi comandi di sviluppo il tasto N accende e spegne la notte su qualunque schema. La notte aggiunge NIGHT_DIFFICULTY alla difficoltà dello schema. Stessa resa nei due backend (velo blu nel pixel, verde nel Matrix). Dalla v1.36 le celle attorno alla rana viva (cerchio di VISTO_RAGGIO = 4 tasselli) restano rischiarate dopo il suo passaggio (il buio vi scende a circa un terzo, VISTO_LUCE 0,68), finché non cambia schema, stanza o giro o non ricomincia il tempo dello schema; anche questa memoria è solo di presentazione, condivisa dai due modi di disegno. | UR-78, UR-33 |
| SR-GYM | **Palestra.** Schemi di prova fuori dalla campagna: la Palestra (due stanze) e, dalla 1.28, la Scala doppia. La Palestra, aperto solo coi comandi di sviluppo (tasto 0 o pulsante GYM). Non si completa mai e non mette fretta (niente SBRIGATI, tempesta né acqua). Stanza 1: ripiani a 2, 3, 4, 5 e 6 righe dal pavimento (il 6 è fuori portata per costruzione), ripiano largo da attraversare dal basso, pila di 2 blocchi con spazio sopra e pila di 3 ripiani senza, varco nel pavimento per il wrap, porta a destra. Stanza 2: fossi di 2, 3, 4 e 5 colonne e un recinto con due camminatori per bolle e scudo, porta a sinistra. | UR-31 |
| SR-POPPER | Chicco: cammina come la Molla, resta nella bolla TRAP_TIME_POPPER (3 s invece di 8) e, se sfugge, ne esce in due, arrabbiati e in direzioni opposte. Il raddoppio si ferma a MAX_ENEMIES nemici a schermo. | UR-27 |
| SR-MAIS | Schema "Mais": la parola MAIS in blocchi col font 5×7 del gioco, una fila di pioli, una vasca con pareti di blocchi e sei Chicchi, gradini a destra. Pavimento e soffitto senza varchi: nessuna scorciatoia col wrap sotto la vasca. | UR-28 |
| SR-GFX | Due backend grafici con la stessa interfaccia `draw(stato, pausa)`: "pixel" (sprite) e "matrix" (caratteri su pioggia di glifi). Si cambiano in partita con T o col pulsante accanto a pausa e audio, e con `#matrix` nell'indirizzo si parte già in grafica Matrix. Nessuno dei due modifica lo stato; i testi a schermo condivisi stanno in un solo modulo. | UR-26 |
| SR-STATUA | Lo schema "Statua" è la silhouette dello sprite dello Spettro, un tassello per pixel, in blocchi. Di lato non si attraversa; da sotto sì, ma è alta 13 righe e ci si posa solo sulle superfici (SR-ONEWAY), quindi la si scala dall'esterno lungo i ripiani laterali. Occhi e bocca restano cavi ma alti una riga. | UR-25 |
| SR-REACH-BLK | Il modello di raggiungibilità scarta i salti il cui corridoio contiene un blocco pieno (chiude RISK-45). | UR-25 |
| SR-WATER-SRC | Ogni schema dichiara da dove entra l'acqua ('sotto' dal pavimento, 'sopra' dal soffitto) e dopo quanti tick arriva la prima bolla. Dall'alto le bolle preferiscono le aperture dedicate del soffitto, cioè quelle che il pavimento non ha. | UR-24 |
| SR-BLOCK | Tipo di tassello `B`: ferma il movimento **laterale** (tiene i mostri nel loro tratto) ed è una superficie d'appoggio, ma come ogni tassello **si attraversa dal basso** (SR-ONEWAY). Fino alla v1.14 fermava anche verso l'alto: ribaltato in v1.15, vedi DEC-60. | UR-23 |
| SR-RAMP | La velocità dei nemici cresce del 10% ogni RAMP_STEP fino a +50%, e con essa la frequenza dei tentativi di salto: la pressione aumenta anche prima di SBRIGATI. | UR-21 |
| SR-WATER | Bolle d'acqua che entrano da un varco del pavimento e salgono; al contatto col giocatore si rompono in un fiotto di gocce che scorre sui ripiani, cade dai bordi, travolge i nemici (che lasciano un diamante) e trascina il giocatore finché non salta. | UR-22 |
| SR-CAMP | Campagna unica: i 6 livelli iniziali più i 15 schemi in un solo elenco, ordinato per difficoltà crescente da una metrica esplicita (pericolosità dei nemici + quanto lo schema è stretto). Le modalità diventano CAMPAGNA e CASUALE. | UR-17, UR-18 |
| SR-SETTLE | All'ingresso in uno schema i nemici entrano dall'alto e si posano; finché sono inerti non inseguono e non feriscono, ma si possono già imbottigliare. Dalla 1.28: nei primi due schemi (e in palestra) chi cammina resta inerte T.SETTLE (un secondo) contato dall'arrivo sul ripiano; dal terzo schema parte appena posato; i volanti restano inerti T.SETTLE_VOLO (mezzo secondo). | UR-19, UR-58 |
| SR-DEV-TOUCH | Attivazione dei comandi di sviluppo da touch: pulsante DEV fra le icone di servizio (pausa, audio), che accende e spegne. | UR-16 |
| SR-UI | Controlli touch a larghezze frazionarie, mai assolute. A sinistra la croce direzionale con frecce grandi (34–52 px); a destra le azioni **a triangolo**: SCUDO sopra, SALTO e BOLLA sotto, in una griglia a due colonne. Audio, pausa, grafica, COMANDI (dalla v1.21 anche su touch) e DEV sono icone fuori dalla fila, in una fila loro sopra lo schermo (dalla v1.18: sovrapposte al canvas coprivano l'HUD del secondo giocatore). | UR-14 |
| SR-SCH-POCKET | Il modello distingue zona raggiungibile a salti, camere (solo con le bolle) e trappole. Le camere sono ammesse; le trappole — posizioni da cui non si torna allo spawn — no, e non ci si può far comparire giocatore o nemici. | UR-15 |
| SR-SCH | Terza modalità SCHEMI: 12 livelli disegnati a mano, giocati in fila fino alla vittoria, selezionabili dal titolo. | UR-12 |
| SR-SEL | Selettore di livello nei comandi di sviluppo: elenco con nomi, navigabile da tastiera e da touch, che carica la voce scelta e congela il gioco mentre è aperto. Nella campagna va per parti (SR-SEL-PARTI). | UR-13 |
| SR-SHD | Scudo: terzo pulsante, cariche limitate (2 per vita, max 4, ripristinate a ogni livello), attivazione di 18 tick (300 ms) che respinge i nemici nel raggio, devia i semi e rende invulnerabili. Con il power-up Scudo respinge e stordisce per 2 s. | UR-11 |
| SR-SHD-SAFE | Nemici respinti o storditi non feriscono: lo scudo non deve uccidere al proprio termine. | UR-11 |
| SR-DEV | Modalità sviluppatore: spenta di default, attivabile solo esplicitamente; selezione del livello, dello schema casuale (famiglia e lettera), invulnerabilità, svuota nemici, ricarica, power-up, vita extra, avanzamento di un fotogramma. Comandi da tastiera e da barra touch. | UR-10 |
| SR-DEV-PANEL | Il pannello di sviluppo shall essere una fascia semitrasparente di al più un quarto del campo, in alto o in basso dalla parte opposta alle rane, e shall non coprire mai una rana. I tasti di sviluppo (I, E, B, U, Y, Q, - +, [ ], V, R, N) shall non coincidere con nessun tasto di gioco predefinito, della pagina o con le cifre. Su telefono la barra dei comandi shall stare su una riga che scorre di lato. | UR-10 |
| SR-DEV-SAFE | I comandi non alterano la simulazione quando sono spenti, e una partita che li ha usati è esclusa dal record e lo dichiara a schermo. | UR-10 |
| SR-CUBO | Quadrotto, ottavo nemico: con `dallAlto` entra cadendo dal soffitto; gira lo schema scendendo ripiano per ripiano fino al pavimento, poi risale saltando; fra i bordini (`B`) va e viene e a caso li scavalca (1/4, arrabbiato 1/2); al bordo aperto si gira (3/4); salta da solo solo per scavalcare, risalire o se fermo da 20 tick. Pericolosità 0,8, il più mansueto. | UR-38 |
| SR-CUBO-CHASE | Ogni 1,5 s (90 tick) il Quadrotto appoggiato, con probabilità 1/3 (1/2 arrabbiato), shall voltarsi verso la rana se è a più di un tassello, e scegliere di salire se lei è più in alto di 2 tasselli (e c'è un ripiano sopra) o di scendere se è più in basso. Per il resto fa il suo giro. | UR-51 |
| SR-SCROLL | Finito uno schema, prima della presentazione del successivo, lo schermo shall scorrere per 2 s (120 tick) con avvio e arrivo morbidi: lo schema finito sale e quello nuovo arriva attaccato da sotto, con le loro decorazioni; le rane, ognuna nella sua bolla, scendono dal punto in cui erano alla partenza nuova. Durante lo scorrimento il gioco è fermo. Non scorrono la prima partita, la vittoria e i salti della modalità sviluppatore. Vale per entrambi gli stili grafici. | UR-52 |
| SR-ATTI | `LevelDef.atto` raggruppa gli schemi della storia; la campagna ordina per atto e dentro l'atto per difficoltà. Dalla 1.28 l'ordine degli atti è quello delle parti della discesa (SR-PARTI). Dalla v1.34 uno schema può fissare con `posto` il suo ordine dentro la parte (prima chi ha un posto, in ordine; poi gli altri per difficoltà). | UR-37 |
| SR-ERBA | Tema prato (atto 1): fili d'erba solo sulle superfici calpestabili, che ondeggiano col tempo e si piegano lontano da chi ci passa. Solo grafica. | UR-37 |
| SR-RIVA | Atto 2: tema riva a fasce (erba in alto, muschio, pietra bagnata in basso) e stagno; gocce che si staccano dai ripiani bagnati e schizzano sul primo appoggio; vesti acquatiche dei mostri (pesce, libellula, goccia) solo nei temi d'acqua; `waterEvery` per schema (0 nel primo, doppio dal secondo). Niente Gommolo né Spettro; lo Spruzzo debutta nell'ultimo schema. | UR-40 |
| SR-HOP | Il Saltarello tenta il salto grande solo se la rana è più in alto entro 2 tasselli in orizzontale, e solo con probabilità 1/3 (1/2 arrabbiato); altrimenti saltella. | UR-40 |
| SR-SCOGLI | Atto 3 (tema scogli, sott'acqua): alghe rade, bollicine che salgono; debutto del Gommolo nel primo schema e del Chicco in seguito; nessuno Spettro; Imbuto chiude l'atto. Solo la grafica cambia. | UR-41 |
| SR-TENDA | Due tasselli nuovi: `|` tenda d'alghe e `,` interno del rifugio. Per la rana e per le bolle sono aria; per i mostri sono blocchi (`gridMostri`). In Imbuto nessun mostro entra nel rifugio, neanche spinto; la rana esce, rientra e spara attraverso la tenda. Il rifugio si disegna come grotta in ombra. | UR-41 |
| SR-AGGANCIO | I mostri sprofondati di non più di 3 px in una superficie vengono rimessi sopra; la rana no (la sua portata di salto non cambia). | UR-41 |
| SR-KEYS-WASD | *Ritirato in v1.21 (DEC-94): i modificatori non si assegnano più.* | UR-42 |
| SR-INPUT-KEYS | **Tastiera.** Il gioco shall leggere azioni (sinistra, destra, salto, bolla, scudo), mai tasti, identificati da `event.code`. Da soli shall essere attivi insieme lo schema CLASSICO e lo schema MANCINO; in due shall valere 1UP e 2UP. Predefiniti: tabella *Comandi predefiniti*. Ctrl, Alt, Cmd/Meta e i tasti della pagina (P, Esc, M, T, O, F1, F2, Tab) shall non essere assegnabili. I tasti assegnati shall avere `preventDefault` (niente scorrimento, niente ricerca rapida con "/"). | UR-44, UR-45 |
| SR-INPUT-PAD | **Gamepad.** I pad shall essere letti a ogni fotogramma con `navigator.getGamepads()` e assegnati ai giocatori in ordine di connessione; croce (14/15) o levetta sinistra oltre la zona morta 0,3 muovono; predefiniti nella tabella *Pad predefinito*; Start shall mettere e togliere la pausa. Da soli ogni pad comanda la rana; in due il primo pad è di 1UP e il secondo di 2UP, e tastiera più un pad shall funzionare. | UR-46 |
| SR-INPUT-TOUCH | **Touch.** Croce e pulsanti a puntatore multi-tocco con `touch-action:none`; la disposizione shall avere specchio, dimensione (70–140%) e spostamento di ciascun pulsante col trascinamento (modalità SPOSTA, in cui i pulsanti non giocano), sempre nei limiti della fascia comandi, e un ripristino. | UR-47 |
| SR-INPUT-CFG | **Configurazione.** Tasti, schemi attivi da soli, pad e disposizione touch shall essere salvati nel `localStorage` in uno schema versionato (`saponella.comandi.v2`, campo `version`); una versione diversa shall ripartire dai predefiniti; una parte non valida shall tornare predefinita senza toccare le altre; senza archiviazione si gioca coi predefiniti. | UR-47 |
| SR-INPUT-UI | **Finestra COMANDI** (tasto O o pulsante COMANDI, dal titolo e dalla pausa, anche su touch): preset in un tocco con conferma (destra e sinistra, classico, mancino, due giocatori); rimappatura per giocatore e per azione, fino a due tasti o pulsanti, Esc annulla, Canc toglie il secondo; un tasto già usato shall mostrare il conflitto e chiedere SCAMBIA o ANNULLA; rimappatura del pad per giocatore, col nome del pad; scheda TOUCH; area PROVA con le azioni che si accendono per giocatore e i tasti premuti insieme (per vedere il ghosting); nomi dei tasti dal layout reale; predefiniti per scheda e globali con conferma; comandi in uso riassunti nella pausa, coi tasti della pagina (M, T, O, F1); dalla v1.35 non più sotto lo schermo (SR-TITOLO). | UR-47 |
| SR-INPUT-FOCUS | Perdendo il fuoco (blur, scheda nascosta) shall azzerarsi ogni tasto e dito premuto e la partita shall andare in pausa. Con sinistra e destra insieme la rana sta ferma. | UR-44 |
| SR-TITOLO | Titolo e presentazione: scritte col contorno pieno di un pixel oltre all'ombra; voci di menu non scelte più chiare. Il contorno vale solo lì. Presentazione con velo 0,45. Dalla v1.35 la schermata d'inizio shall avere due passi: nell'**attesa** solo il logo SAPONELLA e l'invito lampeggiante (PREMI UN TASTO, sul telefono TOCCA UN PULSANTE) con un velo leggero (0,35) sopra la demo (SR-DEMO); qualunque tasto apre il **menu** (velo 0,6): 1 GIOCATORE, 2 GIOCATORI (solo con una tastiera per due), OPZIONI, con una sola riga d'aiuto. SU (salto) e GIU' (scudo), come anche sinistra e destra, spostano il cursore in tondo; BOLLA conferma. Dalla v1.37.1 i tasti hanno lo stesso significato in tutti i menu: anche in OPZIONI le frecce spostano solo il cursore, e la voce GIOCO (CAMPAGNA o CASUALE) cambia con BOLLA; poi ABOUT e INDIETRO. Senza tasti per 30 s si torna all'attesa. La riga dei comandi sotto lo schermo non si mostra; i tasti sono nella pausa e nella finestra COMANDI. I pulsanti in alto a destra restano. Dalla v1.36 la firma ER sta nell'angolo in basso a destra di ogni schermata del titolo; in OPZIONI la voce ABOUT mostra, sopra la demo con un velo scuro (0,8), il testo su come è nato il gioco (omaggio voluto a Bubble Bobble, rivisitazione, nato parlando con Claude); dalla v1.37 un tasto passa a una seconda pagina, COME È FATTA, con architettura, engine, i due rendering e la verifica (titoletti in giallo); ogni pagina resta finché non si preme un tasto, e dalla seconda si torna alle opzioni sulla voce ABOUT. | UR-43, UR-75, UR-77, UR-79 |
| SR-BOLLE-MURI | Le bolle shall essere fermate da ogni tassello pieno (ripiani `#`, blocchi `B`, roccia `R`), come nell'originale: quella sparata si ferma davanti; quella che sale si ferma sotto e scivola verso il varco largo due colonne più vicino nella sua riga, poi riprende a salire; sotto il soffitto, andando verso il centro, e nella spinta fra bolle non entra nei tasselli. Una bolla nata dentro un tassello (sparata mentre la rana attraversa un ripiano) ne esce senza fermarsi. La roccia friabile continua a scoppiare le bolle vuote che la colpiscono (SR-FRIABILE); nella grotta il vento segue le stesse regole (SR-VENTO). *(v1.39; prima le bolle attraversavano ripiani e blocchi)* | UR-81, UR-72 |
| SR-SPIRITO | Scoppiando una bolla con un mostro, il mostro sconfitto shall volare via dal lato opposto a chi l'ha scoppiato (spinta SPIRITO_VX più fino a SPIRITO_VX_CASO di lato, SPIRITO_VY in alto), girando su se stesso, chiaro e con un alone e una scia; passa sopra blocchi e ripiani, rimbalza sui muri del campo e diventa il premio dove atterra cadendo. In volo il premio non si raccoglie. Anche a caratteri. | UR-82 |
| SR-SPINE | ~~Aculei sulla schiena della rana.~~ *Ritirato in v1.40 su richiesta del committente: sembravano posticci. Il lato della schiena resta quello che rompe le bolle (SR-SPINTA).* | UR-83 |
| SR-RANA-ANIM | La rana shall animarsi (solo disegno): camminando, quattro tempi di PASSO_TEMPO tick in cui si alternano solo le zampe, col corpo sempre alla stessa altezza (dalla v1.40.1: il sobbalzo distraeva); ferma a terra, respiro (il corpo scende di un pixel per metà di RESPIRO tick, le zampe restano a terra) e, dopo GOLA_DOPO tick, la pancia che si gonfia di uno o due pixel per lato per GOLA_DURA tick ogni GOLA_OGNI; sempre, palpebre chiuse per PALPEBRE tick ogni BATTITO, sfasate fra le due rane. Il conto da ferma riparte a ogni passo. A caratteri il respiro. | UR-84 |
| SR-MUSICA | Sei jingle one-shot (mai in loop), dal pacchetto saponella-music dell'autore: inizio partita (evento `partita`, 5,8 s), schema nuovo dopo uno completato o al giro nuovo (`schema`, 1,8 s), morte (`death`, 2,7 s), SBRIGATI (`hurry`, 2,7 s), power-up preso (`powerup`, il jingle speed up, 2,7 s), arrivo della tempesta (`tempesta`, una volta per schema, il jingle del fulmine, 2,8 s). Al posto del suono breve di quegli eventi. I campioni shall nascere nel gioco con la traduzione fedele del sintetizzatore Python del pacchetto (stesse lunghezze e normalizzazione dei WAV; identici dove non ci sono rumori casuali), generati una volta dopo lo sblocco dell'audio; spegnere l'audio ferma anche i jingle in corso. La demo del titolo resta muta. Il pacchetto (WAV, MIDI, sorgente) sta nella cartella `musica/` del repository ma non nel file del gioco. | UR-80 |
| SR-DEMO | Sul titolo shall giocarsi da sola una demo: uno schema a caso della campagna, mai uno buio né quello del Guardiano (dalla v1.41), con una rana guidata dal computer che usa gli stessi comandi del giocatore (scoppia le bolle piene vicine, spara al mostro alla sua altezza, salta verso chi sta sopra, scappa da chi le è addosso, cambia verso se resta ferma) e tutte le vite. La demo è una partita a parte: senza suoni, senza toccare punti, record e schema della partita vera; il campo dello schermo mostra lei, HUD e scritte restano del titolo. Finito lo schema, perse le vite o dopo 45 s, dopo un attimo (1,5 s) riparte su un altro schema a caso. La partita vera la spegne; tornando al titolo si riparte dall'attesa. | UR-76 |
| SR-GUARDIANO | **Il Guardiano** (atto 5, primo schema del palazzo, "Portone"): un boss di passaggio, un grande occhio originale (sfera di pietra viola, occhio rosso con la palpebra di bronzo come un elmo, tre ciglia, cresta di piastre di bronzo sul dorso; senza steli e senza bocca), largo il doppio degli altri mostri (LATO_GUARDIANO = 2·ENT). Shall fluttuare in alto, alla stessa altezza, da un lato all'altro (GUARDIANO_V a tick, tornando indietro un tassello prima dei muri) e girarsi verso la rana in gioco più vicina al più una volta ogni GUARDIANO_GIRATA tick, così gli si può passare alle spalle. Ogni GUARDIANO_SPARO tick spara verso quella rana una palla di luce lenta (LUCE_V, al più LUCI_MAX in campo, dura LUCE_VITA tick): uccide la rana che tocca; una bolla vuota la spegne e chi l'ha soffiata fa 100 punti. Ogni GUARDIANO_NASCITA tick fa nascere sotto di sé un Quadrotto, il camminatore del primo schema, o un pipistrello una volta su quattro (dalla v1.41.1; prima un Pelosetto), se in campo ci sono meno di GUARDIANO_MOSTRI_MAX (5) mostri. Davanti all'occhio (SGUARDO_LUNGO px, con SGUARDO_ALTO px di margine) e addosso a lui le bolle vuote svaniscono; le bolle piene e quelle fulmine no. Solo in questo schema dal fondo salgono **bolle fulmine** (una subito, poi una ogni FULMINE_OGNI tick, al più FULMINI_MAX in campo): scoppiata, ognuna lancia una **saetta** orizzontale (SAETTA_V) nel verso in cui guarda chi la scoppia, che attraversa tutto, sconfigge i mostri che incontra (1000 punti, volano via come in SR-SPIRITO) e ferisce il Guardiano **solo di spalle**, cioè correndo nel verso in cui lui guarda: un colpo (1000 punti, lampo bianco); di fronte si spegne. Toccarlo libero uccide. Dopo GUARDIANO_VITA = 12 colpi resta imbollato: fermo, sale piano, non uccide; la rana che lo tocca lo scoppia (GUARDIANO_PREMIO punti, tutti i mostri e le bolle piene volano via, luci e saette spariscono); se nessuno lo scoppia entro GUARDIANO_FUGA tick ne esce con un terzo della vita. Lo schema finisce solo senza di lui; nel suo schema non arriva la tempesta. La vita si vede in una barra di dodici segmenti sul soffitto e nel rossore del corpo, che cresce a ogni colpo; negli ultimi tre colpi trema. Sullo sfondo un grande portone ad arco con le ante di legno e due torce, dietro alle piattaforme. Anche a caratteri (occhio "(◉)", barra "▮▯", portone in glifi spenti). In due giocatori i punti vanno a chi ha soffiato la bolla o scoppiato la bolla fulmine. | UR-85 |
| SR-CHIOC | Schema "Chiocciola" (atto 1, tema prato): guscio a spirale quadrata con pareti verticali di blocchi e anelli di ripiani, corridoi alti due righe, ingresso dalla bocca in alto a sinistra e da sotto attraverso i ripiani; sotto il guscio il piede, a sinistra la testa con due antenne; aperto in alto e in basso; tutto raggiungibile. | UR-48 |
| SR-BONUS | Ogni schema (e ogni stanza) shall avere un punto bonus calcolato dalla mappa: un appoggio raggiungibile, ad almeno 8 tasselli dalla partenza della rana (o il più lontano), scelto da un'impronta della mappa e quindi uguale a ogni partita. A 10 s di livello shall comparire lì un solo power-up, di tipo casuale pesato; le catene shall non far cadere power-up. Solo i comandi di sviluppo ne generano altri. | UR-49 |
| SR-PARTI | La campagna shall andare per parti della discesa: atto 1 prato, atti 2 e 3 acqua, 4 cava, 5 palazzo sotterraneo, 6 base finale; gli schemi senza atto (da assegnare, in attesa della rassegna) shall stare fra la cava e il palazzo. Dentro la parte, per difficoltà. Mais shall essere nel palazzo, come cucina. Dalla v1.41 il primo schema del palazzo è il Portone, quello del Guardiano (SR-GUARDIANO): la campagna ha 41 schemi. | UR-54 |
| SR-PRATO | Il prato shall avere cinque schemi: Omaggio, Scaffali, Chiocciola, Fiore, Primo tuffo. Nel prato shall comparire solo Quadrotti, salvo le api del Fiore e i Guizzi dell'acqua di Primo tuffo; la Chiocciola shall avere sei Quadrotti, uno per giro della spirale. La Molla shall debuttare dopo il prato (nella Torre). La Scala doppia shall essere solo in palestra. Ogni schema shall poter mettere la partenza della rana dove vuole. | UR-60 |
| SR-FIORE | Il Fiore shall essere un unico grande fiore: petali di ripiani corti ad almeno cinque altezze, un cuore a coppa, uno stelo di blocchi con le foglie; molti Quadrotti e due Svolazzi, che nel suo tema vestono da ape. Tema proprio: petali rosa, stelo e foglie verdi. | UR-60 |
| SR-RIVA2 | Primo tuffo shall essere l'ultimo schema del prato: chiuso sopra e sotto, partenza della rana sul trampolino in alto, acqua vera dalla riga 22 con le ninfee sul pelo, Quadrotti sulle ninfee e sulle rive, due Guizzi nell'acqua; niente bolle d'acqua. Tema proprio: erba in alto, ninfee verdi in basso. | UR-55, UR-60 |
| SR-ACQUA | Uno schema shall poter dichiarare l'acqua vera (`acqua`: riga del pelo, da 4 a 24). È nell'acqua chi ha il centro del corpo sotto il pelo. Nell'acqua la rana shall saltare con JUMP_V_ACQUA (più basso); i mostri di terra shall andare a metà velocità e saltare più basso; volanti e Guizzo no. Si shall imbollare solo se bolla e mostro sono entrambi fuori dall'acqua. Una bolla nell'acqua shall risalire fino al pelo e restare a galla, mezza fuori, senza andare al soffitto. Il modello di raggiungibilità shall usare il salto ridotto per chi parte dall'acqua. L'acqua pesa 1,5 nella difficoltà. Disegno: velo azzurro sopra a chi è immerso, pelo che ondeggia 2 px sotto il bordo della riga (le ninfee restano a galla); nello stile Matrix onde `~`. | UR-55 |
| SR-GUIZZO | Il Guizzo shall nuotare nell'acqua vera senza gravità, avanti e indietro e a quote che cambia, senza entrare nei tasselli; ogni T.GUIZZO_SALTO circa shall guizzare fuori con un salto verso la rana e ricadere; fuori dall'acqua cade, e a secco saltella. Nell'acqua non si cattura. | UR-56 |
| SR-PIPI | Il pipistrello shall volare per T.PIPI_CALMO piatto e lento (un quarto della velocità), poi impazzire: diagonale a velocità piena, partendo verso la rana, rimbalzando su muri, ripiani e blocchi senza entrarci, così nelle sagome strette resta a sbattere. | UR-56 |
| SR-VOLO | Lo Svolazzo shall volare in diagonale rimbalzando su muri, ripiani e blocchi, senza attraversarli (un asse alla volta; chi è già dentro un tassello passa finché non ne esce). | UR-56 |
| SR-RACCOLTO | Quando muore l'ultimo mostro, se lo schema è un quinto (5°, 10°, …) oppure se il punteggio di un giocatore ha cifra delle decine uguale a quella delle centinaia, ogni bolla rimasta (anche a galla) shall diventare una pannocchia da 500 punti; lo schema shall restare aperto T.CLEAR_RACCOLTO (5,5 s) per raccoglierle, e due scritte shall spiegare il perché ("RACCOLTO!" e "OGNI 5 SCHEMI" o "DECINE = CENTINAIA"). | UR-57 |
| SR-SEL-PARTI | Nella campagna il selettore shall mostrare prima le parti della discesa, col numero di schemi, e la palestra; scelta una parte, la prima voce shall tornare alle parti e le altre shall essere gli schemi col loro numero di campagna. Si apre sulla parte e sullo schema in corso. Nella casuale resta l'elenco dei primi 24. Il passo di uno schema col − e il + resta. | UR-59 |
| SR-WRAP | Rientrando dall'alto dopo l'uscita dal fondo, un corpo shall non posarsi mai sulla riga del soffitto (riga 0), che lo terrebbe fuori dallo schermo: la attraversa e scende nello schema. | UR-62 |
| SR-SERIE | A fine schema, per ogni giocatore con vite che non ne ha perse nello schema, la serie shall crescere di uno; dal secondo schema di fila shall valere SERIE_PREMIO (1.000) punti per schema della serie, fino a SERIE_MAX (5; 10 fino alla v1.32), con la scritta "SERIE n +p"; dalla v1.33 la serie non dà vite (vengono dai punti, SR-VITE-PUNTI). Perdere una vita shall azzerare la serie. Le scritte dei premi shall stare ferme sotto LIVELLO COMPLETATO per T.POPUP_PREMI (2,5 s). Non nella palestra. | UR-63 |
| SR-MOSTRI | Ogni mostro sconfitto (bolla col mostro rotta) shall contare per chi l'ha rotta. A ogni multiplo di MOSTRI_SOGLIA (25) shall comparire "n MOSTRI!" e un power-up al punto bonus; a ogni multiplo di MOSTRI_BASTONE (100) quel power-up shall essere il bastone. Il totale di ciascuno shall comparire nella schermata di fine partita e di vittoria. | UR-63 |
| SR-LAMPO | Finendo uno schema entro T.LAMPO_1 (20 s) ogni giocatore con vite shall ricevere LAMPO_PREMIO_1 (3.000) punti, entro T.LAMPO_2 (40 s) LAMPO_PREMIO_2 (1.000), con la scritta "LAMPO +p". I premi a migliaia non cambiano decine e centinaia (SR-RACCOLTO). | UR-64 |
| SR-BASTONE | Il bastone shall essere un power-up raro (peso 1). Raccolto, a fine dello stesso schema TORTE (8) torte da TORTA_VALUE (2.000) shall spuntare una ogni 12 tick su posti in piedi raggiungibili (modello di raggiungibilità), in colonne diverse; prima di spuntare non cadono e non si raccolgono. Lo schema shall restare aperto T.CLEAR_BASTONE (6,5 s), con la scritta "PIOGGIA DI TORTE!". Prima ancora, ogni bolla rimasta nello schema shall diventare una torta dov'è, subito visibile, con la scritta "n BOLLE IN TORTE"; col bastone il raccolto non scatta (le torte valgono di più). Vale uno schema solo. *(bolle in torte: v1.31)* | UR-64, UR-68 |
| SR-SPINTA | In cooperativa una bolla vuota in volo soffiata da un giocatore shall agire sull'altro al contatto: se lo prende davanti (verso opposto a dove guarda) lo spinge di SPINTA_V nel verso della bolla per T.SPINTA tick dopo l'ultimo contatto, durante i quali i tasti di lato non contano, e lo fa piangere per T.PIANTO (1 s, lacrime e singhiozzo); se lo prende alle spalle scoppia, con 10 punti a lui. La propria bolla e le bolle con un mostro non agiscono. | UR-65 |
| SR-CAVA | La campagna shall avere la cava (atto 4, tema 10, roccia bruna) dopo l'acqua, in quest'ordine di trama: Imbocco della tana (pozzo dall'alto col fondo chiuso e due ripiani per risalire, quattro Pelosetti, camere alte da cui si esce camminando), Celle (cinque celle a U con un Saltarello), Grotta del Vento (SR-VENTO), Miniera (SR-FRIABILE), Stalattiti e Tana (notte, in fondo); aperti, senza trappole a roccia rotta e con le partenze raggiungibili. Gallerie e Radici (cava 1.29) passano fra gli schemi da assegnare. *(v1.34)* | UR-66, UR-71 |
| SR-PELOSETTO | Il Pelosetto shall camminare come la Molla e, colpito da una bolla vuota, reggere le prime due (arretrando di PELOSETTO_ARRETRA per 8 tick, mentre la bolla scoppia) ed essere imbollato alla terza; la sua bolla shall salire di BOLLA_LEGGERA_V (40) per tick invece di FLOAT_V. Aspetto: batuffolo di lana biancastro. Non nei livelli casuali. | UR-71 |
| SR-VENTO | Negli schemi col vento le raffiche shall arrivare dopo VENTO_PRIMA (8 s) e poi per VENTO_RAFFICA (circa 1,8 s) ogni VENTO_CICLO (5 s); durante la raffica ogni bolla, piena o vuota, shall salire di VENTO_V per tick, uscire dalle aperture del soffitto e rientrare da quelle del pavimento; le rane e i mostri no. Dalla v1.34.1 la roccia (blocchi, roccia friabile, soffitto e pavimento chiusi) shall fermare le bolle sempre, durante le raffiche e fra l'una e l'altra, e anche nella spinta fra bolle; una bolla ferma sotto la roccia shall scivolare verso il varco libero più vicino. La raffica si vede (righe chiare che salgono) e si sente. | UR-72 |
| SR-FRIABILE | La roccia friabile ('R') shall essere piena da ogni lato, anche da sotto, per rane e mostri; una bolla vuota che la tocca, in volo orizzontale o salendo, shall scoppiare e crepare il tassello, che frana al FRIABILE_COLPI-esimo colpo (3); le bolle coi mostri ci si fermano sotto. I colpi si vedono come crepe e si azzerano cambiando schema. Il modello di raggiungibilità non salta attraverso la roccia friabile. | UR-73 |
| SR-P2 | Uno schema shall poter segnare con 'Q' (al più uno) dove nasce la seconda rana; senza 'Q' vale SR-2P. | UR-74 |
| SR-NATALE | Dall'8 dicembre al 6 gennaio compresi, secondo la data locale del giocatore, il gioco shall vestirsi a festa da solo; `natale=1` / `natale=0` nell'indirizzo (query o hash) shall forzarlo acceso o spento. Col tema: neve che cade dietro mostri e rane, neve sui ripiani e i bordini con l'aria sopra, una ghirlanda di lucine che lampeggiano sotto l'HUD, il cappello da Babbo Natale alla rana (in partita e nel titolo), gli auguri "BUONE" e "FESTE!" ai lati della rana del titolo, una cornice rossa, bianca e verde attorno allo schermo e ai pulsanti. Negli schemi sott'acqua (scogli) niente neve. Il tema shall essere solo grafica: la simulazione non lo vede. | UR-67 |
| SR-GHIACCIO | Nel periodo natalizio (SR-NATALE, deciso all'avvio e tenuto nello stato della partita) il secondo schema della campagna classica shall essere scivoloso per le rane: a terra la velocità shall avvicinarsi a quella voluta di GHIACCIO_ACC (2) per tick con un tasto premuto e di GHIACCIO_ATTRITO (1) senza; in aria il controllo resta pieno; contro un muro la scivolata si ferma; ci si gira subito. Lo schema shall mostrare la lastra azzurra sui ripiani (niente erba) e all'inizio la scritta SI SCIVOLA!. Non nella palestra né nei livelli casuali. | UR-69 |
| SR-VITE-PUNTI | Ogni giocatore shall guadagnare una vita extra quando i suoi punti passano 50.000 (VITA_PRIMA), 150.000 e poi ogni multiplo di 150.000 (VITA_PASSO), con la scritta VITA EXTRA! sopra la rana, fino a MAX_LIVES; non nella palestra. Le catene restano a potenze di due (SSR-BUB-04: 1.000·2^(k−1), fino a 64.000), quindi un premio solo non passa mai due soglie. | UR-70 |
| SR-SCORE-10 | Ogni bolla rotta dal giocatore (anche per catena, vuota o con un mostro, oltre ai punti del mostro) e ogni rimbalzo su una bolla shall valere 10 punti a quel giocatore; le bolle che scadono da sole no. | UR-50 |
| SR-ARC-02 | Una sola implementazione della fisica: il modello di raggiungibilità deriva la portata del salto dalle stesse costanti della simulazione, e il test la confronta con la simulazione reale. | qualità |

### Comandi predefiniti

Queste tabelle sono generate dai dati del programma (`DEFAULT_KEYS` in `src/keys.ts`, `DEFAULT_PAD` in `src/gamepad.ts`): SSR-INPUT-01 fallisce se le due copie divergono. Da soli sono attivi CLASSICO e MANCINO insieme; lo scudo, assente dallo standard dello skill, sta accanto agli altri tasti della stessa mano. `Slash` è il "-" della tastiera italiana.

<!-- tabella-tasti -->
| Schema | Sinistra | Destra | Salto | Bolla | Scudo |
|---|---|---|---|---|---|
| CLASSICO | `ArrowLeft` | `ArrowRight` | `KeyZ` · `ArrowUp` | `KeyX` | `ArrowDown` · `KeyC` |
| MANCINO | `KeyA` | `KeyD` | `KeyK` · `KeyW` | `KeyL` | `KeyS` · `KeyJ` |
| 1UP | `KeyA` | `KeyD` | `KeyF` · `KeyW` | `KeyG` | `KeyS` · `KeyH` |
| 2UP | `ArrowLeft` | `ArrowRight` | `Period` · `ArrowUp` | `Slash` | `ArrowDown` · `Comma` |
<!-- /tabella-tasti -->

Pad predefinito, uguale per i due giocatori (levetta sinistra oltre 0,3 come la croce):

<!-- tabella-pad -->
| Azione | Pulsanti (mappatura standard) |
|---|---|
| Sinistra | 14 (←) |
| Destra | 15 (→) |
| Salto | 0 (A) |
| Bolla | 2 (X) · 1 (B) |
| Scudo | 3 (Y) · 5 (RB) |
| Pausa | 9 (START) |
<!-- /tabella-pad -->

Tracciabilità ai moduli: SR-INPUT-KEYS → `src/keys.ts`, `src/input.ts`; SR-INPUT-PAD → `src/gamepad.ts`, `src/input.ts`; SR-INPUT-TOUCH → `src/touchui.ts`, `src/controls.ts`; SR-INPUT-CFG → `src/controls.ts`; SR-INPUT-UI → `src/keysui.ts`, `src/index.ts`; SR-INPUT-FOCUS → `src/input.ts`.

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
| SSR-DEV-12 | Tasti di sviluppo fuori da quelli di gioco e della pagina, elencati nel pannello e scrivibili; pannello basso; in tutti gli schemi, da soli e in due, giocando a caso per 10 s, il pannello non copre mai una rana; il renderer lo disegna dove dice `devPanelRect`; nel file impacchettato I e E funzionano da soli | `SSR-DEV-12`, `SSR-DEV-10` |
| SSR-FONT-01 | Glifi 5×7 ben formati e tutti diversi (O/0, I/1, S/5); lettere uguali a quelle degli schemi, V esclusa e appuntita; cifre, punteggiatura e simboli dei pulsanti presenti | `SSR-FONT-01` |
| SSR-FONT-02 | Maiuscolo, accenti con l'apostrofo, caratteri ignoti come `?`; misure, scala migliore e accorciamento esatti; le corse coprono esattamente i pixel accesi | `SSR-FONT-02` |
| SSR-FONT-03 | Solo rettangoli a coordinate intere, ombra prima del testo e spostata di un pixel del glifo; in nessuna schermata `fillText`, `strokeText` o `font` | `SSR-FONT-03` |
| SSR-FONT-04 | Galleria di tutte le schermate (titolo, 26 intro, palestra, HUD pieno, popup ai bordi, pausa, fine partita, pannello ed elenco, cooperativa): ogni scritta nello schermo, con i suoi glifi, senza coprirne altre; le cornici del menu contano come ingombri | `SSR-FONT-04` |
| SSR-FONT-05 | HUD su due righe con i valori più larghi: etichette sulla prima, numeri sulla seconda, tutte le icone presenti | `SSR-FONT-05` |
| SSR-FONT-06 | Etichette SVG a pixel netti (`crispEdges`), una `rect` per corsa, nascoste ai lettori di schermo | `SSR-FONT-06` |
| SSR-FONT-07 | Nel file impacchettato ogni pulsante e l'aiuto sono SVG a pixel con `aria-label`, senza testo nel font del sistema; altezza 14 px | `SSR-FONT-07` |
| SSR-INPUT-11 | Nel file impacchettato: O apre la finestra COMANDI e mette in pausa, si rimappa, si salva (v2), l'aiuto cambia, i riservati sono rifiutati, Esc chiude e il gioco riparte | `SSR-INPUT-11` |
| SSR-2P-01 | Scelta dal titolo solo con `allow2P`; vite e punti separati; da soli nessun secondo giocatore | `SSR-2P-01` |
| SSR-2P-02 | Partenza speculare se lo schema è uguale, altrimenti la stessa del primo; seconda rana rivolta a sinistra | `SSR-2P-02` |
| SSR-2P-03 | Ciascuno muove, spara (una bolla per pressione) e usa lo scudo solo per sé | `SSR-2P-03` |
| SSR-2P-04 | Punti a chi li fa: catena, oggetto, bolla d'acqua toccata e nemici travolti dal suo fiotto | `SSR-2P-04` |
| SSR-2P-05 | Il nemico punta la rana in gioco più vicina, e l'altra se quella muore | `SSR-2P-05` |
| SSR-2P-06 | Fine partita solo con entrambi fuori; chi è fuori è fermo; record dal migliore dei due | `SSR-2P-06` |
| SSR-2P-07 | Rientro con BOLLA e una vita in prestito, solo se al compagno ne resta una oltre a quella in gioco | `SSR-2P-07` |
| SSR-2P-08 | Dalla porta si passa insieme | `SSR-2P-08` |
| SSR-2P-09 | Da soli il secondo ingresso non cambia nulla (partita bit-identica) | `SSR-2P-09` |
| SSR-2P-10 | Seconda rana e HUD 1UP/2UP in entrambe le grafiche; invito a rientrare solo se il prestito è possibile; chi è fuori non ha icone né luce | `SSR-2P-10` |
| SSR-2P-11 | Ognuno muore per conto suo e raccoglie per sé oggetti e power-up | `SSR-2P-11` |
| SSR-UI-01 | Comandi di gioco nella fila, audio/pausa fuori; colonne frazionarie, azioni a triangolo (SCUDO sopra), pulsanti larghi quanto la colonna, frecce della croce ≥ 30 px, nessuna larghezza fissa in vw | `SSR-UI-01` |
| SSR-SCH-06 | Almeno uno schema ha una camera raggiungibile solo con le bolle | `SSR-SCH-06` |
| SSR-REACH-04 | Il modello riconosce una camera senza uscita (livello campione difettoso) | `SSR-REACH-04` |
| SSR-SCH-01 | Diciotto schemi, nomi distinti, struttura valida, varchi del pavimento coperti dal soffitto | `SSR-SCH-01` |
| SSR-NIGHT-01 | Di giorno nessuna luce; di notte luce della rana costante anche dopo 5000 tick, e una luce per bolla | `SSR-NIGHT-01` |
| SSR-NIGHT-02 | La luce di una bolla decresce con l'età e si spegne a fine vita; con un nemico dentro segue il tempo alla fuga | `SSR-NIGHT-02` |
| SSR-NIGHT-03 | La partita è identica di giorno e di notte, disegnando nel frattempo | `SSR-NIGHT-03` |
| SSR-NIGHT-04 | Il backend Matrix stende il buio e apre esattamente un foro per luce | `SSR-NIGHT-04` |
| SSR-NIGHT-05 | Almeno tre schemi notturni in campagna, con il loro peso sulla difficoltà; nella casuale notte ogni cinque | `SSR-NIGHT-05` |
| SSR-NIGHT-07 | Di notte le celle viste restano rischiarate: cerchio attorno alla rana, che cresce spostandosi e resta; tolgono buio nella tela del buio; da morta la rana non rischiara; schema o partita nuova ripartono dal buio; di giorno niente | `SSR-NIGHT-07` |
| SSR-NIGHT-06 | Il tasto N (solo coi comandi attivi) accende e spegne la notte in tutte le stanze | `SSR-NIGHT-06` |
| SSR-ROOM-01 | Le porte aprono il muro per tre righe e solo lì; porta senza ritorno o verso una stanza inesistente rifiutata | `SSR-ROOM-01` |
| SSR-ROOM-02 | Dal davanzale spingendo si passa nella stanza accanto, arrivando alla porta opposta rivolti verso l'interno; durante il passaggio mondo e cronometro sono fermi; si torna dalla stessa porta | `SSR-ROOM-02` |
| SSR-ROOM-03 | Mostri e bolle non attraversano le porte | `SSR-ROOM-03` |
| SSR-ROOM-04 | La stanza lasciata è ritrovata identica dopo 400 tick altrove | `SSR-ROOM-04` |
| SSR-ROOM-05 | Cronometro unico (SBRIGATI scatta in un'altra stanza); completamento solo con tutte le stanze vuote | `SSR-ROOM-05` |
| SSR-ROOM-06 | Ogni stanza di ogni schema multi-stanza, palestra compresa: nessuna trappola e davanzali raggiungibili | `SSR-ROOM-06` |
| SSR-ROOM-07 | Morendo in una stanza si riparte in quella stanza | `SSR-ROOM-07` |
| SSR-GYM-01 | Palestra solo coi comandi attivi, fuori campagna, senza completamento, SBRIGATI né tempesta | `SSR-GYM-01` |
| SSR-GYM-02 | Scala delle altezze: dal pavimento si sale fino a 5 righe, a 6 no (fisica reale) | `SSR-GYM-02` |
| SSR-POP-01 | Il Chicco esce dalla bolla prima di qualunque altro nemico | `SSR-POP-01` |
| SSR-POP-02 | Sfuggendo si raddoppia: due Chicchi arrabbiati, versi opposti, suono dedicato | `SSR-POP-02` |
| SSR-POP-03 | Scoppiato in tempo muore normalmente, senza raddoppio | `SSR-POP-03` |
| SSR-POP-04 | Al tetto di nemici a schermo il raddoppio non avviene | `SSR-POP-04` |
| SSR-MAIS-02 | Nessun varco nel pavimento sotto la vasca; il fondo della vasca è un ripiano e ci si sale da sotto, come nel genere | `SSR-MAIS-02` |
| SSR-MAIS-01 | Lettere conformi al font, pioli, vasca con ≥6 Chicchi fra pareti di blocchi, nessuna trappola | `SSR-MAIS-01` |
| SSR-GFX-01 | Tabelle esaustive: ASCII art 2×2 per ogni nemico, un glifo per ogni oggetto e power-up; nemici distinguibili | `SSR-GFX-01` |
| SSR-GFX-02 | Il backend Matrix disegna ogni tipo di entità e non modifica lo stato | `SSR-GFX-02` |
| SSR-GFX-03 | Disegno deterministico: stesso stato, stesse chiamate; pioggia funzione pura; niente `Math.random` nel codice | `SSR-GFX-03` |
| SSR-GFX-04 | Stessi schemi e stesso gioco: 900 tick con gli stessi input danno lo stesso stato con o senza il backend Matrix | `SSR-GFX-04` |
| SSR-GFX-05 | Nel file impacchettato T e il pulsante cambiano grafica senza fermare il gioco; `#matrix` parte già così | `SSR-GFX-05` |
| SSR-STA-01 | Ogni pixel di corpo dello sprite dello Spettro è un blocco della Statua; nessuna camera, nessuna trappola | `SSR-STA-01` |
| SSR-BLK-05 | Il modello nega un salto entro portata se un muro di blocchi è nel mezzo, e lo ammette togliendo il muro | `SSR-BLK-05` |
| SSR-WAT-06 | Nella Piramide l'acqua arriva solo dopo l'attesa dichiarata, entra da un'apertura del solo soffitto e scende | `SSR-WAT-06` |
| SSR-PIR-01 | Gradoni via via più larghi e centrati, blocchi a entrambe le estremità, giocatore in basso a sinistra, mostri su entrambi i lati | `SSR-PIR-01` |
| SSR-BLK-01 | Ogni ripiano del primo schema ha due blocchi, uno per estremo, alti due tasselli | `SSR-BLK-01` |
| SSR-BLK-02 | Un camminatore rimbalza fra i blocchi e non lascia mai il proprio ripiano (900 tick) | `SSR-BLK-02` |
| SSR-BLK-03 | Il blocco ferma il giocatore di lato; saltandoci sopra lo si scavalca | `SSR-BLK-03` |
| SSR-BLK-04 | Il blocco si attraversa dal basso come ogni tassello (era l'opposto fino alla v1.14) | `SSR-BLK-04` |
| SSR-BLK-06 | Modello e fisica concordano: si sale attraverso un ripiano di blocchi e ci si posa sopra | `SSR-BLK-06` |
| SSR-ONE-02 | Pile di `#` e di `B` alte 2 e 3: in discesa ci si posa in cima se c'è spazio, non ci si posa se resta una riga sola, né con mezza sagoma dentro un blocco accanto | `SSR-ONE-02` |
| SSR-ONE-03 | Sotto una sporgenza a due righe chi è appoggiato resta sul pavimento e si ferma al bordo; saltando la supera | `SSR-ONE-03` |
| SSR-ONE-05 | In nessuno dei 38 schemi chi sta in piedi è dentro un tassello (camminando e saltando da ogni superficie); in Zigzag ci si ferma sotto il gradino di sopra e ci si sale saltando | `SSR-ONE-05` |
| SSR-ONE-06 | Una colonna di ripiani ferma chi cammina, ma in aria si attraversa di lato | `SSR-ONE-06` |
| SSR-BONUS-01 | In tutti gli schemi della campagna e dei livelli base il punto bonus esiste, non è la partenza, sta ad almeno 8 tasselli (o il massimo possibile), è d'appoggio e raggiungibile, e non cambia rileggendo lo schema; in partita compare al più un power-up per livello; a parità di schema il punto non dipende dal seme, il tipo sì | `SSR-BONUS-01`, `SSR-PWR-02`, `SSR-PWR-09` |
| SSR-SCORE-10 | 10 punti per una bolla rotta e per un rimbalzo; niente per una bolla che scade; con un mostro, 10 in più del valore di catena | `SSR-SCORE-10`, `SSR-BUB-03`, `SSR-BUB-04`, `SSR-2P-04` |
| SSR-CHIOC-01 | Chiocciola nell'atto del prato; tutto raggiungibile e nessuna camera; pareti del guscio di blocchi e anello superiore di ripiani; la Molla del giro più basso non esce dal guscio in 20 s | `SSR-CHIOC-01` |
| SSR-ONE-01 | Ci si posa solo sulle superfici: salendo dentro una massa di `#` o di `B` alta quattro righe non ci si ferma negli strati interni | `SSR-ONE-01` |
| SSR-WAT-01 | La bolla d'acqua compare a cadenza, entra da un varco del pavimento, sale e se non viene rotta esce dall'alto | `SSR-WAT-01` |
| SSR-WAT-02 | Al contatto si rompe in WATER_DROPS gocce che scorrono e cadono dai bordi | `SSR-WAT-02` |
| SSR-WAT-03 | Il fiotto travolge i nemici, che lasciano un diamante, con punti | `SSR-WAT-03` |
| SSR-WAT-04 | Trascina il giocatore; saltando si guadagna respiro e la corrente non fa presa | `SSR-WAT-04` |
| SSR-WAT-05 | Le gocce svaniscono da sole e non sopravvivono al cambio livello | `SSR-WAT-05` |
| SSR-RAMP-01 | La velocità cresce a scaglioni fino al tetto; a parità di stato d'ira un nemico percorre più strada a livello avanzato | `SSR-RAMP-01` |
| SSR-CAMP-01 | La campagna contiene tutti i livelli iniziali e tutti gli schemi (cava e castello compresi), senza doppioni | `SSR-CAMP-01` |
| SSR-CAMP-02 | Ordinata per difficoltà crescente; l'ultimo vale più del doppio del primo | `SSR-CAMP-02` |
| SSR-CAMP-03 | La metrica cresce con nemici più pericolosi e con meno posizioni disponibili | `SSR-CAMP-03` |
| SSR-SETTLE-01 | Nei primi due schemi i nemici entrano dall'alto, si posano e restano inerti un secondo contato dall'arrivo | `SSR-SETTLE-01` |
| SSR-SETTLE-03 | Dal terzo schema chi cammina parte appena posato, chi vola dopo mezzo secondo | `SSR-SETTLE-03` |
| SSR-SETTLE-02 | Durante la fase non feriscono, ma si possono già catturare | `SSR-SETTLE-02` |
| SSR-SCH-02 | Spawn liberi e appoggiati, nemici distanziati dal giocatore | `SSR-SCH-02` |
| SSR-SCH-03 | Nessuna trappola, camere sotto un quarto delle posizioni, spawn fuori dalle camere | `SSR-SCH-03` |
| SSR-SCH-04 | La modalità SCHEMI li gioca in fila e finisce in vittoria | `SSR-SCH-04` |
| SSR-SCH-05 | In ogni schema i nemici si muovono e restano nel campo | `SSR-SCH-05` |
| SSR-SEL-01 | Il selettore si apre solo con i comandi attivi, sulla parte e sullo schema in corso | `SSR-SEL-01` |
| SSR-SEL-02 | Col selettore aperto la simulazione resta ferma | `SSR-SEL-02` |
| SSR-SEL-03 | Prima la parte, poi lo schema; ← → in tondo; BOLLA conferma; la prima voce torna alle parti; la scelta marca la partita | `SSR-SEL-03` |
| SSR-SEL-04 | SALTO e SCUDO saltano di quattro voci | `SSR-SEL-04` |
| SSR-SEL-05 | Etichette di parti (col numero di schemi), schemi e casuale; la palestra è l'ultima parte e ne carica gli schemi | `SSR-SEL-05` |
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
| SSR-SCH-01 | 26 schemi in `schemi.ts` con nomi distinti; righe solo di `#`, `.`, `:`, `B`, `|`, `,` | `SSR-SCH-01` |
| SSR-CAMP-02 | Campagna ordinata per atto e, dentro l'atto, per difficoltà; i primi 16 sono 6+5+5 | `SSR-CAMP-02` |
| SSR-CUBO-01 | In Omaggio il Quadrotto entra cadendo dal soffitto, si posa sul ripiano più alto, è catturabile anche cadendo | `SSR-CUBO-01` |
| SSR-CUBO-02 | Gira tutto lo schema: scende fino al pavimento e risale saltando | `SSR-CUBO-02` |
| SSR-CUBO-03 | Fra i bordini va e viene, poi a caso li scavalca | `SSR-CUBO-03` |
| SSR-CUBO-04 | Non salta mai di sua iniziativa scendendo | `SSR-CUBO-04` |
| SSR-CUBO-05 | Arrabbiato scavalca e risale più spesso; pericolosità minima | `SSR-CUBO-05` |
| SSR-SCROLL-01 | Allo scadere di CLEAR parte lo scorrimento col vecchio schema e le posizioni delle rane; durante lo scorrimento presentazione e nemici sono fermi; avanzamento morbido 0→1; nel disegno il vecchio schema sale e il nuovo arriva da sotto, attaccati; i salti di livello di sviluppo non scorrono; dopo l'ultimo schema niente scorrimento | `SSR-SCROLL-01`, `SSR-GAME-01`, `SSR-SCH-04` |
| SSR-ACQUA-01 | Nell'acqua la rana salta più basso, entro JUMP_ROWS_ACQUA; portata del salto dall'acqua più corta | `SSR-ACQUA-01` |
| SSR-ACQUA-02 | Nell'acqua i mostri di terra vanno a metà velocità, il Guizzo a velocità piena | `SSR-ACQUA-02` |
| SSR-ACQUA-03 | Si imbolla solo con bolla e mostro fuori dall'acqua; la bolla nell'acqua resta a galla sul pelo | `SSR-ACQUA-03` |
| SSR-ACQUA-04 | Pelo fuori quota rifiutato; l'acqua pesa nella difficoltà; il modello di raggiungibilità usa il salto ridotto | `SSR-ACQUA-04` |
| SSR-GUIZZO-01 | Il Guizzo nuota senza entrare nei tasselli, guizza fuori e ricade | `SSR-GUIZZO-01` |
| SSR-GUIZZO-02 | Nell'acqua non si cattura; fuori, mentre guizza, sì | `SSR-GUIZZO-02` |
| SSR-PIPI-01 | Pipistrello piatto e lento per T.PIPI_CALMO, poi diagonale verso la rana; mai dentro un tassello | `SSR-PIPI-01` |
| SSR-VOLO-01 | Nel Fiore e nel Pozzo lo Svolazzo non entra mai in ripiani o blocchi e si muove | `SSR-VOLO-01` |
| SSR-RACCOLTO-01 | Regola delle decine e centinaia; ogni quinto schema | `SSR-RACCOLTO-01` |
| SSR-RACCOLTO-02 | Con la regola attiva le bolle diventano pannocchie, più tempo e due scritte; senza, restano bolle | `SSR-RACCOLTO-02` |
| SSR-PARTI-01 | Parti della discesa, ordine con gli schemi da assegnare prima del palazzo, Portone e Mais nel palazzo | `SSR-PARTI-01` |
| SSR-PRATO-01 | Mostri del prato; la Molla debutta nella Torre; niente Scala doppia in campagna | `SSR-PRATO-01` |
| SSR-FIORE-01 | Petali a cinque o più altezze, stelo di blocchi, due api e molti Quadrotti, tutto raggiungibile; veste d'ape | `SSR-FIORE-01` |
| SSR-RIVA2-01 | Primo tuffo ultimo del prato, chiuso, partenza in alto, ninfee sul pelo, due Guizzi nell'acqua, nessuna trappola | `SSR-RIVA2-01` |
| SSR-GYM-03 | La Scala doppia è nella palestra, si apre e si ricarica | `SSR-GYM-03` |
| SSR-MAIS-01 | Mais nel palazzo, con due pipistrelli | `SSR-MAIS-01` |
| SSR-ONE-07 | In Zigzag, saltando da ogni gradino in ogni direzione, chi scende con un piede su un gradino ci si posa (nessun passaggio in mezzo); scostamento ≤ 12 px | `SSR-ONE-07` |
| SSR-WRAP-01 | Uscendo dal fondo esattamente al bordo, in tre schemi e su ogni colonna col soffitto chiuso, nessun corpo resta posato sopra il soffitto | `SSR-WRAP-01` |
| SSR-SERIE-01 | La serie cresce schema per schema, si annuncia dal secondo con premio crescente fino a SERIE_MAX; nessuna vita dalla serie; scritte ferme e più durature | `SSR-SERIE-01` |
| SSR-SERIE-02 | La serie dà solo punti (5.000 alla quinta, nessuna vita); morendo si azzera e lo schema non la fa crescere; nello schema dopo riparte | `SSR-SERIE-02` |
| SSR-LAMPO-01 | Bonus lampo alle due soglie e niente dopo; in due a entrambi | `SSR-LAMPO-01` |
| SSR-MOSTRI-01 | Conteggio per giocatore, soglia di 25 con scritta e power-up; sotto soglia niente; bolle vuote escluse | `SSR-MOSTRI-01` |
| SSR-MOSTRI-02 | A 100 il power-up è il bastone; conti separati in due | `SSR-MOSTRI-02` |
| SSR-BASTONE-01 | Col bastone, a fine schema 8 torte su posti raggiungibili in colonne diverse, scaglionate, più tempo; prima di spuntare non cadono né si raccolgono; vale uno schema | `SSR-BASTONE-01` |
| SSR-BASTONE-02 | Nello schema con più camere fuori dai salti, con 12 semi, torte sempre in colonne diverse e mai nelle camere | `SSR-BASTONE-02` |
| SSR-SPINTA-01 | La bolla del compagno davanti spinge e fa piangere, senza girare chi è spinto; durante la spinta i tasti di lato non contano | `SSR-SPINTA-01` |
| SSR-SPINTA-02 | Alle spalle la bolla scoppia (10 punti a chi la prende); da soli la bolla non ha padrone; la bolla col mostro e la propria bolla non agiscono | `SSR-SPINTA-02` |
| SSR-CAVA-01 | Sei schemi dell'atto 4, tema 10, subito dopo l'acqua, la Tana buia in fondo, pipistrelli nelle Radici e nelle Stalattiti | `SSR-CAVA-01` |
| SSR-CAVA-02 | Ogni schema della cava ben formato, aperto, senza trappole, partenze libere, appoggiate, distanti e raggiungibili, con punto bonus | `SSR-CAVA-02` |
| SSR-BASTONE-03 | Col bastone, nel quinto schema: ogni bolla rimasta diventa una torta dov'è, visibile subito, niente pannocchie, scritta "5 BOLLE IN TORTE"; senza bastone resta il raccolto | `SSR-BASTONE-03` |
| SSR-FRIABILE-01 | Tre bolle orizzontali crepano e fanno franare il tassello toccato, gli altri restano; crepe azzerate cambiando schema | `SSR-FRIABILE-01` |
| SSR-FRIABILE-02 | Bolla vuota che sale colpisce la roccia di sopra; quella col mostro si ferma sotto senza crepare | `SSR-FRIABILE-02` |
| SSR-FRIABILE-03 | La roccia ferma la testa (un ripiano no) e il passo; il modello non salta attraverso; le stanzette della Miniera chiuse | `SSR-FRIABILE-03` |
| SSR-FRIABILE-04 | Roccia chiara crepata, crepe in più col secondo colpo; righe delle raffiche solo durante la raffica | `SSR-FRIABILE-04` |
| SSR-PELOSETTO-01 | Due bolle: colpi 1 e 2, arretra, nessuna cattura; terza: imbollato, bolla leggera che sale di 40 per tick | `SSR-PELOSETTO-01` |
| SSR-VENTO-01 | Raffiche dopo VENTO_PRIMA, durata e ciclo; bolla portata dal soffitto al pavimento, suono, rana ferma; altri schemi senza vento | `SSR-VENTO-01` |
| SSR-VENTO-02 | Nella grotta le bolle non entrano mai nella roccia: soffitto chiuso, punta della stalattite, fra le raffiche, verso il centro, nella spinta fra due bolle; ferme sotto la punta scivolano di lato e salgono | `SSR-VENTO-02` |
| SSR-CAVA-03 | Imbocco: fondo del pozzo chiuso; da ogni punto delle camere alte la rana scende camminando | `SSR-CAVA-03` |
| SSR-P2-01 | Con 'Q' la seconda rana nasce lì (Miniera, Imbocco), senza vale lo specchio (Celle); due 'Q' rifiutati | `SSR-P2-01` |
| SSR-VITE-01 | Soglie 50.000, 150.000, 300.000, 450.000; vita con scritta e suono passando la soglia con un mostro o un premio di fine schema; per giocatore; non oltre MAX_LIVES; non nella palestra; un premio, una vita | `SSR-VITE-01` |
| SSR-GHIACCIO-01 | A Natale nello schema 2: accelerazione di 2, scivolata con attrito 1 (distanza esatta), stop contro il muro, girarsi subito, scritta SI SCIVOLA! | `SSR-GHIACCIO-01` |
| SSR-GHIACCIO-02 | Niente ghiaccio fuori dal Natale, negli altri schemi, in aria e nei livelli casuali | `SSR-GHIACCIO-02` |
| SSR-GHIACCIO-03 | Nello schema ghiacciato lastra azzurra sui ripiani invece della neve; negli altri la neve | `SSR-GHIACCIO-03` |
| SSR-NATALE-01 | Tema acceso dall'8 dicembre al 6 gennaio compresi, spento il 7 dicembre, il 7 gennaio, a luglio e l'8 novembre | `SSR-NATALE-01` |
| SSR-NATALE-02 | natale=1 / natale=0 in query o hash forzano il tema; parametri simili non contano | `SSR-NATALE-02` |
| SSR-NATALE-03 | Neve solo sui tasselli con l'aria sopra (anche fra pareti di roccia impilate), tutti; fiocchi deterministici, nel riquadro, che scendono; lucine a gruppi | `SSR-NATALE-03` |
| SSR-NATALE-04 | Col tema: auguri simmetrici ai lati della rana senza sovrapposizioni, cappello, filo e lucine, neve in partita, niente neve sott'acqua; senza tema nulla di tutto ciò; la partita è identica col tema acceso | `SSR-NATALE-04` |
| SSR-CUBO-07 | Su 60 semi, in 1,5 s il Quadrotto si volta verso la rana sullo stesso ripiano fra il 15% e il 60% delle volte (prima: mai); con la rana in alto sceglie di risalire almeno nel 15% | `SSR-CUBO-07` |
| SSR-CUBO-06 | Al bordo aperto di solito si gira, a volte cade | `SSR-CUBO-06` |
| SSR-ERBA-01 | Primi cinque schemi a tema erba; fili solo sulle superfici calpestabili | `SSR-ERBA-01` |
| SSR-ERBA-02 | I fili ondeggiano col tempo e si piegano lontano da chi passa | `SSR-ERBA-02` |
| SSR-ERBA-03 | Erba disegnata solo nei temi d'erba; la simulazione non cambia | `SSR-ERBA-03` |
| SSR-RIVA-01 | Il secondo atto comincia dalla riva, poi lo stagno; zero acqua nel primo, doppia dal secondo | `SSR-RIVA-01` |
| SSR-RIVA-02 | Nella riva le fasce vanno dall'erba alla pietra bagnata | `SSR-RIVA-02` |
| SSR-RIVA-03 | Le gocce si staccano dal bordo inferiore, cadono e schizzano sul primo appoggio | `SSR-RIVA-03` |
| SSR-RIVA-04 | Nei temi d'acqua cambia la veste, non il comportamento | `SSR-RIVA-04` |
| SSR-RIVA-05 | Atto 2 senza Gommolo né Spettro; Spruzzo all'ultimo schema | `SSR-RIVA-05` |
| SSR-RIVA-06 | Nelle vasche di Torri di sapone i pesciolini restano chiusi, ma escono con la rana più in alto | `SSR-RIVA-06` |
| SSR-RIVA-07 | Salto grande del Saltarello solo con la rana quasi sopra, e non sempre | `SSR-RIVA-07` |
| SSR-SCOGLI-01 | Atto 3 sott'acqua: Scogliera, Arco di corallo, Faraglioni, Secche, Imbuto; debutti di Gommolo e Chicco; niente Spettro | `SSR-SCOGLI-01` |
| SSR-SCOGLI-02 | Sott'acqua alghe rade e bollicine (non nei temi asciutti); grotta e tenda disegnate solo dove ci sono; solo grafica | `SSR-SCOGLI-02` |
| SSR-TENDA-01 | `|` e `,` sono aria per rana e bolle, blocchi per i mostri; griglia invariata dove non ci sono | `SSR-TENDA-01` |
| SSR-TENDA-02 | Imbuto: 8 semi × 40 s nessun mostro nel rifugio; nessun mostro spinto ci entra; la rana esce, rientra e spara attraverso la tenda | `SSR-TENDA-02` |
| SSR-INPUT-01 | Predefiniti come dati, identici alle tabelle della SPEC; nessun modificatore né tastierino; classico e mancino attivi insieme | `SSR-INPUT-01` |
| SSR-INPUT-02 | Assegnazione: libero ⇒ assegnato; stessa azione ⇒ scambio di posto; usato nel gruppo ⇒ conflitto con scambio (o nessuno scambio se un'azione resterebbe muta); riservati e posti inesistenti rifiutati; il primo tasto non si toglie | `SSR-INPUT-02` |
| SSR-INPUT-03 | Salvataggio versionato di tasti, schemi attivi, pad e touch; versione diversa o JSON rotto ⇒ predefiniti; parte non valida ⇒ solo quella predefinita; touch nei limiti | `SSR-INPUT-03` |
| SSR-INPUT-04 | Nomi dei tasti dal layout reale se il font li scrive (il "-" italiano), nomi dei pulsanti e dei pad scrivibili; aiuto con gli schemi attivi | `SSR-INPUT-04` |
| SSR-INPUT-05 | Classico e mancino insieme; schema spento ignorato; in due ognuno il suo; `preventDefault` sui tasti di gioco, non sugli altri; tocco breve visto una volta; blur e scheda nascosta azzerano e mettono in pausa; finestra aperta ⇒ tastiera sospesa; sinistra+destra ⇒ ferma | `SSR-INPUT-05` |
| SSR-INPUT-06 | Preset e ripristini per giocatore e globali | `SSR-INPUT-06` |
| SSR-INPUT-07 | Pad: croce, levetta e zona morta, pulsanti; ordine di connessione; da soli tutti i pad, in due uno per giocatore, tastiera + un pad; Start una volta per pressione; rimappatura con conflitti | `SSR-INPUT-07` |
| SSR-INPUT-08 | Touch: trasformazioni, specchio, trascinamento nei limiti, modalità SPOSTA che sospende il gioco dei pulsanti | `SSR-INPUT-08` |
| SSR-INPUT-09 | Finestra: schede, conflitto mostrato e risolto, modificatore rifiutato, preset e ripristino con conferma, pad rimappato senza contare il pulsante già premuto, area di prova accesa per giocatore, specchio | `SSR-INPUT-09` |
| SSR-INPUT-10 | Conferma d'uscita solo a partita in corso; verificata anche sulla pagina impacchettata (SSR-DEV-10) | `SSR-INPUT-10` |
| SSR-TITOLO-01 | Contorno pieno nel titolo; velo dell'attesa più leggero di quello del menu; il logo è disegnato col contorno; in gioco il contorno non resta attivo | `SSR-TITOLO-01` |
| SSR-TITOLO-02 | Firma ER nell'angolo in basso a destra; attesa con solo logo e invito (tastiera o telefono, lampeggiante); menu con le sue voci e una riga d'aiuto, con e senza tastiera per due; opzioni con gioco, INDIETRO e descrizione; riga dei comandi nascosta | `SSR-TITOLO-02` |
| SSR-TITOLO-04 | ABOUT nelle opzioni: prima pagina con omaggio, Bubble Bobble, infanzia, rivisitazione e Claude; seconda con architettura, engine, due rendering e verifica, titoletti in giallo; righe nel font e nello schermo, scritte che non si toccano, velo scuro; ogni pagina resta finché non si preme un tasto, poi la seconda e infine le opzioni sulla voce ABOUT; anche a caratteri | `SSR-TITOLO-04` |
| SSR-TITOLO-03 | Cursore in tondo con SU, GIU', sinistra e destra, anche nelle opzioni, dove le frecce non cambiano il gioco e BOLLA sulla voce GIOCO lo cambia; da fermi per MENU_ATTESA si torna all'attesa, un tasto azzera l'attesa | `SSR-TITOLO-03` |
| SSR-DEMO-01 | Demo creata dal titolo su uno schema della campagna non buio, in gioco, con tutte le vite; a ogni giro schemi diversi, mai bui; avanza col titolo; prende il tema di Natale | `SSR-DEMO-01` |
| SSR-DEMO-02 | Demo senza suoni e senza toccare punti, record, schema e mostri della partita vera; la partita la spegne; dalla fine partita si torna all'attesa con una demo nuova | `SSR-DEMO-02` |
| SSR-DEMO-03 | Dopo fine schema, vite perse o DEMO_DURATA, la demo resta DEMO_FINE tick e poi cambia; finché si gioca resta la stessa | `SSR-DEMO-03` |
| SSR-DEMO-04 | La rana della demo cattura e scoppia davvero, si muove, non usa lo scudo né due direzioni insieme; va verso la bolla piena vicina; contro un muro cambia verso | `SSR-DEMO-04` |
| SSR-DEMO-05 | Sul titolo lo schermo, a pixel e a caratteri, disegna la demo; velo dell'attesa e del menu | `SSR-DEMO-05` |
| SR-ARC-01 | Confine di modulo `game/` | `SR-ARC-01` |
| SSR-SPR-01 | Sprite 16×16, colori solo da palette | `SSR-SPR-01` |
| SSR-BOLLE-MURI-01 | Bolla vuota ferma sotto un ripiano largo, scivola fino al varco e sale fino al soffitto senza mai entrare nei tasselli; bolla piena ferma sotto un ripiano pieno | `SSR-BOLLE-MURI-01` |
| SSR-BOLLE-MURI-02 | Bolla sparata ferma davanti a una colonna di blocchi; bolla nata dentro un ripiano che ne esce; deriva sotto il soffitto che non entra nei blocchi | `SSR-BOLLE-MURI-02` |
| SSR-SPIRITO-01 | Mostro in volo dal lato opposto a chi scoppia (a destra e a sinistra), non raccoglibile in volo, lontano più di sei tasselli sopra il palo di uno scaffale, fermo all'atterraggio; rimbalzo sul muro; disegno con alone e tre sagome girate, senza volo nessuna rotazione; anche a caratteri | `SSR-SPIRITO-01` |
| SSR-SPINE-01 | *Ritirato in v1.40 con gli aculei.* | — |
| SSR-RANA-ANIM-01 | Quattro tempi del passo in cui cambiano solo le zampe, corpo fermo in altezza anche a tick diversi; respiro da ferma; gola non prima di GOLA_DOPO, poi a cicli, piena nel mezzo; palpebre per PALPEBRE tick ogni BATTITO, sfasate; nessuna posa in aria e da morta | `SSR-RANA-ANIM-01` |
| SSR-RANA-ANIM-02 | Zampe disegnate a terra e corpo spostato del respiro; camminando corpo all'altezza delle zampe; palpebre del colore della rana sul bianco degli occhi; pancia gonfia solo dopo GOLA_DOPO tick da ferma, conto che riparte dopo un passo; respiro anche a caratteri | `SSR-RANA-ANIM-02` |
| SSR-MUSICA-01 | Sei jingle con la lunghezza al campione e la normalizzazione dei WAV, volume medio entro l'1% (5% il Fulmine, col tuono casuale), deterministici; impronta della parte musicale senza rumori; inizio schema uguale al WAV campione per campione | `SSR-MUSICA-01` |
| SSR-MUSICA-02 | Tabella eventi→jingle; `partita` all'inizio partita (non più `start`), `schema` dopo uno schema completato e al giro nuovo, `tempesta` al primo arrivo e non quando ricompare | `SSR-MUSICA-02` |
| SSR-MUSICA-03 | Il motore audio genera il buffer una volta, suona il jingle una volta sola (non in loop), i suoni brevi restano oscillatori; spegnere l'audio ferma i jingle e non ne fa partire altri | `SSR-MUSICA-03` |
| SSR-GUARDIANO-01 | Il Portone apre il palazzo; Guardiano a vita piena (12), grande il doppio, in alto; di guardia due Quadrotti e un pipistrello, nessun Pelosetto; finché c'è lui lo schema non finisce e la tempesta non arriva; non c'è negli altri schemi; schema tutto raggiungibile | `SSR-GUARDIANO-01` |
| SSR-GUARDIANO-02 | Fluttua di GUARDIANO_V a tick alla stessa altezza, fra WALL_L + TILE e WALL_R − ENT − TILE | `SSR-GUARDIANO-02` |
| SSR-GUARDIANO-03 | Si gira verso la rana, poi resta girato per GUARDIANO_GIRATA tick anche se la rana gli passa dietro | `SSR-GUARDIANO-03` |
| SSR-GUARDIANO-04 | Sguardo: spegne la bolla davanti e quella addosso; non quella lontana, quella dietro, la bolla fulmine e la bolla piena | `SSR-GUARDIANO-04` |
| SSR-GUARDIANO-05 | Saetta di fronte: si spegne, nessun danno; di spalle: un colpo, 1000 punti, lampo | `SSR-GUARDIANO-05` |
| SSR-GUARDIANO-06 | Dodici colpi, poi imbollato: fermo, non uccide; la rana che lo tocca lo scoppia, premio, mostri in volo, luci tolte, lo schema finisce | `SSR-GUARDIANO-06` |
| SSR-GUARDIANO-07 | Imbollato e non scoppiato: dopo GUARDIANO_FUGA tick esce con un terzo della vita | `SSR-GUARDIANO-07` |
| SSR-GUARDIANO-08 | Palla di luce ogni GUARDIANO_SPARO tick verso la rana, velocità LUCE_V, al più LUCI_MAX; la bolla del secondo giocatore la spegne e dà 100 punti a lui; sulla rana la uccide | `SSR-GUARDIANO-08` |
| SSR-GUARDIANO-09 | Mostri ogni GUARDIANO_NASCITA tick, Quadrotti e pipistrelli, mai oltre 5 | `SSR-GUARDIANO-09` |
| SSR-GUARDIANO-10 | Bolle fulmine dal fondo, la prima subito e poi ogni FULMINE_OGNI tick, al più FULMINI_MAX; scoppiata dal secondo giocatore girato a sinistra, saetta verso sinistra sua; la saetta sconfigge un mostro, punti e volo | `SSR-GUARDIANO-10` |
| SSR-GUARDIANO-11 | Toccarlo libero uccide la rana | `SSR-GUARDIANO-11` |
| SSR-GUARDIANO-12 | In due si gira verso la rana più vicina; la saetta del secondo dà i punti al secondo | `SSR-GUARDIANO-12` |
| SSR-GUARDIANO-13 | Disegno: più rosso coi colpi, cresta sul dorso secondo il verso, lampo bianco; barra con un segmento acceso per colpo che resta, anche a caratteri | `SSR-GUARDIANO-13` |
| SSR-GUARDIANO-14 | Portone sullo sfondo solo nello schema del Guardiano, ad arco | `SSR-GUARDIANO-14` |
| SSR-AUD-01 | Ogni `SfxName` ha una definizione valida (`Record` esaustivo) | `SSR-AUD-01` |
| SSR-PKG-01 | Base64 reversibile con UTF-8 | `SSR-PKG-01` |
| SSR-PKG-02 | Payload `type="text/plain"`, nessun `src`/`href`/URL esterno, sostituzione sicura di `$&` | `SSR-PKG-02` |
| SSR-PKG-03 | Smoke jsdom sul file impacchettato: avvio, loop attivo, tastiera | `SSR-PKG-03` |

Non coperti da test automatici (verifica manuale, **non ancora eseguita su dispositivo**): SR-IN (touch reale), audio, due giocatori su una tastiera fisica (tasti premuti insieme: il ghosting dei predefiniti si controlla con l'area PROVA su hardware vero), gamepad reali (Xbox, PlayStation, generici), trascinamento dei pulsanti touch su telefono, il gusto degli schemi dei tre atti. Gli schemi degli atti sono stati controllati a vista con fermi immagine e anteprime animate simulate, e col modello di raggiungibilità (nessuna trappola, nessuna sacca) — per Imbuto anche con 40 partite da un minuto, mostri arrabbiati compresi, senza mai un mostro nel rifugio. La resa del font, dell'HUD, della finestra TASTI e della partita in due è stata controllata a vista su Chrome (headless) e su canvas di Node. Il Guardiano (v1.41) è stato controllato a vista in fermi immagine a pixel e a caratteri (vita piena, quasi finito, imbollato); la sua difficoltà va provata giocando (RISK-120).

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
| RISK-45 | Il modello di raggiungibilità ignora i blocchi nelle traiettorie di salto | SR-BLOCK, SR-REACH | 3 | 2 | 4 | 24 | Chiuso in v1.12: il salto viene scartato se il corridoio fra partenza e arrivo contiene un blocco. Stima prudente, che può negare qualche arco che aggira il blocco; verificato da SSR-BLK-05 con controprova senza muro | 3·1·1 = 3 |
| RISK-66 | Scritte a pixel più larghe dei font di sistema: testi che escono dallo schermo o si sovrappongono | SR-FONT | 2 | 5 | 2 | 20 | Testi accorciati; SSR-FONT-04 misura ogni scritta di ogni schermata contro bordi e vicine (ha trovato l'elenco livelli sopra la propria didascalia e il menu che si sovrapponeva) | 2·1·1 = 2 |
| RISK-67 | Sul Mac Ctrl+frecce cambia scrivania durante il gioco | SR-KEYS | 3 | 4 | 2 | 24 | Predefiniti del Mac senza Ctrl per la bolla (X e Option); SSR-KEYS-01, dalla v1.21 SSR-INPUT-01 (modificatori riservati) e SSR-INPUT-03 (la v1 con Ctrl non si migra) | 3·1·1 = 3 |
| RISK-68 | Due giocatori sulla stessa tastiera: alcune combinazioni di tasti premuti insieme non arrivano (limite fisico di molte tastiere) | SR-2P | 3 | 3 | 4 | 36 | Le due metà usano zone lontane della tastiera; i tasti si possono rimappare | **aperto**: da provare su tastiere reali |
| RISK-69 | Rimappatura che lascia un'azione senza tasto o lo stesso tasto a due azioni | SR-KEYS | 3 | 3 | 2 | 18 | `bind` scambia o rifiuta, `problems` valida anche ciò che si rilegge dal browser; SSR-KEYS-02/03, dalla v1.21 SSR-INPUT-02 e SSR-INPUT-03 | 3·1·1 = 3 |
| RISK-70 | In due, una rana resta in una stanza congelata | SR-2P | 4 | 3 | 2 | 24 | Dalla porta si passa insieme; SSR-2P-08 | 4·1·1 = 4 |
| RISK-71 | Rientri infiniti che tolgono senso alle vite | SR-2P | 2 | 3 | 2 | 12 | Il rientro costa una vita al compagno e richiede che gliene resti una; SSR-2P-07 | 2·1·1 = 2 |
| RISK-72 | Le icone di servizio sovrapposte al canvas coprono l'HUD del 2UP | SR-UI | 2 | 5 | 2 | 20 | Trovato a vista: icone spostate in una fila sopra lo schermo | 2·1·2 = 4 |
| RISK-73 | Tocco più breve di un tick perso (premuto e rilasciato fra due campionamenti) | SR-IN | 2 | 3 | 3 | 18 | Trovato provando la pagina in Chrome: le pressioni restano agganciate fino al campionamento successivo; SSR-KEYS-05, dalla v1.21 SSR-INPUT-05 | 2·1·1 = 2 |
| RISK-74 | Nomi dei tasti sbagliati su tastiere non QWERTY | SR-KEYS | 1 | 3 | 3 | 9 | Etichetta reale da `navigator.keyboard.getLayoutMap` dove esiste (Chrome, Edge) | aperto su Firefox e Safari: nomi da tastiera americana |
| RISK-75 | Durante lo sviluppo, l'assegnazione dei tasti non aveva effetto (lista modificata dopo essere stata sostituita dal filtro) | SR-KEYS | 3 | 3 | 2 | 18 | Trovato provando la finestra in Chrome; SSR-KEYS-02 verificava il risultato di ogni assegnazione, dalla v1.21 SSR-INPUT-02 e SSR-INPUT-09 | 3·1·1 = 3 |
| RISK-59 | Atterraggio con mezzo corpo dentro un blocco: lo spazio era controllato solo sulla colonna del piede d'appoggio | SR-ONEWAY | 3 | 3 | 4 | 36 | Spazio controllato su tutte le colonne del corpo; il primo test scritto per questo caso passava per il motivo sbagliato (l'entità si posava sull'ostacolo prima di arrivare alla pila) ed è stato riscritto sullo scenario reale del salto da sotto | 3·1·1 = 3 |
| RISK-64 | Notte troppo buia su schermi poco luminosi o al sole | SR-NIGHT | 2 | 3 | 4 | 24 | Velo al 94%, non al 100%: le sagome restano appena intuibili; costante DARKNESS isolata | aperto: da tarare sul telefono |
| RISK-65 | Il velo notturno costa troppo su dispositivi lenti | SR-NIGHT | 2 | 2 | 3 | 12 | Una sola tela d'appoggio riusata, un riempimento e una sfumatura per luce | aperto: da misurare su dispositivo |
| RISK-60 | Sotto una sporgenza bassa si cadeva attraverso il pavimento (regola dello spazio applicata anche a chi era già appoggiato) | SR-ONEWAY | 4 | 3 | 3 | 36 | Trovato dalla palestra appena costruita; la regola dello spazio vale solo per l'atterraggio in discesa. Coperto da SSR-ONE-03 e SSR-GYM-02 | 4·1·1 = 4 |
| RISK-61 | Schema multi-stanza completato lasciando nemici in un'altra stanza | SR-ROOMS | 4 | 3 | 2 | 24 | Il controllo scorre tutte le stanze; SSR-ROOM-05 e il test di campagna svuotano esplicitamente tutte le stanze | 4·1·1 = 4 |
| RISK-62 | Rientro immediato nella porta appena attraversata | SR-ROOMS | 2 | 3 | 2 | 12 | Si arriva sul lato opposto: il tasto ancora premuto spinge verso l'interno, non verso la porta | 2·1·1 = 2 |
| RISK-63 | Frecce delle porte disegnate con caratteri assenti in alcuni font | SR-ROOMS | 1 | 3 | 2 | 6 | Nel backend a pixel sono triangoli vettoriali; nel Matrix `<` e `>`, sempre presenti | 1·1·1 = 1 |
| RISK-56 | Scorciatoia sotto la vasca di Mais: il varco nel pavimento permetteva di rientrare dall'alto proprio sopra i Chicchi (segnalato giocando) | SR-MAIS | 2 | 5 | 3 | 30 | Varco eliminato, verificato da SSR-MAIS-02 | 2·1·1 = 2 |
| RISK-57 | Regola di collisione non fedele al genere: blocchi pieni anche dal basso e appoggio a metà delle masse di tasselli (segnalato dal committente) | SR-ONEWAY | 3 | 5 | 3 | 45 | Regola scritta per esteso in SR-ONEWAY e applicata a fisica e modello; tre test e tre mutanti la coprono. L'appoggio a metà delle masse era un difetto latente anche dei ripiani `#`, emerso scrivendo SSR-ONE-01 | 3·1·1 = 3 |
| RISK-58 | Richiesta interpretata oltre il dovuto: in v1.14.1 il fondo della vasca di Mais era stato chiuso anche da sotto, contro la regola del genere | processo | 2 | 3 | 3 | 18 | Ripristinato in v1.15. Quando una richiesta ammette due letture, prima di applicarle entrambe va chiesta conferma | aperto: disciplina di lavoro |
| RISK-53 | Raddoppi a catena che riempiono lo schermo | SR-POPPER | 3 | 3 | 2 | 18 | Tetto MAX_ENEMIES; oltre, chi sfugge esce da solo. Verificato da SSR-POP-04 | 3·1·1 = 3 |
| RISK-54 | Lettere di blocchi che creano sacche chiuse (controforme, rientranze contro il muro) | SR-MAIS | 3 | 4 | 2 | 24 | Il modello ha trovato una trappola nella S contro il muro e 35 posizioni solo-bolla; risolto alzando la parola, spostandola di una colonna e riducendo la controforma della A a fessura | 3·1·1 = 3 |
| RISK-55 | Marcatore di nemico sbagliato in uno schema (lettera che indica un altro tipo) | SR-SCH | 2 | 3 | 3 | 18 | Trovato nella Statua: `e` è il Gommolo, non lo Spettro. Corretto; i test sui tipi presenti andrebbero estesi agli schemi con intenzioni dichiarate | aperto |
| RISK-50 | Katakana della pioggia assenti su qualche dispositivo (quadratini al posto dei glifi) | SR-GFX | 1 | 2 | 3 | 6 | Font giapponesi richiesti esplicitamente per iOS, Android, Windows e Linux prima del monospazio; il difetto sarebbe solo estetico | aperto: resa verificata solo headless |
| RISK-51 | Il backend Matrix pesa troppo sui telefoni (molti fillText per fotogramma) | SR-GFX | 2 | 3 | 3 | 18 | Schema disegnato una volta e messo in cache per livello; la pioggia disegna solo le scie (≤ 320 glifi) | aperto: da misurare su dispositivo |
| RISK-52 | I due backend divergono nei testi (menu, pannello sviluppatore) | SR-GFX | 2 | 3 | 3 | 18 | Testi condivisi in `render/texts.ts`, usato da entrambi | 2·1·2 = 4 |
| RISK-47 | Gradone che copre il pavimento da parete a parete: non si torna più giù | SR-SCH-POCKET | 4 | 4 | 4 | 64 | Trovato dal modello nella prima stesura della Piramide (72 posizioni senza ritorno); risolto lasciando corsie di discesa ai lati | 4·1·1 = 4 |
| RISK-48 | Mostro che nasce dentro un blocco | SR-BLOCK | 3 | 3 | 2 | 18 | Le celle occupate dai blocchi non sono posizioni valide: i controlli sugli spawn lo colgono | 3·1·1 = 3 |
| RISK-49 | SPEC incompleta consegnata: una sostituzione fallita a metà aveva scartato tutto il blocco della v1.11 | documentazione | 2 | 3 | 3 | 18 | Rilevato in v1.12 e riapplicato; le modifiche ai documenti ora sono applicate una alla volta, così un errore non annulla le altre | 2·1·2 = 4 |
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
| RISK-76 | L'aggancio di 3 px applicato anche alla rana cambia la portata dei salti | SR-AGGANCIO | 3 | 4 | 2 | 24 | Provato e annullato: rompeva SSR-REACH-02 e SSR-GYM-02. Ora è un parametro di `moveBody` passato solo dai mostri; una mutazione che lo applica a tutti viene colta | 3·1·1 = 3 |
| RISK-77 | Un mostro entra nel rifugio di Imbuto sfruttando i margini della fisica (angolo del tetto, spinta) | SR-TENDA | 4 | 4 | 3 | 48 | Tenda sul tetto, `B` e pilastri provati e tutti violati; risolto con l'interno `,` solido per i mostri più l'aggancio. SSR-TENDA-02 (8 semi × 40 s e spinta contro la tenda) e una prova di 40 semi × 60 s con mostri arrabbiati | 4·1·2 = 8 |
| RISK-78 | Il rifugio rende Imbuto troppo facile | UR-41 | 2 | 3 | 4 | 24 | Dal rifugio si spara ma non si scoppiano le bolle né si raccolgono i premi: bisogna uscire | aperto: da tarare giocando |
| RISK-79 | I pesciolini delle vasche escono troppo o mai | SR-HOP | 2 | 4 | 3 | 24 | Regola SR-HOP: misurati ~5/40 fuori dopo 5 s con la rana sul bordo, 13/40 dopo 20 s; 0 con la rana in basso | aperto: da tarare giocando |
| RISK-80 | Con l'ordine per atti la difficoltà non cresce sempre (Scogliera 7,4 dopo Torri di sapone 8,7) | SR-ATTI | 1 | 5 | 1 | 5 | Accettato: un atto nuovo riparte più facile, come i mondi di un platform | 1·5·1 = 5 |
| RISK-81 | Il Quadrotto salta contro i muri esterni o resta incastrato | SR-CUBO | 2 | 4 | 2 | 16 | Lo scavalcamento vale solo per i bordini `B`; il salto è azzerato solo da appoggiato e in discesa; da fermo 20 tick salta | 2·1·1 = 2 |
| RISK-82 | Uno schema chiuso contro il requisito "aperto" | UR-39 | 3 | 3 | 2 | 18 | Successo in Scaffali (chiuso per eliminare una zona irraggiungibile): il committente l'ha rifiutato e ha scelto una buca centrale. Lezione di RISK-58: chiedere prima di cambiare un vincolo | 3·1·1 = 3 |
| RISK-83 | Ctrl+W chiude la scheda a metà partita: W salta e Ctrl spara | SR-INPUT-KEYS | 3 | 4 | 1 | 12 | Dalla v1.21 i modificatori non sono assegnabili; resta la conferma d'uscita a partita in corso per un Ctrl+W o Cmd+W premuto per sbaglio | 3·1·1 = 3 |
| RISK-84 | Chi aveva già salvato i tasti non vede i nuovi predefiniti | SR-INPUT-CFG | 1 | 3 | 2 | 6 | In v1.21 il salvataggio passa alla v2: la v1 (che poteva contenere Ctrl) riparte dai predefiniti, documentato | 1·1·1 = 1 |
| RISK-85 | Ghosting: tastiere economiche perdono alcune combinazioni di 3–4 tasti, soprattutto in due | SR-INPUT-KEYS | 3 | 3 | 4 | 36 | Giocatori in zone separate della tastiera (A D F G / frecce . -); area PROVA che mostra i tasti premuti insieme | aperto: da provare su hardware vero |
| RISK-86 | Un pad diverso dalla mappatura standard assegna i pulsanti a caso | SR-INPUT-PAD | 2 | 3 | 3 | 18 | Rimappatura per pad nella finestra, col nome del pad; la levetta funziona comunque | aperto: da provare con pad reali |
| RISK-87 | Un pulsante touch spostato fuori schermo o sotto un altro | SR-INPUT-TOUCH | 3 | 2 | 2 | 12 | Spostamenti limitati a metà fascia, scala 70–140%, ripristino sempre a portata (barra SPOSTA e scheda TOUCH) | 3·1·1 = 3 |
| RISK-88 | Tasti di gioco che coincidono coi comandi di sviluppo (K, L, F, G, H, punto) | SR-DEV-PANEL | 1 | 5 | 1 | 5 | In v1.24 i comandi di sviluppo sono passati a tasti che nessuno schema usa (SSR-DEV-12); i tasti di gioco restano comunque prioritari se rimappati | 1·1·1 = 1 |
| RISK-121 | Il boss somiglia a un mostro protetto (l'occhio fluttuante dei giochi di ruolo) | SR-GUARDIANO | 3 | 2 | 2 | 12 | Disegno originale: un occhio solo, senza steli con gli occhietti e senza bocca dentata, palpebra-elmo e cresta di bronzo; nome proprio (DEC-01, DEC-152) | 3·1·2 = 6 |
| RISK-120 | Il Guardiano troppo duro o troppo facile (dodici colpi solo di spalle, luci e mostri insieme) | SR-GUARDIANO | 3 | 3 | 3 | 27 | Tutti i valori sono costanti; si gira al più ogni 1,5 s, così gli si passa dietro; bolle fulmine continue; scappando dalla bolla riparte da un terzo della vita, non da capo | 3·2·3 = 18, da provare giocando |
| RISK-119 | Schema senza fine: il Guardiano non si riesce a colpire | SR-GUARDIANO | 4 | 2 | 2 | 16 | Le bolle fulmine salgono dal fondo fino al soffitto, all'altezza dove fluttua lui, e ne ricompaiono sempre; schema aperto, tutto raggiungibile (SSR-GUARDIANO-01, -10) | 4·1·2 = 8 |
| RISK-118 | La generazione di mostri riempie il campo | SR-GUARDIANO | 3 | 2 | 2 | 12 | Tetto di cinque mostri in campo (SSR-GUARDIANO-09) | 3·1·1 = 3 |
| RISK-117 | Lo schema nuovo altera conteggi, ordine e demo (41 schemi, un boss nella demo) | SR-PARTI, SR-DEMO | 2 | 3 | 1 | 6 | Demo senza lo schema del Guardiano; test di campagna, parti e titolo aggiornati | 2·1·1 = 2 |
| RISK-116 | Con le bolle fermate dai ripiani gli schemi disegnati per bolle che li attraversavano cambiano di difficoltà, e una bolla può restare incastrata | SR-BOLLE-MURI | 3 | 2 | 3 | 18 | Scivolano verso il varco più vicino in tutta la riga; da provare giocando, schema per schema | 3·2·2 = 12 |
| RISK-115 | Il gioco si ferma un attimo mentre genera i jingle | SR-MUSICA | 2 | 2 | 2 | 8 | Generati un po' alla volta dopo lo sblocco dell'audio (il più lungo in circa 90 ms in Node); la prima volta che servono, se non sono pronti, si generano subito | 2·1·2 = 4 |
| RISK-114 | I jingle appesantiscono il file unico | SR-MUSICA | 3 | 2 | 1 | 6 | Sintetizzati nel gioco invece dei WAV (1,6 MB): il file cresce di circa 9 KB | 1·2·1 = 2 |
| RISK-113 | La Tana troppo difficile al buio | SR-NIGHT | 3 | 2 | 2 | 12 | Segnalato dal committente. Le zone viste restano rischiarate; SSR-NIGHT-07 | 2·2·2 = 8 |
| RISK-112 | La demo modifica la partita vera (punti, record, suoni, schema) | SR-DEMO | 2 | 3 | 2 | 12 | Demo in uno stato a parte, coi suoi eventi che non arrivano alla pagina; SSR-DEMO-02 | 1·3·1 = 3 |
| RISK-111 | Chi non trova come iniziare, senza l'elenco dei comandi a schermo | SR-TITOLO | 2 | 2 | 2 | 8 | Qualunque tasto apre il menu; una riga d'aiuto nel menu; tasti nella pausa e in COMANDI | 1·2·2 = 4 |
| RISK-110 | Le bolle attraversano la roccia della grotta durante le raffiche | SR-VENTO | 3 | 2 | 2 | 12 | Segnalato dal committente giocando la 1.34. La roccia ferma sempre le bolle; SSR-VENTO-02 | 1·2·1 = 2 |
| RISK-109 | Camera da cui la rana non esce: il modello di raggiungibilità non vede che il salto si blocca dentro i blocchi del soffitto | SR-CAVA | 3 | 3 | 3 | 27 | Segnalato dal committente nell'Imbocco. Nicchie accorciate, tasca tolta; prova di uscita camminando (SSR-CAVA-03) | 1·3·2 = 6 |
| RISK-108 | La seconda rana nasce dentro una stanzetta coi mostri (posizione specchiata) | SR-P2 | 3 | 3 | 2 | 18 | Segnalato dal committente sullo schizzo della Miniera. Segno 'Q' negli schemi non simmetrici; SSR-P2-01 | 3·1·2 = 6 |
| RISK-107 | Nelle colonne del vento si cade all'infinito | SR-VENTO | 2 | 2 | 2 | 8 | Accettato dal committente: in aria la rana si sposta di lato e ne esce, come nell'originale; il nido ha un'uscita dal fondo | 2·2·2 = 8 |
| RISK-106 | La roccia friabile rende lo schema senza uscita se il modello sbaglia | SR-FRIABILE | 2 | 4 | 2 | 16 | Verifica di percorso a roccia rotta (SSR-CAVA-02) e modello che non salta attraverso la roccia (SSR-FRIABILE-03) | 2·2·2 = 8 |
| RISK-105 | Il ghiaccio rende lo schema 2 frustrante per chi comincia | SR-GHIACCIO | 2 | 2 | 2 | 8 | Solo nello schema 2 e solo a Natale; scivolata breve (circa 12 px) e controllo pieno in aria; i mostri non scivolano | 2·1·2 = 4 |
| RISK-104 | Il tema di Natale appare fuori stagione o non appare (orologio o fuso del dispositivo), o disturba la lettura dello schema | SR-NATALE | 1 | 3 | 2 | 6 | Data locale del giocatore, che è quella che conta per lui; forzatura da indirizzo per accenderlo o spegnerlo. Neve sottile (1 px, pochi fiocchi 3 px), dietro alle entità, mai sott'acqua; solo grafica | 1·2·2 = 4 |
| RISK-103 | Nella cava i blocchi di roccia e i ripiani si somigliano: non si capisce cosa ferma di lato | SR-CAVA | 2 | 3 | 2 | 12 | Stesso aspetto degli altri temi (scelta storica); le forme (fauci, gabbie, stalattiti) lo suggeriscono. Da rivedere con la rassegna dei colori (PIAN-05) | 2·2·2 = 8 |
| RISK-102 | Premi troppo generosi: troppe vite o punti, la partita perde tensione | SR-SERIE, SR-LAMPO, SR-MOSTRI | 2 | 3 | 2 | 12 | Vite solo dai punti (50.000, 150.000, poi ogni 150.000, DEC-131) e fino a MAX_LIVES; premio della serie limitato a 5.000 (v1.33); lampo solo sotto i 40 s. Valori da tarare giocando (CHANGELOG, da valutare) | 2·2·2 = 8 |
| RISK-101 | La spinta diventa un dispetto: un giocatore spinge l'altro nei mostri | SR-SPINTA | 2 | 3 | 2 | 12 | Spinta breve (14 tick dopo il contatto), solo con bolle vuote in volo; alle spalle la bolla scoppia, quindi basta girarsi | 2·2·2 = 8 |
| RISK-100 | Lo scostamento all'atterraggio si nota come uno scatto | SR-ONEWAY | 2 | 3 | 2 | 12 | Al più 12 px, solo quando altrimenti si cadrebbe in mezzo; prima nel verso del movimento | 2·2·2 = 8 |
| RISK-99 | Mostri e rane restano invisibili sopra il soffitto dopo il rientro dal fondo | SR-WRAP | 3 | 3 | 3 | 27 | Segnalato dal committente. Causa: uscendo esattamente al bordo il tick dopo i piedi erano sul bordo della riga 0, e ci si posava fuori dallo schermo. Ora sopra il soffitto non ci si posa (SSR-WRAP-01, che senza correzione trova 29 tick posati) | 3·1·1 = 3 |
| RISK-98 | In Zigzag saltando si passava in mezzo ai gradini, fino alla scala sotto | SR-ONEWAY | 3 | 5 | 3 | 45 | Segnalato dal committente dopo la partita a due. Causa: la regola dello spazio (3) bocciava l'atterraggio se il corpo sfiorava anche di 1 px il gradino di sopra, toccato d'angolo. Ora ci si posa scostati (3-bis). SSR-ONE-07: 55 passaggi prima, 0 dopo | 3·1·1 = 3 |
| RISK-97 | La rana resta chiusa nell'acqua: col salto ridotto non arriva alle ninfee | SR-ACQUA | 4 | 3 | 2 | 24 | Il modello di raggiungibilità usa il salto dall'acqua (SSR-ACQUA-04) e Primo tuffo è verificato senza trappole (SSR-RIVA2-01); il rimbalzo sulle bolle a galla resta a salto pieno, una via d'uscita in più | 4·1·1 = 4 |
| RISK-96 | Un volante resta murato in un tassello (nato lì o spinto dallo scudo) e trema sul posto | SR-VOLO, SR-PIPI | 3 | 2 | 2 | 12 | Chi è già dentro un tassello si muove libero finché non ne esce; test su Fiore, Pozzo e Mais per 15–20 s senza mai entrare (SSR-VOLO-01, SSR-PIPI-01) | 3·1·1 = 3 |
| RISK-95 | Le bolle a galla ingombrano l'acqua e confondono | SR-ACQUA | 2 | 4 | 1 | 8 | Accettato dal committente: fa parte del gioco; in compenso a fine schema diventano tante pannocchie (SR-RACCOLTO) | 2·4·1 = 8 |
| RISK-94 | Il giocatore non capisce perché le bolle diventano pannocchie | SR-RACCOLTO | 2 | 3 | 2 | 12 | Due scritte spiegano il motivo ("OGNI 5 SCHEMI" o "DECINE = CENTINAIA"); regola descritta nel README | 2·2·1 = 4 |
| RISK-93 | Salto di difficoltà fra la Chiocciola e il Fiore, e calo all'inizio dell'acqua | SR-PRATO, SR-PARTI | 2 | 3 | 2 | 12 | Voluto: il committente alza la sfida e l'inizio dell'acqua fa da respiro, come nell'originale; da rivedere giocando | 2·3·1 = 6 |
| RISK-92 | Con l'ingresso accorciato i mostri feriscono la rana appena arrivati | SR-SETTLE | 3 | 2 | 2 | 12 | Dal terzo schema partono solo da posati, e la rana parte comunque lontana (SSR-SCH-02); nei primi due schemi un secondo contato dall'arrivo | 3·1·1 = 3 |
| RISK-91 | Il pannello di sviluppo copre la rana e gran parte del campo | SR-DEV-PANEL | 2 | 5 | 2 | 20 | Segnalato dal committente. Pannello di cinque righe semitrasparente, posizionato lontano dalle rane; barra su telefono a una riga | 2·1·1 = 2 |
| RISK-89 | Un pad che tiene premuto un pulsante sblocca la pausa a ogni fotogramma | SR-INPUT-PAD | 2 | 3 | 2 | 12 | Trovato in revisione del codice: la ripresa avviene solo al fronte di pressione | 2·1·1 = 2 |
| RISK-90 | In Zigzag la rana camminava dentro il gradino di sopra (corpo nel tassello, poi caduta) | SR-ONEWAY | 3 | 5 | 3 | 45 | Segnalato dal committente. Causa: di lato i ripiani si attraversavano anche stando appoggiati, e la regola "chi è appoggiato resta" la teneva in piedi col corpo nel gradino. Regola 4: da appoggiati i ripiani fermano di lato. Verificato su tutti gli schemi (SSR-ONE-05); mostri fermi invariati in 40 s × 3 semi su ogni schema | 3·1·1 = 3 |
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
| DEC-70 | Font disegnato per il gioco invece di un font arcade esistente | presa | Nessuna licenza di terzi, resta un file unico senza risorse esterne, e le lettere sono già quelle degli schemi a forma di lettera: gioco e scritte parlano la stessa lingua visiva |
| DEC-71 | Solo maiuscole; accenti con l'apostrofo | presa | Come nei cabinati e nelle tastiere d'epoca; un 5×7 non ha spazio per accenti leggibili sopra le maiuscole |
| DEC-72 | Il backend Matrix resta a caratteri del sistema | presa, da confermare | È ASCII art per scelta (UR-26): la richiesta riguardava la pixel art |
| DEC-73 | Tre schemi di tasti (da soli, 1UP, 2UP) invece di uno diviso a metà | presa | Da soli si vogliono le frecce più Spazio e Ctrl; in due le frecce vanno al 2UP. Con tre schemi il giocatore solitario non perde nulla |
| DEC-74 | In due si gioca dall'inizio, scelto nel titolo; niente ingresso a partita in corso | presa | Lo schema da soli usa tasti di entrambe le metà: nessun tasto libero per "entrare" senza muovere la prima rana |
| DEC-75 | Chi è fuori rientra con una vita del compagno | presa | Tiene in gioco tutti e due senza crediti infiniti |
| DEC-76 | Punti separati, record dal migliore | presa | Come nei cabinati del genere; la gara sui punti dà sale alla cooperativa |
| DEC-77 | I nemici puntano la rana in gioco più vicina | presa | Regola semplice e deterministica (a pari distanza la prima); i nemici non restano a inseguire chi è morto |
| DEC-78 | Seconda rana speculare se lo schema lì è uguale, altrimenti sulla prima | presa | Lo specchio è l'uso del genere, ma negli schemi asimmetrici potrebbe finire dentro un blocco o sopra un varco: la partenza della prima è garantita dalla validazione |
| DEC-79 | Due giocatori solo con un puntatore fine | presa | Sul telefono c'è un solo set di comandi touch |
| DEC-80 | Icone di servizio in una fila sopra lo schermo | presa, **modifica** di DEC-34 | DEC-34 le voleva fuori dalla fila dei comandi e resta valida; ma sovrapposte al canvas coprivano l'HUD a destra, che ora ospita il 2UP |
| DEC-81 | La campagna si ordina per atto, poi per difficoltà | presa, **modifica** di DEC-36 | La storia ha un ordine narrativo: senza, gli schemi dell'acqua finivano in mezzo al prato. Dentro l'atto e per gli schemi senza atto vale ancora la metrica |
| DEC-82 | Il Quadrotto è un mostro nuovo, non un comportamento della Molla | presa | L'omaggio chiede camminatori che entrano dall'alto e girano tutto lo schema: un'IA diversa da quella della Molla, con una sagoma quadrata riconoscibile |
| DEC-83 | Scaffali aperto con una sola buca al centro di pavimento e soffitto | presa, **modifica** di DEC-42 | Chiudere l'ultimo ripiano lasciava una striscia irraggiungibile; chiudere anche il pavimento violava UR-39. Scelta del committente fra le opzioni proposte |
| DEC-84 | Le vesti d'acqua sono una tabella del renderer per tema | presa | La simulazione non sa dei pesci: lo stesso Saltarello, un altro sprite. SSR-RIVA-04 lo verifica bit per bit |
| DEC-85 | Il ritmo dell'acqua è un campo dello schema (`waterEvery`), 0 per spegnerla | presa | Estende DEC-47: il primo schema dell'atto senza acqua, dal secondo il doppio |
| DEC-86 | Il Saltarello fa il salto grande solo con la rana quasi sopra, e non sempre | presa, **modifica** del comportamento del Saltarello | Nelle vasche i pesciolini uscivano subito; il salto grande resta una minaccia quando sei sopra di loro, non una via di fuga sempre aperta |
| DEC-87 | Gommolo e Spettro fuori dall'atto dell'acqua; il Gommolo debutta negli scogli | presa | I mostri entrano in ordine di difficoltà lungo la storia. Pozzo, rimasto con pochi nemici, ha ricevuto un Quadrotto |
| DEC-88 | Tenda e rifugio sono tasselli propri, e i mostri vedono una griglia diversa | presa | Una sola fisica con due viste della mappa: per i mostri `|` e `,` diventano `B` (`gridMostri`, in cache). Nessun caso speciale nella fisica; il modello di raggiungibilità resta quello della rana |
| DEC-89 | Aggancio di 3 px solo per i mostri | presa | Chiude l'ultimo varco del rifugio (cadevano attraverso l'angolo del tetto) senza toccare la portata dei salti della rana (RISK-76) |
| DEC-90 | Imbuto ispirato al livello 10 del genere, ridisegnato | presa | Coerente con DEC-28: si riprende l'idea (rifugio in basso a sinistra, imbuto a gradini che si fa pozzo), non la mappa |
| DEC-91 | Da soli WASD + Ctrl, frecce come secondo tasto; Spazio libero | presa, **modifica** di DEC-73 | Scelta del committente fra le opzioni proposte. Lo schema in due non cambia |
| DEC-92 | Conferma d'uscita invece di togliere Ctrl dalla bolla | presa | Il committente ha chiesto Ctrl; la conferma del browser è l'unico modo per una pagina di fermare Ctrl+W, e vale solo a partita in corso |
| DEC-93 | Leggibilità con contorno pieno e velo più scuro, non con un riquadro dietro il testo | presa | Il riquadro coprirebbe lo schema che fa da sfondo vivo al titolo; il contorno è lo stile delle scritte da sala giochi |
| DEC-94 | Comandi secondo lo skill arcade-platform-input; WASD + Ctrl ritirato | presa, **modifica** di DEC-91 e DEC-92 | Il committente ci ha ripensato e ha chiesto lo skill: niente modificatori (scorciatoie del browser), due schemi da soli attivi insieme per destrimani e mancini |
| DEC-95 | Da soli due schemi distinti (CLASSICO, MANCINO) invece di uno con quattro tasti per azione | presa | Lo skill chiede sia i due schemi attivi insieme sia al massimo due tasti per azione: due schemi lo permettono, e i preset accendono o spengono ciascuno |
| DEC-96 | Lo scudo accanto agli altri tasti della mano: ↓/C, S/J, S/H, ↓/virgola; sul pad Y o RB | presa, da confermare | Lo skill non prevede lo scudo; così resta raggiungibile senza spostare la mano |
| DEC-97 | Conflitti risolti dall'utente (SCAMBIA o ANNULLA), non più scambio automatico | presa, **modifica** del comportamento di v1.18 | Lo skill chiede che il conflitto si veda e si risolva; prima lo scambio avveniva in silenzio |
| DEC-98 | Salvataggio v2 senza migrazione dalla v1 | presa | La v1 poteva contenere Ctrl alla bolla, ora vietato; azzerare è più semplice e sicuro di una migrazione parziale |
| DEC-99 | Sinistra e destra insieme: la rana sta ferma | presa | Era già il comportamento (la simulazione sottrae le due velocità); ora è documentato e verificato |
| DEC-100 | Il salto resta letto come "tenuto", non solo come fronte | presa, **scostamento** dallo skill | Il rimbalzo sulle bolle si fa tenendo SALTO (DEC-17); i fronti di salto e bolla li ricava la simulazione |
| DEC-101 | Chi è appoggiato non entra di lato nei ripiani (SR-ONEWAY regola 4) | presa, **modifica** di SSR-ONE-03 (v1.15) | Allinea la simulazione al modello di raggiungibilità, che già considera solo posizioni libere; il prezzo è che sotto una sporgenza bassa non si passa più camminando, si salta. In aria nulla cambia |
| DEC-102 | Il prato passa a sei schemi invece di togliere uno dei cinque | presa dal committente | Fra le opzioni proposte (far uscire Primo tuffo, Trampolini o Scala doppia) ha scelto di tenerli tutti |
| DEC-103 | Spirale quadrata con pareti di blocchi e anelli di ripiani | presa | Il passo di tre tasselli (parete + corridoio di due righe) è il minimo in cui la rana sta in piedi (SR-ONEWAY); i blocchi verticali tengono i camminatori nei giri, i ripiani si attraversano da sotto come in tutto il gioco |
| DEC-104 | Pannello di sviluppo che si sposta invece di uno fisso più piccolo | presa | Il campo è alto 208 px: nessuna fascia fissa è sicura ovunque, perché la rana può stare in alto come in basso. Spostarlo dalla parte libera garantisce che il personaggio si veda sempre |
| DEC-105 | Nuovi tasti di sviluppo (I, E, U, Y, Q, - +) | presa, **modifica** dei tasti di v1.6 | Con lo schema mancino K e L sono di gioco, in due F, G, H e il punto: i vecchi comandi non funzionavano più. Le cifre restano ai livelli |
| DEC-106 | Punto bonus calcolato dalla mappa, non scritto a mano in ogni schema | presa | Vale subito per tutti i 33 schemi, per le stanze e per gli schemi casuali; resta uguale a ogni partita perché viene da un'impronta della mappa. Le regole per modificare la casualità del tipo si decideranno dopo, come chiesto |
| DEC-107 | Il power-up compare ancora dopo 10 s e dura 10 s | presa | Il committente ha fissato il numero (uno) e il posto; il ritmo resta quello di prima. Negli schemi a più stanze compare nella stanza in cui si è a 10 s, al suo punto bonus |
| DEC-108 | 10 punti a ogni bolla rotta, anche con un mostro dentro, e anche per catena | presa, da confermare | "Una bolla rotta dal giocatore" letto alla lettera: prima valevano 10 solo le vuote. Le bolle che scadono da sole non danno punti |
| DEC-109 | Inseguimento del Quadrotto a decisioni rade e casuali | presa | "Leggera", ha chiesto il committente: una decisione ogni 1,5 s, accettata una volta su tre. Misurato su Omaggio, Scaffali, Scala doppia e Chiocciola: la distanza media dalla rana scende di circa un tassello |
| DEC-110 | Scorrimento dopo "livello completato" e prima della presentazione | presa | Lo schema nuovo si carica alla fine di CLEAR come prima, poi scorre; la presentazione col nome resta, ma arriva a scorrimento finito. Le rane scendono in una bolla come nell'originale |
| DEC-111 | Principi fun, challenging, wow come criterio di progetto e di revisione degli schemi | presa dal committente | Dopo dieci schemi giocati: difficoltà ok, ma poca varietà e poco effetto. La complessità è il risultato dei tre, non un obiettivo separato |
| DEC-112 | Attesa d'ingresso contata dall'arrivo sul ripiano, non dalla comparsa | presa | In Omaggio i mostri cadono dal soffitto: contando dalla comparsa, il secondo sarebbe finito in volo. "Un secondo dopo essere arrivati" è anche come lo ha chiesto il committente |
| DEC-113 | Schemi da assegnare fra la cava e il palazzo | presa | Mais va nel palazzo, più avanti; gli schemi senza parte sono quelli della rassegna ancora da fare e stanno dove arriverà la cava, così l'ordine non si rompe nel frattempo |
| DEC-114 | Scala doppia nella palestra, non eliminata | presa dal committente | Resta utile per provare salti e mostri a ogni piano |
| DEC-115 | Guizzo e pipistrello come volanti (`flies`) | presa | Nascono senza appoggio e la spinta dello scudo li muove senza gravità; il Guizzo usa la gravità solo fuori dall'acqua |
| DEC-116 | Pannocchia da 500 punti, schema aperto 5,5 s | presa | Come la frutta dell'originale: tante bolle valgono molto; il tempo basta per raccoglierne buona parte, non tutte |
| DEC-117 | Il pelo dell'acqua si disegna 2 px sotto il bordo della riga | presa | Le ninfee stanno sulla riga del pelo: con il pelo sul bordo sembravano affondate |
| DEC-118 | Lo Svolazzo resta diverso dal pipistrello per velocità e per la calma iniziale | presa | Entrambi rimbalzano in diagonale; il pipistrello parte calmo e poi è molto più veloce. L'inseguimento alla Pulpul resta da valutare |
| DEC-119 | Sulle scale d'angolo ci si posa scostati, invece di ammettere il corpo dentro il gradino | presa | Il modello di raggiungibilità e la regola 4 assumono che chi sta in piedi non sia mai dentro un tassello; lo scostamento (≤ 12 px, verso il movimento) lo mantiene vero |
| DEC-120 | Sopra il soffitto non ci si posa | presa | Il modello di raggiungibilità già non lo prevedeva (il rientro parte da due righe sopra); allineare la simulazione al modello chiude il caso |
| DEC-121 | Serie per giocatore, annunciata dal secondo schema, 1.000 × serie fino a 10, vita ogni 5 | presa, da confermare | Prima proposta: il committente ha chiesto premi legati alla serie senza definire soglie. Il primo schema non è ancora una serie |
| DEC-122 | Mostri: ogni 25 un power-up al punto bonus, ogni 100 il bastone | presa, da confermare | Il premio è un oggetto, non punti: lega il conteggio al gioco. Nessun contatore fisso nell'HUD (affollato): scritte alle soglie e totale a fine partita |
| DEC-123 | Bonus lampo come "bonus di livello" | presa, da confermare | Il committente ha citato il bonus di livello; premiare la velocità è complementare alla serie (che premia il restare vivi) |
| DEC-124 | Le torte del bastone spuntano sui posti raggiungibili, non piovono dal soffitto | presa | Cadendo dall'alto si fermerebbero sul primo ripiano, anche in posti che non si raggiungono |
| DEC-125 | Davanti la bolla spinge, alle spalle scoppia | presa | Così nell'originale: le creste sulla schiena rompono le bolle. Il committente ha citato entrambe le cose |
| DEC-126 | La cava è fatta di sei schemi nuovi, non di quelli da assegnare | presa | La trama chiede una parte riconoscibile (roccia, tana); gli schemi da assegnare andranno ridistribuiti con palazzo e base, nella prossima rassegna |
| DEC-127 | Gli schemi "troppo facili in due" non si ritoccano per ora | presa | Il committente stesso li ha legati ai premi per chi resta vivo; si rivedono dopo aver provato serie e lampo |
| DEC-128 | Il tema di Natale è solo grafica, deciso all'avvio da data e indirizzo | presa | Così partite, test e replay non cambiano col calendario; il renderer testuale resta com'è |
| DEC-129 | Col bastone le bolle diventano torte e si aggiungono alle otto che spuntano; il bastone vince sul raccolto | presa | Il committente: "ogni bolla rimasta deve diventare un premio". Le otto torte restano; una torta (2.000) vale più di una pannocchia (500), quindi il bastone non toglie nulla al raccolto |
| DEC-130 | Sul ghiaccio scivolano solo le rane; il Natale entra nello stato della partita all'avvio | presa | Mostri che scivolano cambierebbero l'IA e la raggiungibilità. Lo stato, non l'orologio, decide: test e partite restano ripetibili |
| DEC-131 | Vite extra a 50.000, 150.000 e poi ogni 150.000; la serie solo punti, fino a 5.000 | presa dal committente (v1.33) | Stima su 38 schemi: un giocatore medio fa 10-15 mila punti a schema (circa 470 mila in tutto, 3 vite extra), uno bravo circa 20 mila (circa 800 mila, 5 vite). Sostituisce la vita della serie di DEC-121 |
| DEC-132 | La roccia friabile la rompono solo le bolle vuote della rana, con tre colpi, e ferma anche da sotto | presa dal committente | Così le aperture verso l'alto si aprono solo con le bolle che salgono; i mostri non rompono nulla |
| DEC-133 | Ordine di trama con `posto` invece di forzare la difficoltà | presa | La cava segue il racconto disegnato col committente; la difficoltà resta il criterio per chi non ha un posto |
| DEC-134 | Gallerie e Radici escono dalla cava ma restano in campagna | presa | Saranno ridistribuite con palazzo e base (PIAN-06) |
| DEC-135 | Il vento spinge le bolle di VENTO_V e non i personaggi; prima raffica dopo 8 s | presa dal committente | "All'inizio non ci se ne accorge"; a raffiche perché sembri vento e non gravità |
| DEC-136 | Imbocco: fondo del pozzo chiuso, due ripiani nel pozzo per risalire alla partenza, nicchie laterali accorciate a due tasselli | presa dal committente (fondo), proposta da Claude (ripiani, nicchie) | I mostri cadevano dal fondo e riapparivano dall'alto; senza fondo aperto la partenza va raggiunta salendo; sopra le nicchie la rana restava chiusa |
| DEC-137 | Nella grotta la roccia ferma le bolle sempre, anche fra le raffiche e nella spinta fra bolle; il soffitto chiuso le tiene dentro, ferme sotto la roccia scivolano verso il varco | presa dal committente (collisioni), proposta da Claude (scivolata) | "Le bolle dovrebbero rispettare le collisioni come sempre"; senza scivolata resterebbero incollate sotto le punte |
| DEC-138 | Schermata d'inizio come nei cabinati: logo e PREMI UN TASTO sopra una demo, poi un menu di tre voci; comandi nella pausa e in COMANDI | presa dal committente su proposta di Claude | "Troppe scritte, non è professionale l'ingresso"; la demo mostra subito il gioco |
| DEC-139 | Demo su uno schema qualunque scelto a caso, esclusi quelli bui | presa dal committente | Quelli bui dietro il titolo non si apprezzano |
| DEC-140 | Campagna e casuale passano in OPZIONI; niente auguri scritti nel titolo a Natale (restano neve, ghirlanda e cappello sulla rana della demo); invito TOCCA UN PULSANTE sul telefono; ritorno all'attesa dopo 30 s nel menu | proposta da Claude | Nel menu restano solo le tre voci decise; meno scritte anche a Natale |
| DEC-141 | Di notte le zone viste restano rischiarate a circa un terzo del buio, in un cerchio di 4 tasselli, fino al cambio di schema o stanza | presa dal committente (luce che resta), proposta da Claude (raggio, velo) | "Dopo che il personaggio ha illuminato una parte mantienila illuminata"; un velo leggero lascia distinguere la luce viva |
| DEC-142 | Firma ER in basso a destra su tutte le schermate del titolo; voce ABOUT con un testo proposto da Claude, da rivedere col committente | presa dal committente (firma, ABOUT), proposta da Claude (posto e testo) | Il committente ha chiesto il contenuto (come è nata l'app, omaggio voluto a Bubble Bobble, gioco della sua infanzia), non le parole |
| DEC-143 | Seconda pagina di ABOUT, COME È FATTA, in quattro titoletti (architettura, engine, due rendering, verifica) senza numeri precisi di test, che cambierebbero a ogni versione | presa dal committente (contenuto), proposta da Claude (testo) | Il committente ha chiesto architettura, verifica, engine e due rendering |
| DEC-144 | Stessi tasti in tutti i menu: le frecce spostano il cursore, BOLLA conferma; la voce del gioco diventa GIOCO: CAMPAGNA (o CASUALE) e cambia con BOLLA | presa dal committente | "Menu e menu opzioni devono avere la stessa semantica di tasti" |
| DEC-145 | I jingle si sintetizzano nel gioco traducendo synth.py, invece di incorporare i WAV | proposta da Claude | Il LEGGIMI del pacchetto suggerisce i WAV in base64 (1,6 MB, più di sei volte il gioco) o OGG/Opus; la sintesi pesa 9 KB, è identica dove non ci sono rumori e uguale di volume altrove |
| DEC-146 | Il jingle speed up suona per ogni power-up preso; il Fulmine all'arrivo della tempesta (le modalità del fulmine, PIAN-51/52, sono sospese); eventi nuovi `partita` e `schema` per distinguere l'inizio partita e lo schema nuovo dal rientro in cooperativa (`start`) | proposta da Claude | Il pacchetto dice gli eventi ma non tutti hanno già un evento di gioco uguale |
| DEC-147 | Bolle fermate da tutti i tasselli pieni, ripiani compresi, con scivolata verso il varco più vicino nella riga | presa dal committente (collisioni come nell'originale), proposta da Claude (scivolata) | Nell'originale le bolle non attraversano i blocchi e seguono le correnti verso le aperture; qui non ci sono mappe di correnti, la scivolata ne fa le veci |
| DEC-148 | Il mostro sconfitto vola sopra blocchi e ripiani e rimbalza solo sui muri del campo | proposta da Claude | Rimbalzando sui pali interni restava vicino alla rana; il committente l'ha chiesto "più lontano" |
| DEC-149 | Tre aculei triangolari col contorno scuro, dal lato opposto agli occhi, disegnati sopra lo sprite | proposta da Claude | Lo sprite della rana è simmetrico: il lato della schiena cambia col verso |
| DEC-150 | Aculei ritirati; animazioni della rana: passo a quattro tempi col sobbalzo, respiro, palpebre, pancia che si gonfia da ferma | presa dal committente (via gli aculei, animazioni di camminata e attesa), proposta da Claude (quali animazioni) | "Le punte sono posticce"; animazioni piccole, di un pixel, che stanno nello stile a 8 bit |
| DEC-151 | Camminando niente sobbalzo: si alternano solo le zampe | presa dal committente | "Il saltello della rana mentre cammina distrae" |
| DEC-152 | Boss di passaggio all'ingresso del castello, il **Guardiano**: un grande occhio originale (non il mostro dei giochi di ruolo: niente steli, niente bocca), primo schema del palazzo, schema aperto con un portone sullo sfondo; si ferisce solo con le saette delle bolle fulmine prese di spalle, come nell'originale; si imbolla dopo **dodici** colpi | presa dal committente | "Devono essere presi di spalle come nell'originale"; "5 non basta, sono troppo pochi"; ai dodici dell'anteprima: "Vai" |
| DEC-153 | Vita del Guardiano mostrata in due modi: barra a segmenti sul soffitto e corpo che arrossisce, con tremito negli ultimi colpi | presa dal committente | "Ok, usiamo questa tecnica qua" |
| DEC-154 | Il Guardiano fa nascere soprattutto Pelosetti e a volte un pipistrello, al massimo cinque mostri in campo *(superata da DEC-157)* | presa dal committente | "Pelosetti della cava che sono un po' coriacei e poi anche ogni tanto qualche pipistrello, al massimo 5" |
| DEC-155 | Dettagli del Guardiano non detti dal committente: bolle fulmine dal fondo (una subito, poi ogni 3,5 s, al più tre); saetta nel verso in cui guarda chi scoppia la bolla; si gira al più ogni 1,5 s; lo sguardo spegne le bolle vuote davanti; imbollato, dopo 10 s scappa con un terzo della vita; niente tempesta nel suo schema; premio 10000 punti | proposta da Claude | Rendono possibile passargli alle spalle e tengono lo schema giocabile; tutti costanti, da tarare giocando |
| DEC-156 | La demo del titolo non usa lo schema del Guardiano | proposta da Claude | Come per gli schemi bui: il boss si scopre giocando, e la rana automatica non sa girargli dietro |
| DEC-157 | Il Guardiano fa nascere i Quadrotti, i camminatori del primo schema, al posto dei Pelosetti; anche i due mostri di guardia all'inizio sono Quadrotti; il pipistrello una volta su quattro resta | presa dal committente | Dopo la prima partita: "Praticamente impossibile. Perché i Pelosetti imbollati volano alti. Meglio i classici camminatori del primo livello" |
| DEC-62 | Il criterio d'atterraggio è lo spazio per il corpo, non l'altezza della pila | presa | Richiesta iniziale formulata sulle altezze ("2 o 3 blocchi impilati"); chiarita dal committente: vale per ogni altezza e ogni tassello, e conta lo spazio in discesa. Sostituisce il controllo per colonna di DEC-61 |
| DEC-68 | La luce della rana è costante; svanisce solo quella delle bolle | presa, da confermare | La richiesta si presta a due letture. Con la luce della rana che si consuma lo schema diventerebbe ingiocabile col passare del tempo; così le bolle diventano lampade da tenere accese sparando |
| DEC-69 | La notte è solo presentazione, non un parametro della simulazione | presa | Separazione `game/` → `render/` già in essere: la notte cambia cosa vedi, non cosa succede. Verificato da SSR-NIGHT-03 |
| DEC-63 | La stanza corrente vive nei campi di sempre dello stato; le altre sono conservate a parte | presa | Tutta la simulazione esistente continua a lavorare su `s.enemies`, `s.bubbles`… senza sapere delle stanze: il passaggio salva e ricarica, e il congelamento è gratuito perché si simula solo la stanza corrente |
| DEC-64 | Durante il passaggio si ferma anche il cronometro | presa | Il passaggio è una transizione visiva, non tempo di gioco: altrimenti SBRIGATI potrebbe scattare durante il sipario |
| DEC-65 | Morendo si riparte nella stanza in cui si è, dal suo punto di ripartenza | presa | Tornare alla prima stanza costringerebbe a rifare il percorso a ogni vita persa |
| DEC-66 | La palestra è fuori dalla campagna e dal selettore, raggiungibile solo coi comandi di sviluppo | presa | È uno strumento di prova: non deve comparire a chi gioca, né alterare l'ordinamento per difficoltà |
| DEC-67 | Chi è già appoggiato non ricontrolla lo spazio | presa | Precisa DEC-62 secondo la formulazione del committente ("in fase discendente"); senza, il pavimento diventava attraversabile sotto ogni sporgenza |
| DEC-60 | I blocchi fermano verso l'alto | **ribaltata** in v1.15 | Presa in v1.10 per rendere i blocchi "pieni". Contraria al genere, dove da sotto si sale attraverso tutto: ora i blocchi fermano solo di lato |
| DEC-61 | Ci si posa solo su tasselli con due tasselli liberi sopra | presa | È la definizione di superficie che il modello usava già per le posizioni valide; applicarla anche alla fisica elimina l'appoggio a metà delle masse e fa coincidere fisica e modello |
| DEC-59 | La difficoltà d'accesso di uno schema si misura come percorso minimo sul grafo del modello | presa | Rende verificabile un'impressione di gioco ("è troppo facile arrivarci") e impedisce che la scorciatoia torni con una modifica successiva |
| DEC-57 | La parola dello schema è MAIS, non quella dell'immagine | presa | Si riprende l'idea della parola scritta in blocchi, non il testo; e il tema lega lo schema al nemico nuovo, il Chicco |
| DEC-58 | Il Chicco condivide il movimento della Molla | presa | La sua identità sta nella bolla: tempo corto e raddoppio. Un movimento proprio in più avrebbe confuso ciò che lo distingue |
| DEC-53 | Il backend Matrix è una classe parallela, non una modalità del backend a pixel | presa | La separazione `game/` → `render/` c'era già: un backend nuovo è un file nuovo, senza toccare la simulazione né il backend esistente |
| DEC-54 | ASCII art 2×2 per le entità, sulla stessa griglia degli schemi | presa | Un carattere per tassello mantiene la leggibilità del livello e l'allineamento con la fisica; le entità occupano già 2×2 tasselli |
| DEC-55 | Rosso per il pericolo, azzurro per gli stati freddi, oro per bonus e poteri | presa | In monocromia verde i nemici arrabbiati, storditi e i premi si confonderebbero; tre accenti bastano a distinguerli |
| DEC-56 | La scelta del backend non si salva fra le sessioni | presa | Coerente con DEC-07 (niente storage del browser); `#matrix` nell'indirizzo copre il caso d'uso |
| DEC-50 | La forma della Statua viene da uno sprite di Saponella, non dal livello dell'immagine | presa | Si riprende l'idea del livello-scultura, non il disegno: la sagoma è generata dallo sprite dello Spettro, quindi originale per costruzione |
| DEC-51 | La statua è di blocchi, non di ripiani | presa, motivo rivisto in v1.15 | Motivo originale (non si attraversa dal basso) superato da SR-ONEWAY. Resta valido perché i blocchi fermano di lato: dai ripiani sui fianchi non ci si infila nella sagoma |
| DEC-52 | Il corridoio dei salti è stimato per eccesso | presa | Meglio un salto negato in più, che si corregge aggiungendo un appiglio, che uno promesso attraverso un muro |
| DEC-47 | La sorgente dell'acqua è una proprietà dello schema, non una costante globale | presa | Schemi diversi vogliono ritmi diversi: la Piramide riceve acqua dall'alto e solo dopo quindici secondi |
| DEC-48 | Il soffitto può avere aperture che il pavimento non ha | presa | Il vincolo vero del wrap è che chi cade rientri: basta che ogni varco del pavimento sia aperto anche sopra |
| DEC-49 | Nella Piramide i blocchi stanno all'estremità esterna dei gradoni | presa | All'estremità interna lasciavano ai mostri due sole caselle; all'esterno impediscono la discesa lasciando spazio per muoversi |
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

## 6. Requisiti pianificati (in raccolta, non ancora implementati)

Decisioni prese col committente e raccolte nel CHANGELOG ("Prossima versione"). Non sono ancora requisiti
in vigore: non hanno test né tracciabilità. Nella sessione di sviluppo ciascuno diventa UR, SR e SSR con
gli ID regolari. Quelli della 1.28 (PIAN-01…04, 10…14, 20, 21, 30…35, 40) sono diventati UR-54…UR-60 e i
loro SR; PIAN-15 è stato deciso così: Scaffali resta come l'originale. Quelli della 1.29 (PIAN-07, 08, 09
e la cava di PIAN-06) sono diventati UR-63, UR-64 e UR-66 coi loro SR; quelli della 1.34 (PIAN-10…14) UR-71…UR-74; PIAN-15 è diventato UR-75 e UR-76 nella 1.35; PIAN-16 (il Guardiano) è diventato UR-85 nella 1.41.

| ID | Requisito pianificato | Stato |
|---|---|---|
| PIAN-05 | Ogni schema shall avere un colore proprio, dentro la famiglia di colori della sua parte della discesa. | in discussione (il Fiore e Primo tuffo ce l'hanno già) |
| PIAN-06 | Gli schemi del palazzo (9) e della base (4) shall essere disegnati dopo una rassegna come quella del prato e della cava; gli schemi oggi da assegnare (16) e quelli dell'acqua (10 invece di 6) shall essere ridistribuiti. | da fare (la cava è fatta, v1.29) |

### Modalità speciali (definite, da non inserire finché il committente non lo dice)

| ID | Requisito pianificato | Stato |
|---|---|---|
| PIAN-50 | Allagamento: l'acqua sale fino al livello dichiarato dallo schema, resta e poi scende; regole dell'acqua vera (SR-ACQUA). | sospeso |
| PIAN-51 | Bolla fulmine: rompendola, una saetta orizzontale elimina i mostri della sua riga con punti che raddoppiano; la rana resta stordita per un attimo. | sospeso |
| PIAN-52 | Temporale: a ogni passaggio una saetta trasforma un mostro in diamante, al massimo cinque passaggi per schema; nessun effetto sulla rana. | sospeso |
| PIAN-53 | Fuoco: premio raro a tempo; palle di fuoco al posto delle bolle, che eliminano il primo mostro colpito e lasciano fiammelle. | sospeso |
| PIAN-54 | Raccolta punti: premio raro; i mostri spariscono e lo schema si riempie di frutta sugli appoggi raggiungibili, 15 secondi per raccoglierla. | sospeso |
