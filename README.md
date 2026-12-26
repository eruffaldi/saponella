# Saponella

![Saponella: la Statua in due giocatori, il titolo col font a pixel, Camere di notte](docs/screenshot.png)

**Gioca:** <https://eruffaldi.github.io/saponella/> — gira nel browser, anche da telefono, senza installare nulla.

## Il progetto

Le novità di ogni versione, e le modifiche in raccolta per la prossima, sono in [CHANGELOG.md](CHANGELOG.md).

Gli schemi si progettano con tre principi, descritti nella SPEC (sezione 0): **fun** (diverte mentre lo giochi,
perché chiede di giocare in un modo suo), **challenging** (impegna, anche molto) e **wow** (colpisce a vederlo,
all'inizio e quando i mostri fanno qualcosa di particolare). La complessità è il risultato dei tre.

Saponella è un omaggio ai platform arcade a bolle degli anni '80, scritto da zero in TypeScript e
consegnato come **un solo file HTML**: niente server, niente dipendenze a runtime, funziona anche offline
e da `file://`. Personaggi, nemici, schemi, grafica e suoni sono originali; del genere si riprendono le
meccaniche, non i contenuti.

Sei una ranocchia che soffia bolle di sapone. Intrappola i nemici nelle bolle, poi falle scoppiare (anche a
catena, per moltiplicare i punti) prima che si liberino più arrabbiati. Ci sono **41 schemi** disegnati a
mano lungo una discesa — il prato, la riva e lo stagno, gli scogli sott'acqua, e più giù, verso il palazzo
sotterraneo dei mostri; alcuni a più stanze collegate da porte, alcuni al buio, uno con l'acqua vera, uno col vento — undici
tipi di nemici, bonus, power-up, scudo, acqua che travolge, SBRIGATI! e una tempesta inseguitrice se te la prendi
comoda. In più una modalità **CASUALE** con schemi infiniti, alcuni a forma di lettera dell'alfabeto, una
seconda grafica a caratteri ispirata a Matrix e, su PC, la **cooperativa a due giocatori** sulla stessa
tastiera. Tutte le scritte usano un font a pixel in stile anni '80, disegnato apposta per il gioco.

È anche un esercizio di metodo, portato avanti come un software regolato:

- **Simulazione deterministica** a passo fisso, in interi, separata da grafica, audio e input: la stessa
  partita si riproduce bit per bit, e le due grafiche ne sono solo viste.
- **Requisiti tracciati**: ogni comportamento in [SPEC.md](SPEC.md) ha un ID e almeno un test che lo cita;
  rischi con RPN e registro delle decisioni, comprese quelle ribaltate.
- **Test verificati per mutazione**: 203 test, e a ogni funzionalità si iniettano difetti apposta per
  controllare che i test li colgano (249 iniettati: 243 intercettati, 6 senza effetto osservabile).
- **Livelli verificati da un modello di raggiungibilità** costruito sulla fisica del gioco: nessuno schema
  entra in campagna se ha zone da cui non si torna indietro.

Il sorgente sta in questo branch; il gioco compilato è pubblicato separatamente sul branch `gh-pages`.

Output della build: **un solo file HTML** (`dist/saponella.html`, ~187 KiB).

## Come si gioca

Da soli i due schemi sono attivi insieme: chi muove con la destra usa le frecce, chi muove con la
sinistra usa A e D, senza configurare nulla.

| Azione | Mano destra (classico) | Mano sinistra (mancino) | Gamepad | Touch |
|---|---|---|---|---|
| Muovi | ← → | A D | croce o levetta | croce direzionale |
| Salta | Z · ↑ | K · W | A | SALTO |
| Bolla | X | L | X · B | BOLLA |
| Scudo | ↓ · C | S · J | Y · RB | SCUDO |
| Pausa / Audio | P · Esc / M | | Start | icone sopra lo schermo |
| Grafica | T | | | pulsante `01` / `▦` |
| Comandi | O | | | pulsante COMANDI |

Z/X è lo standard degli emulatori arcade. Ctrl, Alt e Cmd non si usano mai: sono scorciatoie del
browser (Ctrl+W chiude la scheda). Per sicurezza, a partita in corso il browser chiede comunque conferma
prima di chiudere.

**O** (o il pulsante COMANDI, anche su telefono) apre la finestra dei comandi:

- **Preset** in un tocco, con conferma: destra e sinistra (predefinito), solo classico, solo mancino, due
  giocatori.
- **Schede CLASSICO, MANCINO, 1UP, 2UP**: si clicca un posto e si preme il tasto nuovo (due per azione; Esc
  annulla, Canc toglie il secondo). Se il tasto è già usato, la finestra lo dice e chiede **SCAMBIA** o
  **ANNULLA**. Ciascuno dei due schemi da soli si può spegnere.
- **PAD**: la stessa rimappatura per il pad di ogni giocatore, col nome del pad collegato.
- **TOUCH**: specchio (croce a destra, pulsanti a sinistra), dimensione dei pulsanti, e **SPOSTA I
  PULSANTI** per trascinarli dove fa comodo; RIPRISTINA li rimette a posto.
- **PROVA**: le azioni si accendono per ogni giocatore mentre premi; premendo più tasti insieme si vede se
  la tastiera ne perde qualcuno (ghosting).
- **PREDEFINITI QUI** (per giocatore) e **TUTTO PREDEFINITO**, con conferma.

Tutto resta salvato nel browser. I nomi dei tasti seguono la tastiera vera dove il browser li fornisce (sulla
tastiera italiana il tasto della bolla del 2UP si chiama "-"). Nella pausa c'è sempre
l'elenco dei tasti in uso. Se la finestra perde il fuoco, nessun tasto resta premuto e la partita si ferma.

- Le piattaforme si attraversano dal basso; cadendo dal varco del pavimento si rientra dall'alto.
- Tieni premuto SALTO mentre cadi su una bolla per rimbalzarci sopra invece di romperla: si possono scalare
  più bolle di fila e arrivare dove le piattaforme non portano. Basta premere poco prima del contatto.
- Senza SALTO, toccare una bolla la fa scoppiare — anche di lato o da sotto.
- Come nell'originale le bolle non attraversano ripiani e blocchi: si fermano sotto e scivolano verso il
  varco più vicino. Il mostro scoppiato vola via girando e il premio compare dove atterra.

### Fra uno schema e l'altro

Finito uno schema, lo schermo scorre verso il basso: lo schema finito sale e quello nuovo arriva da sotto,
mentre la rana scende nella sua bolla fino alla partenza nuova. È la discesa verso lo stagno.

### Due giocatori

Su PC, nel menu del titolo si sceglie **2 GIOCATORI**. Due rane insieme in
campo, la seconda azzurra, sulla stessa tastiera:

| | 1UP (parte sinistra) | 2UP (parte destra) |
|---|---|---|
| Muovi | A D | ← → |
| Salta | F · W | . (punto) · ↑ |
| Bolla | G | - (il tasto Slash) |
| Scudo | S · H | ↓ · , (virgola) |

Le due mani restano lontane anche sulla tastiera di un portatile. Con i gamepad, il primo collegato è del
1UP e il secondo del 2UP; va bene anche un pad e la tastiera.

Ognuno ha vite, scudi, poteri e punti suoi: le catene, gli oggetti, i power-up e i nemici travolti dal
proprio fiotto d'acqua contano per chi li ha presi. I nemici inseguono la rana più vicina. Dalle porte si
passa insieme. Chi finisce le vite resta fuori, e può rientrare premendo BOLLA prendendo in prestito una
vita dal compagno, se a lui ne resta almeno una oltre a quella in gioco. La partita finisce quando sono
fuori tutti e due. L'HUD è da sala giochi: 1UP a sinistra, livello e record al centro, 2UP a destra.

Un po' di conflitto, come nell'originale: la bolla che soffi contro il compagno, se lo prende **davanti**,
lo **spinge** nella sua direzione e lo fa **piangere** un po'; se lo prende **alle spalle** scoppia sulla
schiena (10 punti a lui). Solo le bolle vuote; la tua bolla non tocca te.

Sul telefono la modalità non compare: i comandi touch sono per uno.

### Scudo

Hai poche cariche: **2 per vita**, massimo 4, ripristinate all'inizio di ogni livello. Premendo SCUDO,
per 300 ms i nemici vicini vengono respinti, i semi in volo deviati e tu sei invulnerabile. Chi è stato
respinto non ferisce finché rotola via, così lo scudo non ti uccide appena finisce.

Il power-up **Scudo** aggiunge una carica e potenzia lo scudo: da lì in poi i nemici colpiti restano anche
**storditi per 2 secondi**, il tempo di imbottigliarli con calma. Si perde quando perdi una vita.
Le cariche rimaste sono i pallini nell'HUD: azzurri se normale, dorati se potenziato.
- Bolle con nemico che si toccano scoppiano insieme: ogni nemico vale 1000 × 2^(n−1).
- Ogni bolla rotta e ogni rimbalzo su una bolla valgono 10 punti in più.
### Fase d'ingresso

All'inizio di ogni schema i nemici **entrano dall'alto e si posano**: finché sono fermi non inseguono e
non fanno male, ma si possono già imbottigliare. Nei primi due schemi restano fermi **un secondo** dopo
essere arrivati, e chi è svelto può approfittarne; dal terzo partono appena posati (chi vola dopo mezzo
secondo).

### Raccolto

Come nell'originale, quando muore l'ultimo mostro le bolle rimaste possono diventare **pannocchie** da
500 punti l'una, da raccogliere prima che lo schema finisca. Succede **ogni cinque schemi**, oppure quando
il tuo punteggio ha **la cifra delle decine uguale a quella delle centinaia** (per esempio 32.110): ogni
bolla rotta vale 10 punti, quindi puoi allinearlo sparando bolle contro un muro prima di finire l'ultimo
mostro. Due scritte a schermo dicono quale delle due regole è scattata.

### Musiche

Sei jingle chiptune costruiti sul tema canticchiato dall'autore: inizio partita, inizio di ogni schema,
morte, SBRIGATI, power-up preso e arrivo della tempesta. Suonano una volta sola; M spegne l'audio e li
ferma. Nascono nel gioco da un sintetizzatore tradotto da quello che ha prodotto i WAV della cartella
`musica/`, così il file resta leggero.

### Natale

Dall'8 dicembre al 6 gennaio il gioco si veste a festa da solo: neve che cade e sui ripiani, una ghirlanda
di lucine e il cappello da Babbo Natale alla rana, anche in quella della demo del titolo. Sott'acqua niente neve.
A Natale lo **schema 2 è ghiacciato**: si scivola. `?natale=1` lo accende in qualunque giorno, `?natale=0`
lo spegne.

### Premi di fine schema

Sotto LIVELLO COMPLETATO compaiono i premi dello schema:

- **Serie**: chi finisce uno schema senza perdere vite allunga la serie. Dal secondo schema di fila vale
  1.000 punti per schema della serie, fino a 5.000. Perdere una vita la azzera.
- **Vite extra dai punti**: a 50.000, a 150.000 e poi ogni 150.000 punti, fino a 9 vite.
- **Lampo**: finire entro 20 secondi vale 3.000 punti, entro 40 secondi 1.000 (a tutti e due, in coppia).
- **Mostri sconfitti**: ognuno ha il suo conto. Ogni 25 mostri una scritta e un power-up al punto bonus;
  ogni 100 il power-up è il **bastone**. Il totale è nella schermata di fine partita.
- **Bastone**: se l'hai preso, a fine schema **ogni bolla rimasta diventa una torta** da 2.000 punti, e in
  più spuntano una dopo l'altra **otto torte** su posti raggiungibili, con più tempo per prenderle. Col
  bastone le bolle diventano torte anche quando scatterebbe il raccolto.

### Schemi a più stanze

Alcuni schemi sono fatti di più stanze, collegate da **porte** aperte nei muri laterali a una certa altezza
(una freccia gialla le segnala). Per passare, mettiti sul davanzale della porta e spingi verso il muro: si
passa con un sipario, e solo tu attraversi — mostri e bolle restano dove sono. La stanza che lasci **resta
ferma** esattamente com'era finché non torni; il tempo dello schema invece è uno solo, quindi SBRIGATI e la
tempesta ti seguono. Lo schema è finito solo quando tutte le stanze sono vuote. Nell'HUD, accanto al numero
del livello, c'è la stanza in cui sei (per esempio `L12 2/3`). Il primo schema così è **Tre stanze**.

### Notte

Alcuni schemi sono **al buio** (in campagna Nicchie, Camere e Cattedrale; nella casuale uno ogni cinque).
Si vede solo attorno alla rana, la cui luce è costante, e attorno alle **bolle**: ogni bolla fa luce, ma si
spegne man mano che invecchia, quindi a volte conviene sparare solo per illuminare. Una bolla con un
nemico dentro si spegne mentre si avvicina il momento della fuga. Dove la rana è già passata, il buio si
alza e resta solo un velo leggero, finché non si cambia schema o stanza. Coi comandi di sviluppo, **N** accende e
spegne la notte su qualunque schema.

### Grafica Matrix

Oltre alla grafica a pixel c'è un secondo backend ispirato all'**ASCII art e a Matrix**: pioggia di glifi
verdi sullo sfondo, schema disegnato a caratteri (`=` i ripiani, `▓` i blocchi), personaggi e mostri
come piccola ASCII art 2×2, rosso per il pericolo. Stessi schemi, stesso gioco: si cambia in qualunque
momento con **T** o col pulsante in alto a destra, e aprendo il file con `#matrix` nell'indirizzo si
parte già così (si combina con `#dev`: `saponella.html#matrix&dev`).

### Ripiani e blocchi

Come nel genere, **da sotto si passa attraverso tutto**: saltando si sale da un livello a quello di sopra
attraversando qualunque ripiano, o pila di ripiani e blocchi. Scendendo, ci si posa in cima a una pila o
a un ripiano **solo se sopra c'è spazio per tutto il corpo**: altrimenti si continua a cadere. Vale per te
e per i mostri: dentro una massa di tasselli, o con mezzo corpo in un blocco, non ci si ferma mai.
Camminando, un ripiano all'altezza del corpo ti ferma: chi sta in piedi non entra mai in un tassello.
Sulle scale si sale saltando, e sotto una sporgenza troppo bassa non si passa a piedi. In aria, invece,
di lato i ripiani si attraversano.

I **blocchi** si comportano come i ripiani, con una differenza: **fermano di lato**. Agli estremi di un
ripiano tengono i camminatori sul posto — rimbalzano avanti e indietro senza cadere — e per te sono un
ostacolo da scavalcare o da aggirare passando da sotto.

### Acqua

Ogni tanto una **bolla d'acqua** attraversa lo schema: di solito sale da un varco del pavimento, ma uno
schema può farla **scendere da aperture nel soffitto** e farla arrivare solo dopo un po' (la
**Piramide** aspetta quindici secondi). Toccandola si rompe e libera un
**fiotto** che scorre sui ripiani e cade a cascata dai bordi: travolge i nemici, che lasciano un
**diamante**, e trascina anche te. Per liberarti dalla corrente basta **saltare**.

### Acqua vera

In alcuni schemi il fondo è **acqua vera**. Dentro si salta più basso e i mostri di terra si invischiano e
vanno piano. Si imbolla solo **fuori dall'acqua**: una bolla sparata nell'acqua non cattura niente, sale e
resta a galla sul pelo. Ingombra, ma se scatta il raccolto anche quelle diventano pannocchie. Le bolle a
galla sono anche un trampolino per uscire.

Attenzione al tempo: più il livello dura, più i nemici diventano veloci (fino a +50%) e più spesso
tentano di saltare da un ripiano all'altro — prima ancora che scatti SBRIGATI.

### La discesa

La campagna è una discesa in parti: **il prato**, **l'acqua** (riva e stagno, poi gli scogli), **la cava**
scavata nella roccia che si rivela la tana dei mostri, **il palazzo sotterraneo** con le sue stanze
decorate e, in fondo, **la base del mostro finale**. Saranno circa trenta schemi (5, 6, 6, 9, 4); oggi sono
pronti il prato, l'acqua e la cava, e gli schemi non ancora assegnati vengono prima del palazzo, dove
**Mais** fa da cucina. Dentro una parte gli schemi vanno dal più facile al più duro.

- **Atto 1, il prato.** Ripiani d'erba con fili che ondeggiano e si piegano al passaggio. Si apre con
  **Omaggio**, tre ripiani chiusi su cui entrano dall'alto tre **Quadrotti**, e con **Scaffali**, aperto da
  una sola buca al centro del pavimento e del soffitto. Poi la **Chiocciola**: un guscio a spirale di
  blocchi e ripiani in cui si entra saltando da sotto, un giro alla volta, con un Quadrotto per giro. Poi il
  **Fiore**, un unico grande fiore coi petali come trampolini e due api che ronzano fra i petali. Chiude
  **Primo tuffo**, la riva dello stagno: si parte dal trampolino in alto e si scende verso l'acqua vera,
  con le ninfee sul pelo e due Guizzi che saltano fuori. Nel prato ci sono solo Quadrotti, salvo le api e
  i Guizzi.
- **Atto 2, l'acqua.** **Scale della riva** scende dall'erba al muschio fino alla pietra bagnata, senza
  bolle d'acqua; dal secondo schema le bolle d'acqua arrivano il doppio delle volte, e dai ripiani
  bagnati cadono gocce. I mostri cambiano veste (il Saltarello diventa un pesce, lo Svolazzo una
  libellula), non comportamento. Nella **Torre** debutta la Molla. Chiude **Torri di sapone**: tre vasche di pesciolini, che escono solo
  se stai quasi sopra di loro, e il debutto dello Spruzzo.
- **Atto 3, gli scogli.** Sott'acqua, fra ammassi di roccia con poche alghe e bollicine che salgono: i
  mostri cadono lungo gli scogli e si raggiungono a fatica. Debuttano il **Gommolo** e il **Chicco**.
  Chiude **Imbuto**: parti in basso a sinistra in una **grotta** chiusa da una **tenda d'alghe**. Tu e le
  tue bolle la attraversate, i mostri no: puoi affacciarti e sparare al riparo, o scendere nella mischia.
  Sopra, gradini che si stringono fino a un pozzo verticale, aperto in alto e in basso.
- **Atto 4, la cava.** Dall'acqua si entra nella roccia bruna, come in un dungeon. L'**Imbocco della
  tana**: si scende da un pozzo stretto fra due camere coi Pelosetti nelle nicchie. Le **Celle**: cinque
  celle a U con un Saltarello dentro, da cui lui non esce e la rana sì. La **Grotta del Vento**: due punte
  di roccia al centro e raffiche di vento che portano le bolle fuori dal soffitto e dentro dal pavimento.
  La **Miniera**: gallerie a zig-zag e roccia friabile da rompere con tre bolle, nell'ordine giusto. Poi
  le **Stalattiti** e, in fondo, la **Tana**, una camera rotonda al buio.

  Il palazzo si apre col **Portone**: davanti all'ingresso del castello il **Guardiano**, un grande
  occhio, fluttua in diagonale per tutto il campo, spara palle di luce (una bolla le spegne) e fa nascere
  Quadrotti e qualche pipistrello, fino a cinque. Guarda dove va; le bolle normali non gli fanno
  niente. Si batte con le **bolle fulmine**, che solo qui salgono dal fondo e poi vagano per il campo:
  scoppiata, una lancia una saetta nel verso in cui guardi, che sconfigge i mostri e ferisce il Guardiano
  solo se lo prende **alle spalle**: stagli dietro. Dopo cinque saette resta imbollato: toccalo per
  scoppiarlo (10000 punti). La barra sul soffitto dice quanta vita gli resta.

### Nemici

| Nemico | Comportamento | Punti |
|---|---|---|
| Quadrotto | entra cadendo dall'alto, gira tutto lo schema scendendo e risale saltando; a caso scavalca i bordini, al bordo aperto di solito si gira. Ti insegue un po': ogni tanto si volta verso di te e sale o scende per raggiungerti. Il più mansueto | 500 |
| Molla | giocattolo a carica che cammina e ogni tanto salta | 500 |
| Svolazzo | vola in diagonale rimbalzando su muri, ripiani e blocchi, senza attraversarli; nel Fiore è un'ape | 700 |
| Guizzo | pesce dell'acqua vera: nuota avanti e indietro senza gravità e ogni tanto salta fuori verso di te; nell'acqua non si cattura, bisogna prenderlo mentre guizza | 1000 |
| Pipistrello | come la balena dell'originale: vola calmo e piatto, poi impazzisce e corre in diagonale rimbalzando ovunque, e si incastra nelle sagome | 1200 |
| Pelosetto | batuffolo di lana biancastro: cammina come la Molla, ma regge due bolle arretrando un poco; alla terza si imbolla e la sua bolla leggera scatta in alto | 1500 |
| Saltarello | salta verso di te a intervalli | 1000 |
| Spruzzo | si ferma e sputa un seme quando sei allineato davanti a lui; una bolla ferma il seme | 800 |
| Gommolo | palla di gomma che rimbalza senza sosta e ti punta | 1200 |
| Chicco | cammina come la Molla, ma resta nella bolla solo 3 secondi: se non lo scoppi in tempo **esce in due** (finché a schermo c'è posto) | 900 |
| Spettro | attraversa le piattaforme e ti insegue; a tratti diventa incorporeo, e allora non ferisce ma non si cattura | 1500 |

### Modalità

- **CAMPAGNA**: 41 schemi disegnati a mano in un unico elenco: le parti della discesa nell'ordine (gli
  schemi non ancora assegnati prima del palazzo), dentro ogni parte **dal più facile al più duro**, poi un giro nuovo con tutti i nemici arrabbiati. L'ordine non è
  scritto a mano: viene dall'atto e da una metrica (pericolosità dei nemici presenti + quanto lo schema è
  stretto), e un test verifica che l'elenco sia ordinato, così aggiungere uno schema lo colloca da sé.
  Fra gli schemi da assegnare il più duro è **Cattedrale** (undici nemici); in mezzo gli altri due più
  ampi, **Anello** e **Corona**. Il palazzo si apre col **Portone** del Guardiano e per ora chiude **Mais**,
  la cucina del palazzo.
  Sono tutti originali: l'impianto del genere, non il ricalco dei livelli di un gioco esistente.
  La **Piramide** ha i mostri sui gradoni, trattenuti da blocchi finché non li scavalcano.
  In **Mais** la parola è scritta in blocchi, sotto c'è una fila di pioli e in basso una vasca piena di
  Chicchi: vanno scoppiati in fretta, mentre due pipistrelli impazziti sbattono fra le lettere. Nella vasca
  si entra solo dall'alto, dopo aver scalato i gradini.
  La **Statua** è la sagoma dello Spettro scolpita in blocchi al centro dello schermo: è troppo alta per
  attraversarla saltando, quindi si scala dai ripiani sui fianchi.
  Qualche schema ha una **camera** che i soli salti non raggiungono: ci si entra guadagnando quota
  rimbalzando sulle bolle, come nell'originale. Da ogni camera si può sempre tornare indietro, e
  né il giocatore né i nemici ci compaiono dentro.
- **CASUALE**: schemi generati all'infinito da un seme estratto a inizio partita, in quattro famiglie
  (lettera dell'alfabeto, specchio, gradinata, arcipelago). I nemici nuovi si sbloccano man mano, e dallo
  schema 13 partono già arrabbiati. Ogni schema viene scartato se contiene un punto non raggiungibile.

### Schermata d'inizio

Come nei cabinati: il logo e PREMI UN TASTO (sul telefono TOCCA UN PULSANTE), e dietro una demo che si
gioca da sola su uno schema a caso, mai buio. Un tasto apre il menu: 1 GIOCATORE, 2 GIOCATORI (dove c'è
una tastiera per due) e OPZIONI, dove si sceglie fra CAMPAGNA e CASUALE. In tutti i menu le frecce scelgono e BOLLA
conferma. Dopo 30 secondi senza tasti si torna alla demo. In OPZIONI c'è anche ABOUT, in due pagine: come è nato il gioco, un omaggio voluto a Bubble Bobble,
e come è fatto.

### Power-up

Ce n'è **uno solo per livello**: compare dopo 10 s, di tipo a caso, sempre nello stesso posto di quello
schema, il **punto bonus** (un appoggio raggiungibile, lontano dalla partenza della rana). Le catene non fanno
cadere power-up. Resta 10 s, e lampeggia prima di sparire.

| Oggetto | Effetto | Durata |
|---|---|---|
| Scarpette rosse | cammini più veloce (×1,5) | fino alla prossima vita persa |
| Caramella rosa | le bolle arrivano quasi al doppio della distanza | fino alla prossima vita persa |
| Caramella blu | spari il doppio delle bolle | fino alla prossima vita persa |
| Clessidra | nemici e tempesta congelati e innocui | 6 s |
| Bomba di sapone | tutti i nemici a schermo finiscono nelle bolle | istantaneo |
| Cuore | una vita in più (max 9) | istantaneo |
| Scudo | +1 carica di scudo e scudo potenziato (respinge e stordisce) | fino alla prossima vita persa |
| Bastone (raro) | a fine schema le bolle rimaste diventano torte da 2.000 punti, e ne spuntano altre otto | fino a fine schema |

I poteri attivi sono mostrati nell'HUD, sotto l'etichetta del giocatore, accanto alle cariche di scudo.

## Modalità sviluppatore

Serve a provare un livello preciso senza rigiocare tutto. È spenta di default e non si attiva per caso:
apri il file con `#dev` nell'indirizzo (`saponella.html#dev`, funziona anche da disco), premi **F1**,
esegui `__SAPONELLA__.dev()` dalla console, oppure tocca il pulsante **DEV** in alto a destra, accanto
a pausa e audio. Un secondo tocco li spegne. Un tasto che hai assegnato al gioco non esegue anche il comando di
sviluppo. F1 apre e chiude il pannello con l'elenco dei comandi.

| Tasto | Comando | Tasto | Comando |
|---|---|---|---|
| `[` `]` | livello precedente/successivo | `1`–`9` | salta al livello N |
| `F2` / `Tab` | elenco livelli con i nomi | `0` | palestra |
| `V` | passa classica ⇄ casuale | `Y` | cambia famiglia di schema |
| `-` `+` | lettera precedente/successiva | `R` | ricarica il livello |
| `I` | invulnerabilità | `E` | svuota i nemici |
| `B` | power-up a caso | `U` | vita extra |
| `Q` | avanza di un fotogramma | `N` | notte sì/no |

Nessuno di questi tasti è usato dagli schemi di gioco predefiniti, quindi funzionano sia da soli sia in due.
Il pannello è una fascia di cinque righe semitrasparente: sta in alto o in basso, dalla parte opposta alla
rana, così il personaggio resta sempre visibile.

Su telefono compare una barra di pulsanti con gli stessi comandi, **SCEGLI** e **GYM** compresi, su una sola
riga che scorre di lato.

La **palestra** (`0` o GYM) raccoglie gli schemi di prova fuori dalla campagna: la Palestra e la **Scala
doppia**, uscita dalla campagna nella 1.28. La Palestra ha due stanze, non finisce mai e non
mette fretta. Nella prima stanza ci sono ripiani a 2, 3, 4, 5 e 6 righe dal pavimento (fino a 5 si sale, a 6
no), un ripiano largo da attraversare dal basso, una pila di blocchi con spazio sopra e una di ripiani senza,
e il varco del wrap; nella seconda, oltre la porta, fossi di 2, 3, 4 e 5 colonne e un recinto con due
camminatori per provare bolle e scudo.

Il selettore (`F2`) va per parti: prima mostra le parti della discesa (col numero di schemi) e la
palestra; scelta una parte, la prima voce torna alle parti e le altre sono gli schemi, col loro numero di
campagna. Si apre già sulla parte e sullo schema in corso. ← → scorrono, SALTO e SCUDO saltano di quattro
voci, BOLLA conferma; per passare a uno schema vicino restano − e +. Mentre è aperto il gioco resta fermo.
Nella modalità casuale elenca i primi 24 schemi.

Una partita in cui è stato usato un comando **non aggiorna il record** e lo dichiara nel pannello; il badge
DEV nell'HUD è verde se la partita è ancora valida, rosso se è stata toccata. Con la modalità spenta la
simulazione è identica a quella di una build senza codice di sviluppo (verificato bit per bit).

## Uso locale

Unica interfaccia richiesta: `make` + Docker.

```
make test    # tsc --noEmit + 169 test (unitari e smoke jsdom sul file impacchettato)
make build   # test, poi dist/saponella.html (si ferma se un test fallisce)
make dev     # ricompila a ogni modifica di src/*.ts, serve su http://localhost:3000
make check   # solo type-check
make clean
```

(`make dev` non ricarica le modifiche a `src/index.html`: riavviarlo.)

## Architettura

```
src/game/      simulazione pura: tipi, livelli ASCII, fisica, IA, regole (nessun DOM/render/audio)
               reach.ts  modello di raggiungibilità (grafo di posizioni, portata del salto dalle costanti reali)
               generator.ts  schemi casuali: font 5x7 per le lettere + tre famiglie geometriche
               schemi.ts  gli schemi disegnati a mano (atto della storia, tema, ritmo dell'acqua)
               cava.ts  i sei schemi della cava (atto 4)
src/render/    backend a pixel (sprite ASCII → Canvas 2D, logica 256×224 a ×3), backend Matrix
               (matrix.ts) e testi condivisi fra i due (texts.ts)
               pixelfont.ts  font bitmap 5×7: glifi, misure, disegno a pixel interi, etichette SVG
               grass.ts, drips.ts  fili d'erba e gocce: funzioni pure del tempo, solo grafica
               natale.ts  tema di Natale: periodo, forzatura da indirizzo, neve e lucine (solo grafica)
src/audio/     effetti sintetizzati con Web Audio; jingle.ts  i sei jingle, sintetizzati come i WAV di musica/
musica/        pacchetto delle musiche dell'autore: WAV di riferimento, MIDI, sintetizzatore Python (non nel gioco)
src/keys.ts    schemi dei tasti (classico, mancino, 1UP, 2UP): tabelle predefinite come dati, assegnazione con conflitti, nomi
src/gamepad.ts gamepad: mappatura standard, assegnazione ai giocatori, rimappatura (puro)
src/controls.ts configurazione completa: preset, ripristini, disposizione touch, salvataggio versionato (puro)
src/keysui.ts  finestra COMANDI (schede, conflitti, preset, pad, touch, area di prova)
src/touchui.ts disposizione dei comandi touch e modalità SPOSTA
src/input.ts   tastiera, gamepad a polling e touch multi-tocco, uniti in azioni per giocatore
src/index.ts   loop a passo fisso 60 Hz
scripts/bundle.ts  esbuild → IIFE → Base64 in <script type="text/plain"> + bootstrap inline
```

Codifica scelta: **Base64** (decodifica nativa immediata; il payload è piccolo, Base85 risparmierebbe ~3 KiB).
Il payload non viene analizzato come JS durante il parsing; il bootstrap lo decodifica dopo `DOMContentLoaded`
e lo inietta come script classico (compatibile con `file://`).

Requisiti, tracciabilità, rischi e decisioni: [SPEC.md](SPEC.md).

## Attribuzioni e licenze

Nessuna libreria, font, immagine o suono di terzi è incluso nel file finale: grafica (sprite ASCII disegnati
per questo progetto), livelli, effetti sonori (sintesi Web Audio) e jingle (sul tema canticchiato
dall'autore) sono originali, e così il font a pixel
delle scritte, disegnato per il gioco. Solo la grafica Matrix usa i font monospazio del sistema.

Strumenti di sviluppo (solo build/test, non distribuiti):

| Pacchetto | Licenza | Fonte |
|---|---|---|
| TypeScript | Apache-2.0 | https://github.com/microsoft/TypeScript |
| esbuild | MIT | https://github.com/evanw/esbuild |
| Vitest | MIT | https://github.com/vitest-dev/vitest |
| jsdom | MIT | https://github.com/jsdom/jsdom |
| tsx | MIT | https://github.com/privatenumber/tsx |
| @types/node, @types/jsdom | MIT | https://github.com/DefinitelyTyped/DefinitelyTyped |
